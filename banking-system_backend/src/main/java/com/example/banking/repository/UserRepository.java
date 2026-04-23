package com.example.banking.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.example.banking.entity.User;

public interface UserRepository extends JpaRepository<User, Long> {
    
    // Find user by email (for login)
    User findByEmail(String email);
}