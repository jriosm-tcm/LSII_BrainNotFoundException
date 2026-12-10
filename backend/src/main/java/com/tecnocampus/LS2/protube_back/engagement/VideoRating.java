package com.tecnocampus.LS2.protube_back.engagement;
import jakarta.persistence.*;

@Entity
@Table(name="video_ratings",uniqueConstraints=@UniqueConstraint(columnNames={"account_id","video_id"}))
public class VideoRating {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY)
    private Long id;
    @Column(name="account_id",nullable=false) private Long accountId;
    @Column(name="video_id",nullable=false,length=40) private String videoId;
    @Column(nullable=false) private int stars;
    protected VideoRating(){}
    public VideoRating(Long accountId,String videoId,int stars){this.accountId=accountId;this.videoId=videoId;this.stars=stars;}
    public int getStars(){return stars;}
    public void setStars(int stars){this.stars=stars;}
}
