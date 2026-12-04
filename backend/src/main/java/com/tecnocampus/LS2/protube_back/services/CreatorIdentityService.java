package com.tecnocampus.LS2.protube_back.services;

import com.tecnocampus.LS2.protube_back.users.AppUser;
import com.tecnocampus.LS2.protube_back.users.UserRepository;
import org.springframework.stereotype.Service;
import java.util.Optional;

@Service
public class CreatorIdentityService {
    private final UserRepository users;

    public CreatorIdentityService(UserRepository users) {
        this.users = users;
    }

    public String handleFor(String email) {
        return users.findByEmailIgnoreCase(email)
                .map(user -> {
                    String username = user.getUsername();

                    return username == null || username.isBlank()
                            ? "creator-" + user.getId()
                            : username;
                })
                .orElse("Legacy creator");
    }

    public Optional<AppUser> findByHandle(String handle) {
        if (handle == null) return Optional.empty();

        String normalized = handle.trim()
                .toLowerCase(java.util.Locale.ROOT);

        if (normalized.matches("creator-[0-9]+")) {
            try {
                return users.findById(Long.parseLong(
                        normalized.substring("creator-".length())
                ));
            } catch (NumberFormatException ex) {
                return Optional.empty();
            }
        }

        if (!normalized.matches("[a-z0-9_]{3,30}")) {
            return Optional.empty();
        }

        return users.findByUsername(normalized);
    }
}
