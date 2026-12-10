package com.tecnocampus.LS2.protube_back.services;

import com.tecnocampus.LS2.protube_back.users.AppUser;
import com.tecnocampus.LS2.protube_back.users.UserRepository;
import org.springframework.stereotype.Service;
import java.util.Optional;
import java.util.Collection;
import java.util.List;
import java.util.Map;
import java.util.HashMap;
import java.util.Locale;
import java.util.Objects;

@Service
public class CreatorIdentityService {
    private final UserRepository users;

    public CreatorIdentityService(UserRepository users) {
        this.users = users;
    }

    public String handleFor(String email) {
        return users.findByEmailIgnoreCase(email).map(CreatorIdentityService::publicHandle)
                .orElse("Legacy creator");
    }

    private static String publicHandle(AppUser user) {
        String username = user.getUsername();
        return username == null || username.isBlank() ? "creator-" + user.getId() : username;
    }

    /** Resolve distinct owners in bounded batches instead of one database query per item. */
    public Map<String, String> handlesFor(Collection<String> emails) {
        List<String> normalized = emails.stream().filter(Objects::nonNull)
                .map(email -> email.toLowerCase(Locale.ROOT)).distinct().toList();
        Map<String, String> handles = new HashMap<>();
        for (int start = 0; start < normalized.size(); start += 500) {
            for (AppUser user : users.findAllByNormalizedEmails(
                    normalized.subList(start, Math.min(start + 500, normalized.size())))) {
                handles.put(user.getEmail().toLowerCase(Locale.ROOT), publicHandle(user));
            }
        }
        Map<String, String> result = new HashMap<>();
        for (String email : emails) {
            if (email != null) result.put(email,
                    handles.getOrDefault(email.toLowerCase(Locale.ROOT), "Legacy creator"));
        }
        return result;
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
