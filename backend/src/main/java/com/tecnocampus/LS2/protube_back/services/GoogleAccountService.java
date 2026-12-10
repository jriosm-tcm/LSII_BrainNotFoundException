package com.tecnocampus.LS2.protube_back.services;

import com.tecnocampus.LS2.protube_back.users.AppUser;
import com.tecnocampus.LS2.protube_back.users.UserRepository;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.security.oauth2.core.OAuth2Error;
import org.springframework.security.oauth2.core.oidc.user.DefaultOidcUser;
import org.springframework.security.oauth2.core.oidc.user.OidcUser;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Locale;
import java.util.UUID;

@Service
public class GoogleAccountService {
    private final UserRepository users;
    private final PasswordEncoder encoder;

    public GoogleAccountService(UserRepository users, PasswordEncoder encoder) {
        this.users = users;
        this.encoder = encoder;
    }

    // Only called after Spring Security has validated the Google ID token.
    public OidcUser authenticate(OidcUser principal) {
        var token = principal.getIdToken();
        String subject = token.getSubject();
        String email = token.getClaimAsString("email");
        if (subject == null || subject.isBlank() || subject.length() > 255 ||
                email == null || email.isBlank() || email.length() > 255 ||
                !Boolean.TRUE.equals(token.getClaimAsBoolean("email_verified"))) {
            throw rejected();
        }
        String normalized = email.trim().toLowerCase(Locale.ROOT);
        AppUser user = users.findByGoogleSubject(subject).orElse(null);
        if (user != null) {
            // Existing ownership references use email: do not silently migrate them.
            if (!user.getEmail().equals(normalized)) throw rejected();
        } else {
            // Never sign into an existing local or other Google account by matching email.
            if (users.existsByEmailIgnoreCase(normalized)) throw rejected();
            String username = "google_" + UUID.randomUUID().toString().replace("-", "").substring(0, 20);
            try {
                user = users.saveAndFlush(AppUser.googleAccount(normalized,
                        encoder.encode(UUID.randomUUID().toString()), username, subject));
            } catch (DataIntegrityViolationException duplicate) {
                // A concurrent account creation must be retried rather than linked by email.
                throw rejected();
            }
        }
        return new LocalPrincipal(principal, user.getEmail());
    }

    private OAuth2AuthenticationException rejected() {
        return new OAuth2AuthenticationException(new OAuth2Error("google_account_unavailable"));
    }

    // The local email remains the principal name for the existing REST ownership checks.
    private static final class LocalPrincipal extends DefaultOidcUser {
        private final String localEmail;

        private LocalPrincipal(OidcUser principal, String email) {
            super(List.of(new SimpleGrantedAuthority("ROLE_USER")),
                    principal.getIdToken(), principal.getUserInfo(), "sub");
            this.localEmail = email;
        }

        @Override public String getName() { return localEmail; }
    }
}
