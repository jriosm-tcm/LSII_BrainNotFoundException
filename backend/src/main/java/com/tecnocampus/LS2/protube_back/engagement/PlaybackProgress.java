package com.tecnocampus.LS2.protube_back.engagement;
import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name="playback_progress",uniqueConstraints=@UniqueConstraint(columnNames={"account_id","video_id"}))
public class PlaybackProgress {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY)
    private Long id;
    @Column(name="account_id",nullable=false) private Long accountId;
    @Column(name="video_id",nullable=false,length=40) private String videoId;
    @Column(nullable=false) private int seconds;
    @Column(nullable=false) private Instant updatedAt;
    protected PlaybackProgress(){}
    public PlaybackProgress(Long accountId,String videoId,int seconds){this.accountId=accountId;this.videoId=videoId;update(seconds);}
    public void update(int seconds){this.seconds=seconds;this.updatedAt=Instant.now();}
    public String getVideoId(){return videoId;}
    public int getSeconds(){return seconds;}
    public Instant getUpdatedAt(){return updatedAt;}
}
