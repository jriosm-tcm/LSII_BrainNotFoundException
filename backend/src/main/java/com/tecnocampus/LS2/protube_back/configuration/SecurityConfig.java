package com.tecnocampus.LS2.protube_back.configuration;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.tecnocampus.LS2.protube_back.services.GoogleAccountService;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.security.oauth2.client.registration.ClientRegistrationRepository;
import org.springframework.security.oauth2.client.oidc.userinfo.OidcUserService;
import com.tecnocampus.LS2.protube_back.services.CreatorIdentityService;
import com.tecnocampus.LS2.protube_back.users.UserRepository;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.HttpStatusEntryPoint;
import org.springframework.security.web.csrf.HttpSessionCsrfTokenRepository;
import org.springframework.security.web.savedrequest.NullRequestCache;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;
import java.util.Map;

@Configuration
public class SecurityConfig {

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public UserDetailsService userDetailsService(UserRepository repository) {
        return email -> repository.findByEmailIgnoreCase(email)
                .filter(user -> user.getGoogleSubject() == null)
                .map(user -> User.withUsername(user.getEmail())
                        .password(user.getPasswordHash())
                        .roles("USER")
                        .build())
                .orElseThrow(() ->
                        new UsernameNotFoundException("Invalid credentials"));
    }

    @Bean
    public SecurityFilterChain securityFilterChain(
            HttpSecurity http,
            ObjectMapper mapper,
            CreatorIdentityService identities,
            ObjectProvider<ClientRegistrationRepository> registrations,
            GoogleAccountService googleAccounts
    ) throws Exception {

        http
                .cors(Customizer.withDefaults())

                .csrf(csrf -> csrf.csrfTokenRepository(
                        new HttpSessionCsrfTokenRepository()
                ))

                .sessionManagement(session -> session
                        .sessionCreationPolicy(
                                SessionCreationPolicy.IF_REQUIRED
                        )
                        .sessionFixation(fixation ->
                                fixation.changeSessionId()
                        )
                )

                .requestCache(cache ->
                        cache.requestCache(new NullRequestCache())
                )

                .authorizeHttpRequests(auth -> auth
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/auth/csrf", "/api/auth/google/status",
                                "/api/oauth2/authorization/google", "/api/login/oauth2/code/google"
                        ).permitAll()

                        .requestMatchers(
                                HttpMethod.POST,
                                "/api/auth/register",
                                "/api/auth/login"
                        ).permitAll()

                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/profile/me",
                                "/api/videos/mine",
                                "/api/videos/*/stats/studio",
                                "/api/videos/*/comments/likes/mine"
                        ).authenticated()

                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/profile/avatar/*"
                        ).permitAll()

                        .requestMatchers(
                                HttpMethod.POST,
                                "/api/profile/me/avatar",
                                "/api/videos/*/thumbnail"
                        ).authenticated()

                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/videos/**",
                                "/media/**",
                                "/api/profile/*"
                        ).permitAll()

                        .requestMatchers(
                                HttpMethod.POST,
                                "/api/videos/*/comments",
                                "/api/videos/*/comments/*/replies",
                                "/api/videos/*/comments/*/likes"
                        ).authenticated()

                        .requestMatchers(
                                HttpMethod.POST,
                                "/api/videos/*/stats/view"
                        ).permitAll()

                        .requestMatchers(
                                HttpMethod.PUT,
                                "/api/profile/me",
                                "/api/videos/*/metadata"
                        ).authenticated()

                        .requestMatchers(
                                HttpMethod.POST,
                                "/api/videos/upload"
                        ).authenticated()

                        .requestMatchers(
                                "/api/**"
                        ).authenticated()

                        .anyRequest().permitAll()
                )

                .exceptionHandling(exceptions -> exceptions
                        .authenticationEntryPoint(
                                new HttpStatusEntryPoint(
                                        HttpStatus.UNAUTHORIZED
                                )
                        )
                )

                .httpBasic(AbstractHttpConfigurer::disable)

                .formLogin(form -> form
                        .loginPage("/login")
                        .loginProcessingUrl("/api/auth/login")
                        .usernameParameter("email")
                        .passwordParameter("password")

                        .successHandler((request, response, authentication) -> {
                            response.setStatus(HttpStatus.OK.value());
                            response.setContentType(
                                    MediaType.APPLICATION_JSON_VALUE
                            );
                            response.setCharacterEncoding("UTF-8");
                            response.setHeader("Cache-Control", "no-store");

                            mapper.writeValue(
                                    response.getOutputStream(),
                                    Map.of(
                                            "email",
                                            authentication.getName(),
                                            "publicName",
                                            identities.handleFor(
                                                    authentication.getName()
                                            )
                                    )
                            );
                        })

                        .failureHandler((request, response, exception) -> {
                            response.setStatus(
                                    HttpStatus.UNAUTHORIZED.value()
                            );
                            response.setContentType(
                                    MediaType.APPLICATION_JSON_VALUE
                            );
                            response.setCharacterEncoding("UTF-8");
                            response.setHeader("Cache-Control", "no-store");

                            mapper.writeValue(
                                    response.getOutputStream(),
                                    Map.of(
                                            "error",
                                            "Invalid email or password"
                                    )
                            );
                        })

                        .permitAll()
                )

                .logout(logout -> logout
                        .logoutUrl("/api/auth/logout")
                        .invalidateHttpSession(true)
                        .clearAuthentication(true)
                        .deleteCookies("PROTUBESESSION")
                        .logoutSuccessHandler((request, response, authentication) ->
                                response.setStatus(
                                        HttpStatus.NO_CONTENT.value()
                                )
                        )
                        .permitAll()
                );

        ClientRegistrationRepository clients = registrations.getIfAvailable();
        if (clients != null) {
            OidcUserService delegate = new OidcUserService();
            http.oauth2Login(oauth -> oauth
                    .clientRegistrationRepository(clients)
                    .loginPage("/login")
                    .authorizationEndpoint(endpoint -> endpoint.baseUri("/api/oauth2/authorization"))
                    .redirectionEndpoint(endpoint -> endpoint.baseUri("/api/login/oauth2/code/*"))
                    .userInfoEndpoint(endpoint -> endpoint.oidcUserService(request ->
                            googleAccounts.authenticate(delegate.loadUser(request))))
                    .successHandler((request, response, authentication) -> {
                        response.setStatus(302);
                        response.setHeader("Location", "/");
                        response.setHeader("Cache-Control", "no-store");
                    })
                    .failureHandler((request, response, exception) -> {
                        response.setStatus(302);
                        response.setHeader("Location", "/login?oauth=failed");
                        response.setHeader("Cache-Control", "no-store");
                    }));
        }
        return http.build();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration config = new CorsConfiguration();

        config.setAllowedOrigins(List.of(
                "http://localhost:5173",
                "http://127.0.0.1:5173",
                "http://localhost:8080",
                "http://127.0.0.1:8080"
        ));

        config.setAllowCredentials(true);

        config.setAllowedMethods(List.of(
                "GET",
                "POST",
                "PUT",
                "OPTIONS"
        ));

        config.setAllowedHeaders(List.of(
                "Content-Type",
                "X-CSRF-TOKEN"
        ));

        UrlBasedCorsConfigurationSource source =
                new UrlBasedCorsConfigurationSource();

        source.registerCorsConfiguration("/api/**", config);

        return source;
    }
}
