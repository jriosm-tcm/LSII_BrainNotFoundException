package com.tecnocampus.LS2.protube_back.adapter.in.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.servlet.ModelAndView;

@Controller
public class IndexController {

    @GetMapping({
            "/",
            "/videos",
            "/video/{id:[0-9]+}",
            "/login",
            "/register",
            "/profile",
            "/upload",
            "/my-videos"
    })
    public ModelAndView home() {
        return new ModelAndView("index");
    }

    @PostMapping("logout")
    public ModelAndView logout() {
        return new ModelAndView("logout");
    }

}
