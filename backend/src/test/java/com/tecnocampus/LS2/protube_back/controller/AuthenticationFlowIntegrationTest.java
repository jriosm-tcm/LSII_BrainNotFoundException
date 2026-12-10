package com.tecnocampus.LS2.protube_back.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.tecnocampus.LS2.protube_back.users.AppUser;
import com.tecnocampus.LS2.protube_back.users.UserRepository;
import org.springframework.dao.DataIntegrityViolationException;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.springframework.transaction.annotation.Transactional;

import java.util.Base64;
import java.util.Map;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest(properties = {
    "spring.profiles.active=dev",
    "spring.datasource.url=jdbc:h2:mem:protube-cookie-auth;DB_CLOSE_DELAY=-1",
    "ENV_PROTUBE_STORE_DIR=${java.io.tmpdir}/protube-cookie-integration"
})
@AutoConfigureMockMvc
@Transactional
class AuthenticationFlowIntegrationTest {
    @Autowired MockMvc mvc;
    @Autowired ObjectMapper mapper;
    @Autowired UserRepository users;
    private static final String PASSWORD = "testPassword123";
    private record Csrf(MockHttpSession session, String header, String token) {}

    private Csrf csrf(MockHttpSession session) throws Exception {
        MockHttpServletRequestBuilder request = get("/api/auth/csrf");
        if (session != null) request.session(session);
        var result = mvc.perform(request)
                .andExpect(status().isOk())
                .andExpect(header().string("Cache-Control", "no-store"))
                .andReturn();
        var body = mapper.readTree(result.getResponse().getContentAsString());
        return new Csrf((MockHttpSession) result.getRequest().getSession(false),
                body.path("headerName").asText(), body.path("token").asText());
    }

    private String registerAccount() throws Exception {
        String email = "integration-" + UUID.randomUUID() + "@example.com";
        Csrf csrf = csrf(null);
        mvc.perform(post("/api/auth/register").session(csrf.session())
                        .header(csrf.header(), csrf.token())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(Map.of("email", email, "password", PASSWORD,
                                "username", "user_" + UUID.randomUUID().toString().replace("-", "").substring(0, 20)))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.email").value(email));
        return email;
    }

    private MvcResult login(String email, Csrf csrf) throws Exception {
        return mvc.perform(post("/api/auth/login").session(csrf.session())
                        .header(csrf.header(), csrf.token())
                        .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                        .param("email", email).param("password", PASSWORD))
                .andExpect(status().isOk())
                .andExpect(header().doesNotExist("WWW-Authenticate"))
                .andExpect(jsonPath("$.email").value(email))
                .andExpect(jsonPath("$.publicName").exists())
                .andReturn();
    }

    @Test void googleLoginIsDisabledByDefault() throws Exception {
        mvc.perform(get("/api/auth/google/status"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.enabled").value(false));
    }

    @Test void registrationRejectsAnExistingUsernameIgnoringCase() throws Exception {
        String email = registerAccount();
        String username = users.findByEmailIgnoreCase(email).orElseThrow().getUsername();
        Csrf csrf = csrf(null);
        mvc.perform(post("/api/auth/register").session(csrf.session())
                        .header(csrf.header(), csrf.token())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(Map.of(
                                "email", "other-" + UUID.randomUUID() + "@example.com",
                                "password", PASSWORD,
                                "username", username.toUpperCase(java.util.Locale.ROOT)))))
                .andExpect(status().isConflict());
    }

    @Test void databaseAlsoEnforcesUsernameUniqueness() throws Exception {
        var existing = users.findByEmailIgnoreCase(registerAccount()).orElseThrow();
        var duplicate = new AppUser(
                "duplicate-" + UUID.randomUUID() + "@example.com",
                existing.getPasswordHash(),
                existing.getUsername().toUpperCase(java.util.Locale.ROOT));
        assertThrows(DataIntegrityViolationException.class, () -> users.saveAndFlush(duplicate));
    }

    @Test void profileRenameKeepsSessionAndLegacyLinkAndRejectsAnOccupiedName() throws Exception {
        String email = registerAccount();
        var user = users.findByEmailIgnoreCase(email).orElseThrow();
        String legacyHandle = "creator-" + user.getId();
        String originalName = user.getUsername();
        String occupiedName = users.findByEmailIgnoreCase(registerAccount()).orElseThrow().getUsername();
        var result = login(email, csrf(null));
        var session = (MockHttpSession) result.getRequest().getSession(false);
        Csrf csrf = csrf(session);

        mvc.perform(put("/api/profile/me").session(session).header(csrf.header(), csrf.token())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(Map.of(
                                "username", originalName, "description", "My biography"))))
                .andExpect(status().isOk());

        String renamed = "renamed_" + UUID.randomUUID().toString().replace("-", "").substring(0, 12);
        mvc.perform(put("/api/profile/me").session(session).header(csrf.header(), csrf.token())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(Map.of(
                                "username", renamed.toUpperCase(java.util.Locale.ROOT),
                                "description", "My biography"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.username").value(renamed));
        mvc.perform(get("/api/auth/me").session(session))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value(email))
                .andExpect(jsonPath("$.publicName").value(renamed));
        mvc.perform(get("/api/profile/" + legacyHandle))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.username").value(renamed))
                .andExpect(jsonPath("$.email").value(renamed));
        mvc.perform(put("/api/profile/me").session(session).header(csrf.header(), csrf.token())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(Map.of(
                                "username", occupiedName, "description", "Should not change"))))
                .andExpect(status().isConflict());
        mvc.perform(get("/api/auth/me").session(session))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.publicName").value(renamed));
    }

    @Test void registersAndRestoresAuthenticationFromSession() throws Exception {
        String email = registerAccount();
        Csrf before = csrf(null);
        String anonymousSessionId = before.session().getId();
        var result = login(email, before);
        var session = (MockHttpSession) result.getRequest().getSession(false);
        assertNotNull(session);
        assertNotEquals(anonymousSessionId, session.getId());
        mvc.perform(get("/api/auth/me").session(session))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value(email));
        String handle = mapper.readTree(result.getResponse().getContentAsString()).path("publicName").asText();
        assertTrue(handle.matches("[a-z0-9_]{3,30}"));
        mvc.perform(get("/api/profile/" + handle)).andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value(handle));
        mvc.perform(get("/api/profile/" + email)).andExpect(status().isNotFound());
    }

    @Test void rejectsWrongPasswordAndDoesNotAcceptBasicAuthentication() throws Exception {
        String email = registerAccount();
        Csrf csrf = csrf(null);
        mvc.perform(post("/api/auth/login").session(csrf.session()).header(csrf.header(), csrf.token())
                        .param("email", email).param("password", "wrongPassword"))
                .andExpect(status().isUnauthorized())
                .andExpect(header().doesNotExist("WWW-Authenticate"))
                .andExpect(jsonPath("$.error").value("Invalid email or password"));
        String basic = "Basic " + Base64.getEncoder().encodeToString((email + ":" + PASSWORD).getBytes(java.nio.charset.StandardCharsets.UTF_8));
        mvc.perform(get("/api/auth/me").header("Authorization", basic))
                .andExpect(status().isUnauthorized())
                .andExpect(header().doesNotExist("WWW-Authenticate"));
    }

    @Test void rejectsMissingAndInvalidCsrfBeforeMutatingData() throws Exception {
        mvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(Map.of("email", "csrf@example.com", "password", PASSWORD))))
                .andExpect(status().isForbidden());
        Csrf csrf = csrf(null);
        mvc.perform(post("/api/auth/login").session(csrf.session())
                        .header(csrf.header(), "incorrect-token")
                        .param("email", "csrf@example.com").param("password", PASSWORD))
                .andExpect(status().isForbidden());
    }

    @Test void logoutInvalidatesTheAuthenticatedSession() throws Exception {
        String email = registerAccount();
        var result = login(email, csrf(null));
        var session = (MockHttpSession) result.getRequest().getSession(false);
        Csrf csrf = csrf(session);
        mvc.perform(post("/api/auth/logout").session(session).header(csrf.header(), csrf.token()))
                .andExpect(status().isNoContent());
        assertTrue(session.isInvalid());
        mvc.perform(get("/api/auth/me")).andExpect(status().isUnauthorized());
    }

    @Test void loginRotatesCsrfAndRequiresANewTokenForLogout() throws Exception {
        String email = registerAccount();
        Csrf old = csrf(null);
        var result = login(email, old);
        var session = (MockHttpSession) result.getRequest().getSession(false);
        mvc.perform(post("/api/auth/logout").session(session).header(old.header(), old.token()))
                .andExpect(status().isForbidden());
        Csrf fresh = csrf(session);
        mvc.perform(post("/api/auth/logout").session(session).header(fresh.header(), fresh.token()))
                .andExpect(status().isNoContent());
    }

    @Test void anonymousUploadWithValidCsrfStillRequiresLogin() throws Exception {
        Csrf csrf = csrf(null);
        mvc.perform(multipart("/api/videos/upload")
                        .file(new MockMultipartFile("file", "test.mp4", "video/mp4", new byte[] {1, 2, 3}))
                        .param("title", "Guest upload").session(csrf.session()).header(csrf.header(), csrf.token()))
                .andExpect(status().isUnauthorized());
    }

    @Test void swaggerDocumentsRealSessionAndCsrfContract() throws Exception {
        var response = mvc.perform(get("/v3/api-docs"))
                .andExpect(status().isOk()).andReturn();
        var spec = mapper.readTree(response.getResponse().getContentAsString());
        assertEquals("ProTube REST API", spec.path("info").path("title").asText());
        assertEquals("/", spec.path("servers").get(0).path("url").asText());
        assertEquals("PROTUBESESSION", spec.at("/components/securitySchemes/sessionCookie/name").asText());
        assertEquals("X-CSRF-TOKEN", spec.at("/components/securitySchemes/csrfToken/name").asText());
        var paths = spec.path("paths");
        assertFalse(paths.has("/api/hello"));
        assertTrue(paths.path("/api/auth/login").path("post").path("requestBody").path("content").has("application/x-www-form-urlencoded"));
        assertTrue(paths.path("/api/auth/logout").path("post").path("responses").has("204"));
        assertTrue(paths.path("/api/videos/upload").path("post").path("security").get(0).has("sessionCookie"));
        assertTrue(paths.path("/api/videos/upload").path("post").path("security").get(0).has("csrfToken"));
        assertEquals("binary", paths.path("/api/videos/upload").path("post").path("requestBody").path("content")
                .path("multipart/form-data").path("schema").path("properties").path("file").path("format").asText());
        assertTrue(paths.path("/api/videos").path("get").path("security").isEmpty());
        assertTrue(paths.path("/api/videos/{videoId}/stats/studio").path("get").path("responses").has("403"));
        int count = 0;
        for (var item : paths) for (String method : java.util.List.of("get", "post", "put", "delete", "patch"))
            if (item.has(method)) count++;
        assertEquals(29, count);
        assertTrue(paths.path("/api/auth/google/status").path("get").path("security").isEmpty());
    }
}
