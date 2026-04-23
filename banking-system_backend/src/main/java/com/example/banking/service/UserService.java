package com.example.banking.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import com.example.banking.entity.User;
import com.example.banking.repository.UserRepository;

@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;

    // ================= REGISTER =================
    public User saveUser(User user) {
        return userRepository.save(user);
    }

    // ================= LOGIN =================
    public User login(String email, String password) {
        User user = userRepository.findByEmail(email);

        if (user == null) {
            throw new RuntimeException("User not found with email: " + email);
        }

        if (!user.getPassword().equals(password)) {
            throw new RuntimeException("Invalid password");
        }

        return user;
    }

    // ================= GET USER BY ID =================
    public User getUserById(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + id));
    }

    // ================= DEPOSIT MONEY =================
    public User deposit(Long id, double amount) {
        if (amount <= 0) {
            throw new RuntimeException("Amount must be greater than 0");
        }

        User user = getUserById(id);
        user.setBalance(user.getBalance() + amount);
        return userRepository.save(user);
    }

    // ================= WITHDRAW MONEY =================
    public User withdraw(Long id, double amount) {
        if (amount <= 0) {
            throw new RuntimeException("Amount must be greater than 0");
        }

        User user = getUserById(id);

        if (user.getBalance() < amount) {
            throw new RuntimeException("Insufficient balance. Available: " + user.getBalance());
        }

        user.setBalance(user.getBalance() - amount);
        return userRepository.save(user);
    }

    // ================= TRANSFER MONEY =================
    public void transfer(Long fromId, Long toId, double amount) {
        if (amount <= 0) {
            throw new RuntimeException("Amount must be greater than 0");
        }

        User fromUser = getUserById(fromId);
        User toUser = getUserById(toId);

        if (fromUser.getBalance() < amount) {
            throw new RuntimeException("Insufficient balance. Available: " + fromUser.getBalance());
        }

        fromUser.setBalance(fromUser.getBalance() - amount);
        toUser.setBalance(toUser.getBalance() + amount);

        userRepository.save(fromUser);
        userRepository.save(toUser);
    }
}