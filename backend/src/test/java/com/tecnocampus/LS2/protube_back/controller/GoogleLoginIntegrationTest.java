package com.tecnocampus.LS2.protube_back.controller;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.web.servlet.MockMvc;

import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.startsWith;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest(properties = {
        "spring.profiles.active=dev",
        "spring.datasource.url=jdbc:h2:mem:protube-google;DB_CLOSE_DELAY=-1",
        "ENV_PROTUBE_STORE_DIR=${java.io.tmpdir}/protube-google-integration",
        "protube.google.enabled=true",
        "protube.google.client-id=test-client",
        "protube.google.client-secret=test-secret"
})
@AutoConfigureMockMvc
class GoogleLoginIntegrationTest {
    @Autowired MockMvc mvc;

    @Test void enabledStatusAndAuthorizationRedirectWithoutExternalRequests() throws Exception {
        mvc.perform(get("/api/auth/google/status"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.enabled").value(true));
        mvc.perform(get("/api/oauth2/authorization/google"))
                .andExpect(status().is3xxRedirection())
                .andExpect(header().string("Location", startsWith("https://accounts.google.com/o/oauth2/v2/auth?")))
                .andExpect(header().string("Location", containsString("client_id=test-client")))
                .andExpect(header().string("Location", containsString("state=")))
                .andExpect(header().string("Location", containsString("nonce=")));
        mvc.perform(get("/api/auth/me")).andExpect(status().isUnauthorized());
    }

    @Test void rejectsUnsolicitedCallback() throws Exception {
        mvc.perform(get("/api/login/oauth2/code/google").param("code", "fake").param("state", "unmatched"))
                .andExpect(status().is3xxRedirection())
                .andExpect(header().string("Location", "/login?oauth=failed"));
    }
}
