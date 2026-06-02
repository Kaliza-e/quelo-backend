package com.example.movia_backend.repository;

import com.example.movia_backend.models.Role;
import com.example.movia_backend.models.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User,Long> {
    Optional<User> findByEmail(String email);
    Optional<User> findByUsername(String username);
    List<User> findByRole(Role role);


    @Query("SELECT u FROM User u WHERE u.firstName=:name")
    List<User> findByFirstName(@Param("name") String name);

    @Query(
            value = "SELECT * FROM users WHERE role='DRIVER'",
            nativeQuery = true
    )
    List<User> getAllDrivers();


}
