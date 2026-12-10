package com.tecnocampus.LS2.protube_back.configuration;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.Operation;
import io.swagger.v3.oas.models.PathItem;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.media.*;
import io.swagger.v3.oas.models.parameters.RequestBody;
import io.swagger.v3.oas.models.responses.ApiResponse;
import io.swagger.v3.oas.models.responses.ApiResponses;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import io.swagger.v3.oas.models.servers.Server;
import org.springdoc.core.customizers.OpenApiCustomizer;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.ArrayList;
import java.util.List;

/** Documents the actual cookie-session REST contract without changing security filters. */
@Configuration
public class OpenApiConfig {
    @Bean
    OpenAPI proTubeOpenApi() {
        return new OpenAPI()
                .info(new Info().title("ProTube REST API").version("1.0")
                        .description("""
                                Video platform — Software Lab II, TecnoCampus.

                                Public GET requests work immediately. For writes, execute GET /api/auth/csrf,
                                copy token into Authorize > csrfToken, then execute the request. For private
                                endpoints, first sign in through POST /api/auth/login or the same-origin
                                ProTube application. The browser sends the HttpOnly PROTUBESESSION cookie
                                automatically; it cannot be entered manually through Swagger UI.
                                Refresh the CSRF token after login/logout and before writes. Use only a
                                disposable account/data set when testing mutations.
                                """))
                .servers(List.of(new Server().url("/").description("Current origin")))
                .components(new Components()
                        .addSecuritySchemes("sessionCookie", new SecurityScheme()
                                .type(SecurityScheme.Type.APIKEY).in(SecurityScheme.In.COOKIE)
                                .name("PROTUBESESSION").description("Browser-managed HttpOnly session cookie; sign in first."))
                        .addSecuritySchemes("csrfToken", new SecurityScheme()
                                .type(SecurityScheme.Type.APIKEY).in(SecurityScheme.In.HEADER)
                                .name("X-CSRF-TOKEN").description("Fresh token from GET /api/auth/csrf in the same session.")));
    }

    @Bean
    OpenApiCustomizer proTubeOperations() {
        return api -> {
            // Login and logout are implemented by Spring Security filters, not MVC controllers.
            api.getPaths().addPathItem("/api/auth/login", new PathItem().post(new Operation()
                    .operationId("login").requestBody(body("application/x-www-form-urlencoded",
                            object("email", new StringSchema().format("email"),
                                    "password", new StringSchema().format("password")).required(List.of("email", "password"))))));
            api.getPaths().addPathItem("/api/auth/logout", new PathItem().post(new Operation().operationId("logout")));

            describe(api, "/api/auth/csrf", PathItem.HttpMethod.GET, "Authentication",
                    "Get a fresh CSRF token", "Public. Obtain the token in the same browser session before every write; repeat after login or logout.",
                    200, object("token", text(), "headerName", text()), false, false);
            describe(api, "/api/auth/register", PathItem.HttpMethod.POST, "Authentication",
                    "Register an account", "Email, unique username (3–30 letters, numbers or underscores) and password (8–72 characters). Registration does not itself create an authenticated session.",
                    201, object("email", text()), false, true, 400, 409);
            describe(api, "/api/auth/login", PathItem.HttpMethod.POST, "Authentication",
                    "Sign in", "Spring Security processes URL-encoded email/password. A successful response sets the HttpOnly PROTUBESESSION cookie; obtain a fresh CSRF token afterwards.",
                    200, account(), false, true, 401);
            describe(api, "/api/auth/logout", PathItem.HttpMethod.POST, "Authentication",
                    "Sign out", "Invalidates the session and expires the session cookie. Obtain a fresh CSRF token before another write.",
                    204, null, false, true);
            describe(api, "/api/auth/google/status", PathItem.HttpMethod.GET, "Authentication",
                    "Google sign-in availability", "True only when optional Google OpenID Connect login is configured; no credentials are exposed.",
                    200, object("enabled", new BooleanSchema()), false, false);
            describe(api, "/api/auth/me", PathItem.HttpMethod.GET, "Authentication",
                    "Get signed-in account", "Returns only your own email and public name.",
                    200, account(), true, false);
            describe(api, "/api/profile/me", PathItem.HttpMethod.GET, "Profiles",
                    "Get own profile", "Private account profile.",
                    200, profile(false), true, false, 404);
            describe(api, "/api/profile/me", PathItem.HttpMethod.PUT, "Profiles",
                    "Edit own profile", "Update username and biography (maximum 500 characters).",
                    200, profile(false), true, true, 400, 404, 409);
            describe(api, "/api/profile/me/avatar", PathItem.HttpMethod.POST, "Profiles",
                    "Upload avatar", "PNG or JPEG, maximum 2 MB.",
                    200, object("avatarUrl", text()), true, true, 400);
            describe(api, "/api/profile/{handle}", PathItem.HttpMethod.GET, "Profiles",
                    "Get public creator profile", "The legacy email field contains the public handle, never the login email.",
                    200, profile(true), false, false, 404);
            describe(api, "/api/profile/avatar/{name}", PathItem.HttpMethod.GET, "Profiles",
                    "Read avatar image", "Returns a PNG or JPEG file.",
                    200, null, false, false, 404);
            describe(api, "/api/videos", PathItem.HttpMethod.GET, "Videos",
                    "List playable videos", "Catalog uses public creator handles.",
                    200, array(video()), false, false);
            describe(api, "/api/videos/search", PathItem.HttpMethod.GET, "Videos",
                    "Search the video catalog", "Case-insensitive search by title, description, tags and category, ranked by relevance.",
                    200, array(video()), false, false);
            describe(api, "/api/videos/mine", PathItem.HttpMethod.GET, "Videos",
                    "List own uploads", "Only videos belonging to the current account.",
                    200, array(video()), true, false);
            describe(api, "/api/videos/upload", PathItem.HttpMethod.POST, "Videos",
                    "Upload a video", "Multipart MP4, up to 100 MB. Optional comma-separated tags (10 tags, 30 characters each).",
                    201, object("id", text(), "title", text()), true, true, 400, 413);
            describe(api, "/api/videos/{id}/metadata", PathItem.HttpMethod.PUT, "Videos",
                    "Edit video metadata", "Owner only. Title, description, tags and category; tags and category omitted preserve existing values.",
                    200, object("id", text(), "title", text(), "description", text(), "tags", array(text()), "category", text()), true, true, 400, 404);
            describe(api, "/api/videos/{id}/thumbnail", PathItem.HttpMethod.POST, "Videos",
                    "Replace video thumbnail", "Owner only. WebP, up to 2 MB.",
                    200, object("thumbnailUrl", text()), true, true, 400, 404);
            describe(api, "/api/videos/{videoId}/stats", PathItem.HttpMethod.GET, "Statistics",
                    "Get video statistics", "Total views and comments.",
                    200, summary(), false, false, 404);
            describe(api, "/api/videos/{videoId}/stats/studio", PathItem.HttpMethod.GET, "Statistics",
                    "Get creator analytics", "Owner only. Includes 28 UTC daily view counts.",
                    200, object("views", count(), "comments", count(), "viewsLast28Days", count(), "dailyViews", array(object("date", new StringSchema().format("date"), "views", count())), "timezone", text()), true, false, 400, 403, 404);
            describe(api, "/api/videos/{videoId}/stats/view", PathItem.HttpMethod.POST, "Statistics",
                    "Record a view", "Public endpoint with CSRF and a two-minute, single-instance per-client/video cooldown.",
                    200, object("views", count()), false, true, 404);
            describe(api, "/api/videos/{videoId}/comments", PathItem.HttpMethod.GET, "Comments",
                    "List comments and replies", "Author names are public handles; parentId is null for top-level comments.",
                    200, array(comment()), false, false);
            describe(api, "/api/videos/{videoId}/comments", PathItem.HttpMethod.POST, "Comments",
                    "Publish a comment", "Signed in; 1–2000 characters.",
                    201, comment(), true, true, 400, 404);
            describe(api, "/api/videos/{videoId}/comments/{commentId}/replies", PathItem.HttpMethod.POST, "Comments",
                    "Reply to a comment", "Only one reply level is allowed.",
                    201, comment(), true, true, 400, 404);
            describe(api, "/api/videos/{videoId}/comments/likes", PathItem.HttpMethod.GET, "Comments",
                    "Get all comment like counts", "Map from comment ID to count, including zero-like comments.",
                    200, new MapSchema().additionalProperties(count()), false, false);
            describe(api, "/api/videos/{videoId}/comments/likes/mine", PathItem.HttpMethod.GET, "Comments",
                    "Get my liked comment IDs", "Limited to the requested video.",
                    200, object("commentIds", array(count())), true, false);
            describe(api, "/api/videos/{videoId}/comments/{commentId}/likes", PathItem.HttpMethod.GET, "Comments",
                    "Get comment like count", "Comment must belong to this video.",
                    200, object("likes", count()), false, false, 404);
            describe(api, "/api/videos/{videoId}/comments/{commentId}/likes", PathItem.HttpMethod.POST, "Comments",
                    "Toggle a comment like", "Transactionally toggles the current user's like.",
                    200, object("likes", count(), "liked", new BooleanSchema()), true, true, 404);
            describe(api, "/api/library/{collection}", PathItem.HttpMethod.GET, "Library",
                    "List saved video IDs", "Collection: liked or watch-later. Private to the account.",
                    200, object("videoIds", array(text())), true, false, 400);
            describe(api, "/api/library/{collection}/{videoId}", PathItem.HttpMethod.POST, "Library",
                    "Toggle a saved video", "Collection: liked or watch-later. Returns the new saved state.",
                    200, object("saved", new BooleanSchema()), true, true, 400, 404);

            Schema<?> rating = object("average", new io.swagger.v3.oas.models.media.NumberSchema(), "count", count(), "ownRating", count());
            Schema<?> subscription = object("subscribed", new BooleanSchema(), "canSubscribe", new BooleanSchema());
            Schema<?> history = object("videoId", text(), "seconds", count(), "updatedAt", new StringSchema().format("date-time").nullable(true));
            describe(api, "/api/videos/{id}/rating", PathItem.HttpMethod.GET, "Engagement", "Get video rating", "Public average and count; own rating for authenticated users.", 200, rating, false, false, 404);
            describe(api, "/api/videos/{id}/rating", PathItem.HttpMethod.PUT, "Engagement", "Set rating", "One rating per account, 1 to 5 stars.", 200, rating, true, true, 400, 404);
            describe(api, "/api/subscriptions", PathItem.HttpMethod.GET, "Engagement", "List subscriptions", "Private creator handles.", 200, array(text()), true, false);
            describe(api, "/api/subscriptions/{handle}", PathItem.HttpMethod.GET, "Engagement", "Subscription status", "Private subscription state.", 200, subscription, true, false, 404);
            describe(api, "/api/subscriptions/{handle}", PathItem.HttpMethod.PUT, "Engagement", "Set subscription", "Subscribe or unsubscribe explicitly.", 200, subscription, true, true, 400, 404);
            describe(api, "/api/history", PathItem.HttpMethod.GET, "Engagement", "Watch history", "Latest 100 private playback records.", 200, array(history), true, false);
            describe(api, "/api/history/{id}", PathItem.HttpMethod.GET, "Engagement", "Playback position", "Own saved position or zero.", 200, history, true, false, 404);
            describe(api, "/api/history/{id}", PathItem.HttpMethod.PUT, "Engagement", "Save playback position", "Position in seconds.", 200, history, true, true, 400, 404);
            // Explicit multipart schemas keep file inputs usable in Swagger UI.
            operation(api, "/api/videos/upload", PathItem.HttpMethod.POST)
                    .requestBody(body("multipart/form-data", object("file", binary(), "title", text(),
                            "description", text(), "tags", text(), "category", text()).required(List.of("file", "title"))));
            operation(api, "/api/videos/{id}/thumbnail", PathItem.HttpMethod.POST)
                    .requestBody(body("multipart/form-data", object("file", binary()).required(List.of("file"))));
            operation(api, "/api/profile/me/avatar", PathItem.HttpMethod.POST)
                    .requestBody(body("multipart/form-data", object("file", binary()).required(List.of("file"))));
            operation(api, "/api/profile/avatar/{name}", PathItem.HttpMethod.GET).getResponses().get("200")
                    .content(new Content().addMediaType("image/png", new MediaType().schema(binary()))
                            .addMediaType("image/jpeg", new MediaType().schema(binary())));
        };
    }

    private static Operation operation(OpenAPI api, String path, PathItem.HttpMethod method) {
        PathItem item = api.getPaths().get(path);
        if (item == null || item.readOperationsMap().get(method) == null)
            throw new IllegalStateException("Missing documented route: " + method + " " + path);
        return item.readOperationsMap().get(method);
    }

    private static void describe(OpenAPI api, String path, PathItem.HttpMethod method,
                                 String tag, String title, String detail, int status, Schema<?> schema,
                                 boolean authenticated, boolean csrf, int... errors) {
        Operation op = operation(api, path, method);
        op.tags(List.of(tag)).summary(title).description(detail);
        List<SecurityRequirement> security = new ArrayList<>();
        if (authenticated || csrf) {
            SecurityRequirement requirement = new SecurityRequirement();
            if (authenticated) requirement.addList("sessionCookie");
            if (csrf) requirement.addList("csrfToken");
            security.add(requirement);
        }
        op.setSecurity(security);
        ApiResponse success = new ApiResponse().description(status == 201 ? "Created" : status == 204 ? "No content" : "Successful response");
        if (schema != null) success.content(new Content().addMediaType("application/json", new MediaType().schema(schema)));
        ApiResponses responses = new ApiResponses().addApiResponse(Integer.toString(status), success);
        if (authenticated) responses.addApiResponse("401", new ApiResponse().description("Authentication required"));
        if (csrf) responses.addApiResponse("403", new ApiResponse().description("Missing or invalid CSRF token, or insufficient permissions"));
        for (int error : errors) {
            responses.addApiResponse(Integer.toString(error), new ApiResponse().description(switch (error) {
                case 400 -> "Invalid request";
                case 401 -> "Invalid credentials";
                case 403 -> "Insufficient permissions";
                case 404 -> "Resource not found";
                case 409 -> "Email or username already in use";
                case 413 -> "Request too large";
                default -> "Request failed";
            }));
        }
        op.setResponses(responses);
    }

    private static RequestBody body(String type, Schema<?> schema) {
        return new RequestBody().required(true).content(new Content().addMediaType(type, new MediaType().schema(schema)));
    }
    private static StringSchema text() { return new StringSchema(); }
    private static Schema<?> binary() { return new StringSchema().format("binary"); }
    private static IntegerSchema count() { return new IntegerSchema().format("int64"); }
    private static ArraySchema array(Schema<?> items) { return new ArraySchema().items(items); }
    private static ObjectSchema object(Object... fields) {
        ObjectSchema result = new ObjectSchema();
        for (int i = 0; i < fields.length; i += 2)
            result.addProperty((String) fields[i], (Schema<?>) fields[i + 1]);
        return result;
    }
    private static ObjectSchema account() { return object("email", text(), "publicName", text()); }
    private static ObjectSchema profile(boolean publicProfile) {
        return object("email", text().description(publicProfile ? "Public handle, not login email" : "Your login email"),
                "description", text(), "avatarUrl", text(), "username", text());
    }
    private static ObjectSchema video() {
        return object("id", text(), "title", text(), "description", text(), "channel", text(),
                "videoUrl", text(), "thumbnailUrl", text(), "tags", array(text()), "category", text());
    }
    private static ObjectSchema summary() { return object("views", count(), "comments", count()); }
    private static ObjectSchema comment() {
        return object("id", count(), "author", text(), "content", text(),
                "createdAt", new StringSchema().format("date-time"), "parentId", count().nullable(true));
    }
}
