package com.example.banking.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import com.example.banking.entity.User;
import com.example.banking.service.UserService;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {

    @Autowired
    private UserService userService;

    // REGISTER API
    @PostMapping("/register")
    public User register(@RequestBody User user) {
        User savedUser = userService.saveUser(user);
        savedUser.setPassword(null); // Hide password in response
        return savedUser;
    }

    // LOGIN API
    @PostMapping("/login")
    public User login(@RequestBody User loginRequest) {
        User user = userService.login(loginRequest.getEmail(), loginRequest.getPassword());
        user.setPassword(null); // Hide password in response
        return user;
    }

    // TEST ENDPOINT (to check if controller is working)
    @GetMapping("/test")
    public String test() {
        return "Auth Controller is working!";
    }
}