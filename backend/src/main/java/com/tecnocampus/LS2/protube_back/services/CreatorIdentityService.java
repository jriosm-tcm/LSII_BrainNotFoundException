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

    /** The public identifier is separate from the login email; existing DB rows need no migration. */
    public String handleFor(String email) {
        return users.findByEmailIgnoreCase(email)
                .map(user -> "creator-" + user.getId())
                .orElse("Legacy creator");
    }

    public Optional<AppUser> findByHandle(String handle) {
        if (handle == null || !handle.matches("creator-[0-9]+")) return Optional.empty();
        try {
            return users.findById(Long.parseLong(handle.substring("creator-".length())));
        } catch (NumberFormatException ex) {
            return Optional.empty();
        }
    }
}
