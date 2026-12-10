package com.tecnocampus.LS2.protube_back.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.servlet.ModelAndView;

@Controller
public class IndexController {

    // Serve the packaged SPA on direct navigation and refresh.
    // API, media, Swagger and asset requests retain their own handlers.
    @GetMapping({"/", "/login", "/register", "/watch/{id}", "/users/{creator}",
            "/profile", "/upload", "/my-videos", "/studio", "/library",
            "/history", "/subscriptions",
            "/{path:^(?!api$|media$|assets$|swagger-ui$|v3$|error$|h2-console$)[^.]+$}"})
    public ModelAndView home() {
        return new ModelAndView("forward:/index.html");
    }
    @PostMapping("logout")
    public ModelAndView logout() {
        return new ModelAndView("logout");
    }

}
