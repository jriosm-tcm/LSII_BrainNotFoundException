package com.tecnocampus.LS2.protube_back.engagement;
import jakarta.persistence.*;

@Entity
@Table(name="creator_subscriptions",uniqueConstraints=@UniqueConstraint(columnNames={"subscriber_id","creator_id"}))
public class CreatorSubscription {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY)
    private Long id;
    @Column(name="subscriber_id",nullable=false) private Long subscriberId;
    @Column(name="creator_id",nullable=false) private Long creatorId;
    protected CreatorSubscription(){}
    public CreatorSubscription(Long subscriberId,Long creatorId){this.subscriberId=subscriberId;this.creatorId=creatorId;}
    public Long getCreatorId(){return creatorId;}
}
