package com.example.banking.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import com.example.banking.entity.User;
import com.example.banking.service.UserService;

@RestController
@RequestMapping("/api/user")
@CrossOrigin(origins = "*")
public class UserController {

    @Autowired
    private UserService userService;

    // GET USER BY ID (Check Balance)
    @GetMapping("/{id}")
    public User getUser(@PathVariable Long id) {
        User user = userService.getUserById(id);
        user.setPassword(null); // Hide password
        return user;
    }

    // DEPOSIT MONEY
    @PutMapping("/deposit/{id}")
    public User deposit(@PathVariable Long id, @RequestParam double amount) {
        User user = userService.deposit(id, amount);
        user.setPassword(null); // Hide password
        return user;
    }

    // WITHDRAW MONEY
    @PutMapping("/withdraw/{id}")
    public User withdraw(@PathVariable Long id, @RequestParam double amount) {
        User user = userService.withdraw(id, amount);
        user.setPassword(null); // Hide password
        return user;
    }

    // TRANSFER MONEY
    @PostMapping("/transfer")
    public String transfer(@RequestParam Long from, 
                           @RequestParam Long to, 
                           @RequestParam double amount) {
        userService.transfer(from, to, amount);
        return "Transfer successful! Amount: " + amount;
    }
}