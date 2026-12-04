package com.tecnocampus.LS2.protube_back.services;

import com.tecnocampus.LS2.protube_back.users.AppUser;
import com.tecnocampus.LS2.protube_back.users.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.Optional;

@Service
public class ProfileService {
    private final UserRepository users;

    public ProfileService(UserRepository users) {
        this.users = users;
    }

    public record Profile(String email, String description, String avatarUrl, String username) {
        public static Profile from(AppUser user) {
            return new Profile(
                    user.getEmail(),
                    user.getDescription(),
                    user.getAvatarUrl(),
                    user.getUsername() == null ? "" : user.getUsername()
            );
        }
    }

    @Transactional(readOnly = true)
    public Optional<Profile> findByEmail(String email) {
        return users.findByEmailIgnoreCase(email).map(Profile::from);
    }

    @Transactional
    public Optional<Profile> update(
            String email,
            String description,
            String username
    ) {
        String normalized = AppUser.normalizeUsername(username);

        return users.findByEmailIgnoreCase(email).map(user -> {
            boolean occupiedByAnotherUser = users.findByUsername(normalized)
                    .filter(existing ->
                            !existing.getEmail().equalsIgnoreCase(user.getEmail()))
                    .isPresent();

            if (occupiedByAnotherUser) {
                throw new IllegalStateException("Username already in use");
            }

            user.setUsername(normalized);
            user.setDescription(description == null ? "" : description);

            return Profile.from(users.saveAndFlush(user));
        });
    }
}
