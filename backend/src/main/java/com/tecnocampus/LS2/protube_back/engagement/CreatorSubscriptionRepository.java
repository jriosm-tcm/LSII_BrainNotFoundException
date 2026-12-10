package com.tecnocampus.LS2.protube_back.engagement;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;
public interface CreatorSubscriptionRepository extends JpaRepository<CreatorSubscription,Long> {
    Optional<CreatorSubscription> findBySubscriberIdAndCreatorId(Long subscriberId,Long creatorId);
    List<CreatorSubscription> findBySubscriberId(Long subscriberId);
}
