package com.tecnocampus.LS2.protube_back.users;

import jakarta.persistence.*;

@Entity
@Table(name = "app_users", uniqueConstraints = @UniqueConstraint(columnNames = "email"))
public class AppUser {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false, unique = true)
    private String email;
    @Column(nullable = false)
    private String passwordHash;
    @Column(nullable = false, length = 500)
    private String description = "";
    @Column(nullable = false, length = 500)
    private String avatarUrl = "";
    @Column(name = "username", length = 30, unique = true)
    private String username;
    @Column(name = "google_subject", length = 255, unique = true)
    private String googleSubject;
    protected AppUser() {}
    public AppUser(String email, String passwordHash) {
        this.email = email;
        this.passwordHash = passwordHash;
    }
    public AppUser(String email, String passwordHash, String username) {
        this(email, passwordHash);
        setUsername(username);
    }

    public static AppUser googleAccount(String email, String passwordHash, String username, String subject) {
        AppUser user = new AppUser(email, passwordHash, username);
        user.googleSubject = subject;
        return user;
    }

    public String getGoogleSubject() { return googleSubject; }

    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = normalizeUsername(username);
    }

    public static String normalizeUsername(String value) {
        String normalized = value == null
                ? ""
                : value.trim().toLowerCase(java.util.Locale.ROOT);

        if (!normalized.matches("[a-z0-9_]{3,30}")) {
            throw new IllegalArgumentException(
                    "Username must contain 3 to 30 letters, numbers or underscores"
            );
        }

        return normalized;
    }
    public String getDescription() { return description; }
    public String getAvatarUrl() { return avatarUrl; }
    public void setDescription(String description) { this.description = description; }
    public void setAvatarUrl(String avatarUrl) { this.avatarUrl = avatarUrl; }
    public Long getId() { return id; }
    public String getEmail() { return email; }
    public String getPasswordHash() { return passwordHash; }
}
