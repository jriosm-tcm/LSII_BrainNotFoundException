package com.tecnocampus.LS2.protube_back.users;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;
import java.util.Collection;
import java.util.List;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface UserRepository extends JpaRepository<AppUser, Long> {
    Optional<AppUser> findByGoogleSubject(String googleSubject);
    Optional<AppUser> findByEmailIgnoreCase(String email);
    boolean existsByEmailIgnoreCase(String email);
    @Query("select u from AppUser u where lower(u.email) in :emails")
    List<AppUser> findAllByNormalizedEmails(@Param("emails") Collection<String> emails);
    Optional<AppUser> findByUsername(String username);
    boolean existsByUsername(String username);
}
