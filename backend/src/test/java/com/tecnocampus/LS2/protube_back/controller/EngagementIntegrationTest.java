package com.tecnocampus.LS2.protube_back.controller;
import com.tecnocampus.LS2.protube_back.users.*;
import com.tecnocampus.LS2.protube_back.videos.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
@SpringBootTest(properties={"spring.profiles.active=dev","spring.datasource.url=jdbc:h2:mem:protube-engagement;DB_CLOSE_DELAY=-1","ENV_PROTUBE_STORE_DIR=${java.io.tmpdir}/protube-engagement-test"})
@AutoConfigureMockMvc @Transactional
class EngagementIntegrationTest {
    @Autowired MockMvc mvc;
    @Autowired UserRepository users;
    @Autowired VideoMetadataRepository videos;
    private static final String A="engagement-a@example.test",B="engagement-b@example.test",VIDEO="engagement-42";
    @BeforeEach void seed(){
        users.saveAndFlush(new AppUser(A,"unused","engagement_a"));
        users.saveAndFlush(new AppUser(B,"unused","engagement_b"));
        videos.saveAndFlush(new VideoMetadata(VIDEO,"Engagement video",B,"","Education",List.of()));
    }
    @Test void ratingsArePublicAndUnique() throws Exception{
        String path="/api/videos/"+VIDEO+"/rating";
        mvc.perform(get(path)).andExpect(status().isOk()).andExpect(jsonPath("$.count").value(0));
        mvc.perform(put(path).with(user(A)).with(csrf()).contentType(MediaType.APPLICATION_JSON).content("{\"stars\":5}")).andExpect(status().isOk()).andExpect(jsonPath("$.ownRating").value(5));
        mvc.perform(put(path).with(user(A)).with(csrf()).contentType(MediaType.APPLICATION_JSON).content("{\"stars\":3}")).andExpect(jsonPath("$.count").value(1));
        mvc.perform(put(path).with(user(B)).with(csrf()).contentType(MediaType.APPLICATION_JSON).content("{\"stars\":5}")).andExpect(jsonPath("$.average").value(4.0));
        mvc.perform(get(path)).andExpect(jsonPath("$.ownRating").value(0)).andExpect(jsonPath("$.count").value(2));
        mvc.perform(put(path).with(user(B)).with(csrf()).contentType(MediaType.APPLICATION_JSON).content("{\"stars\":6}")).andExpect(status().isBadRequest());
        mvc.perform(put(path).with(csrf()).contentType(MediaType.APPLICATION_JSON).content("{\"stars\":4}")).andExpect(status().isUnauthorized());
        mvc.perform(put(path).with(user(A)).contentType(MediaType.APPLICATION_JSON).content("{\"stars\":4}")).andExpect(status().isForbidden());
    }
    @Test void subscriptionsArePrivateAndIdempotent() throws Exception{
        String path="/api/subscriptions/engagement_b";
        for(int i=0;i<2;i++)mvc.perform(put(path).with(user(A)).with(csrf()).contentType(MediaType.APPLICATION_JSON).content("{\"subscribed\":true}")).andExpect(status().isOk());
        mvc.perform(get("/api/subscriptions").with(user(A))).andExpect(jsonPath("$[0]").value("engagement_b")).andExpect(jsonPath("$.length()").value(1));
        mvc.perform(get("/api/subscriptions").with(user(B))).andExpect(jsonPath("$.length()").value(0));
        mvc.perform(put(path).with(user(B)).with(csrf()).contentType(MediaType.APPLICATION_JSON).content("{\"subscribed\":true}")).andExpect(status().isBadRequest());
        mvc.perform(put(path).with(user(A)).with(csrf()).contentType(MediaType.APPLICATION_JSON).content("{\"subscribed\":false}")).andExpect(jsonPath("$.subscribed").value(false));
    }
    @Test void progressIsPrivateAndResettable() throws Exception{
        String path="/api/history/"+VIDEO;
        mvc.perform(put(path).with(user(A)).with(csrf()).contentType(MediaType.APPLICATION_JSON).content("{\"seconds\":42}")).andExpect(status().isOk()).andExpect(jsonPath("$.seconds").value(42));
        mvc.perform(get(path).with(user(A))).andExpect(jsonPath("$.seconds").value(42));
        mvc.perform(get(path).with(user(B))).andExpect(jsonPath("$.seconds").value(0));
        mvc.perform(get("/api/history").with(user(A))).andExpect(jsonPath("$[0].videoId").value(VIDEO));
        mvc.perform(get("/api/history")).andExpect(status().isUnauthorized());
        mvc.perform(put(path).with(user(A)).with(csrf()).contentType(MediaType.APPLICATION_JSON).content("{\"seconds\":0}")).andExpect(jsonPath("$.seconds").value(0));
        mvc.perform(put(path).with(user(A)).with(csrf()).contentType(MediaType.APPLICATION_JSON).content("{\"seconds\":-1}")).andExpect(status().isBadRequest());
    }
}
