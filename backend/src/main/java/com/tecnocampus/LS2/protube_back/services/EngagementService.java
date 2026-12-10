package com.tecnocampus.LS2.protube_back.services;

import com.tecnocampus.LS2.protube_back.engagement.*;
import com.tecnocampus.LS2.protube_back.users.*;
import com.tecnocampus.LS2.protube_back.videos.VideoMetadataRepository;
import jakarta.persistence.EntityManager;
import jakarta.persistence.LockModeType;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import java.time.Instant;
import java.util.List;

@Service
public class EngagementService {
    private final VideoRatingRepository ratings;
    private final CreatorSubscriptionRepository subscriptions;
    private final PlaybackProgressRepository progress;
    private final UserRepository users;
    private final VideoMetadataRepository videos;
    private final CreatorIdentityService identities;
    private final EntityManager entityManager;
    public EngagementService(VideoRatingRepository ratings,CreatorSubscriptionRepository subscriptions,PlaybackProgressRepository progress,UserRepository users,VideoMetadataRepository videos,CreatorIdentityService identities,EntityManager entityManager){
        this.ratings=ratings;this.subscriptions=subscriptions;this.progress=progress;this.users=users;this.videos=videos;this.identities=identities;this.entityManager=entityManager;
    }
    public record Rating(double average,long count,int ownRating){}
    public record Subscription(boolean subscribed,boolean canSubscribe){}
    public record History(String videoId,int seconds,Instant updatedAt){}
    private AppUser account(String email){return users.findByEmailIgnoreCase(email).orElseThrow(()->new ResponseStatusException(HttpStatus.UNAUTHORIZED));}
    private AppUser creator(String handle){return identities.findByHandle(handle).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND));}
    private void requireVideo(String id){if(!videos.existsById(id))throw new ResponseStatusException(HttpStatus.NOT_FOUND);}
    private Long lockAccount(String email){AppUser user=account(email);entityManager.lock(user,LockModeType.PESSIMISTIC_WRITE);return user.getId();}
    private Rating summary(String id,Long accountId){
        Double avg=ratings.average(id);
        int own=accountId==null?0:ratings.findByAccountIdAndVideoId(accountId,id).map(VideoRating::getStars).orElse(0);
        return new Rating(avg==null?0:avg,ratings.countByVideoId(id),own);
    }
    @Transactional(readOnly=true)
    public Rating rating(String id,String email){requireVideo(id);return summary(id,email==null?null:account(email).getId());}
    @Transactional
    public Rating rate(String id,String email,int stars){
        if(stars<1||stars>5)throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        if(videos.findByIdForUpdate(id).isEmpty())throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        Long owner=account(email).getId();
        VideoRating rating=ratings.findByAccountIdAndVideoId(owner,id).orElseGet(()->new VideoRating(owner,id,stars));
        rating.setStars(stars);ratings.saveAndFlush(rating);return summary(id,owner);
    }
    @Transactional(readOnly=true)
    public Subscription subscription(String handle,String email){
        Long subscriber=account(email).getId(),target=creator(handle).getId();
        return new Subscription(subscriptions.findBySubscriberIdAndCreatorId(subscriber,target).isPresent(),!subscriber.equals(target));
    }
    @Transactional
    public Subscription subscribe(String handle,String email,boolean enabled){
        Long subscriber=lockAccount(email),target=creator(handle).getId();
        if(subscriber.equals(target))throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        var existing=subscriptions.findBySubscriberIdAndCreatorId(subscriber,target);
        if(enabled&&existing.isEmpty())subscriptions.save(new CreatorSubscription(subscriber,target));
        if(!enabled)existing.ifPresent(subscriptions::delete);
        return new Subscription(enabled,true);
    }
    @Transactional(readOnly=true)
    public List<String> subscribedCreators(String email){
        var ids=subscriptions.findBySubscriberId(account(email).getId()).stream().map(CreatorSubscription::getCreatorId).toList();
        var emails=users.findAllById(ids).stream().map(AppUser::getEmail).toList();
        return identities.handlesFor(emails).values().stream().distinct().sorted().toList();
    }
    @Transactional(readOnly=true)
    public List<History> history(String email){return progress.findTop100ByAccountIdOrderByUpdatedAtDesc(account(email).getId()).stream().map(EngagementService::entry).toList();}
    @Transactional(readOnly=true)
    public History progress(String email,String id){requireVideo(id);return progress.findByAccountIdAndVideoId(account(email).getId(),id).map(EngagementService::entry).orElse(new History(id,0,null));}
    @Transactional
    public History saveProgress(String email,String id,int seconds){
        if(seconds<0||seconds>604800)throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        requireVideo(id);Long owner=lockAccount(email);
        PlaybackProgress item=progress.findByAccountIdAndVideoId(owner,id).orElseGet(()->new PlaybackProgress(owner,id,seconds));
        item.update(seconds);return entry(progress.save(item));
    }
    private static History entry(PlaybackProgress item){return new History(item.getVideoId(),item.getSeconds(),item.getUpdatedAt());}
}
