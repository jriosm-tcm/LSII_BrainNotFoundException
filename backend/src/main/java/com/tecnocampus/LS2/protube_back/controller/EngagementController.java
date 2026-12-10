package com.tecnocampus.LS2.protube_back.controller;
import com.tecnocampus.LS2.protube_back.services.EngagementService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.List;
@RestController @RequestMapping("/api")
public class EngagementController {
    private final EngagementService engagement;
    public EngagementController(EngagementService engagement){this.engagement=engagement;}
    public record Stars(@NotNull @Min(1) @Max(5) Integer stars){}
    public record Subscribe(@NotNull Boolean subscribed){}
    public record Progress(@NotNull @Min(0) @Max(604800) Integer seconds){}
    @GetMapping("/videos/{id}/rating")
    public EngagementService.Rating rating(@PathVariable String id,Authentication auth){return engagement.rating(id,auth==null?null:auth.getName());}
    @PutMapping("/videos/{id}/rating")
    public EngagementService.Rating rate(@PathVariable String id,@Valid @RequestBody Stars body,Authentication auth){return engagement.rate(id,auth.getName(),body.stars());}
    @GetMapping("/subscriptions")
    public List<String> subscriptions(Authentication auth){return engagement.subscribedCreators(auth.getName());}
    @GetMapping("/subscriptions/{handle}")
    public EngagementService.Subscription subscription(@PathVariable String handle,Authentication auth){return engagement.subscription(handle,auth.getName());}
    @PutMapping("/subscriptions/{handle}")
    public EngagementService.Subscription subscribe(@PathVariable String handle,@Valid @RequestBody Subscribe body,Authentication auth){return engagement.subscribe(handle,auth.getName(),body.subscribed());}
    @GetMapping("/history")
    public List<EngagementService.History> history(Authentication auth){return engagement.history(auth.getName());}
    @GetMapping("/history/{id}")
    public EngagementService.History progress(@PathVariable String id,Authentication auth){return engagement.progress(auth.getName(),id);}
    @PutMapping("/history/{id}")
    public EngagementService.History saveProgress(@PathVariable String id,@Valid @RequestBody Progress body,Authentication auth){return engagement.saveProgress(auth.getName(),id,body.seconds());}
}
