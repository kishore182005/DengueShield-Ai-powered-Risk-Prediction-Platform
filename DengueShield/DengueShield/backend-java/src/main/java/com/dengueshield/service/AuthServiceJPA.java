package com.dengueshield.service;

import com.dengueshield.config.JwtUtils;
import com.dengueshield.model.User;
import com.dengueshield.repository.jpa.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

@Service
@Profile("oracle")
@SuppressWarnings("null")
public class AuthServiceJPA implements IAuthService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtUtils jwtUtils;

    private final Map<String, String> resetTokens = new HashMap<>();

    @org.springframework.context.event.EventListener(org.springframework.boot.context.event.ApplicationReadyEvent.class)
    public void initDemoUsers() {
        seedUser("Admin User", "admin@dengueshield.com", "9000000001", "password123", "admin", 1L, "HQ Office");
        seedUser("Officer Ravi", "officer1@dengueshield.com", "9000000002", "password123", "officer", 1L, "Ward 1 Office");
        seedUser("Officer Ariyalur", "officer.ariyalur@dengueshield.com", "9000000003", "password123", "officer", 2L, "Ward 2 Office");
        seedUser("Citizen Arun", "citizen1@dengueshield.com", "9000000004", "password123", "citizen", 1L, "12 Main St");
        seedUser("Manager User", "manager@dengueshield.com", "9000000006", "password123", "manager", 1L, "City Center");
        seedUser("Employee Chennai", "employee.chennai.01@dengueshield.com", "9000000007", "password123", "employee", 1L, "Field Station 1");
    }

    private void seedUser(String name, String email, String phone, String password, String role, Long wardId, String address) {
        Optional<User> existingOpt = userRepository.findByEmail(email);
        if (existingOpt.isEmpty()) {
            User user = User.builder()
                    .name(name)
                    .email(email)
                    .phone(phone)
                    .password(passwordEncoder.encode(password))
                    .role(role)
                    .wardId(wardId)
                    .address(address)
                    .isActive(1)
                    .points(0)
                    .build();
            userRepository.save(user);
        } else {
            User existing = existingOpt.get();
            existing.setPassword(passwordEncoder.encode(password));
            existing.setIsActive(1);
            userRepository.save(existing);
        }
    }

    @Override
    public Map<String, Object> register(String name, String email, String password, String phone, String address, Long wardId) {
        Map<String, Object> response = new HashMap<>();
        
        if (userRepository.findByEmail(email).isPresent()) {
            response.put("success", false);
            response.put("message", "Email already exists");
            return response;
        }

        User user = User.builder()
                .name(name)
                .email(email)
                .phone(phone)
                .password(passwordEncoder.encode(password))
                .role("citizen")
                .wardId(wardId)
                .address(address)
                .isActive(1)
                .points(0)
                .build();

        User savedUser = userRepository.save(user);
        String token = jwtUtils.generateToken(
                savedUser.getId(), 
                savedUser.getEmail(), 
                savedUser.getRole(), 
                savedUser.getWardId(), 
                savedUser.getDistrictId()
        );
        
        response.put("success", true);
        response.put("message", "Registration successful");
        response.put("token", token);
        response.put("user", savedUser);
        return response;
    }

    @Override
    public Map<String, Object> login(String email, String password) {
        Map<String, Object> response = new HashMap<>();
        Optional<User> userOpt = userRepository.findByEmail(email);

        if (userOpt.isEmpty() || !passwordEncoder.matches(password, userOpt.get().getPassword())) {
            response.put("success", false);
            response.put("message", "Invalid email or password");
            return response;
        }

        User user = userOpt.get();
        if (user.getIsActive() != 1) {
            response.put("success", false);
            response.put("message", "Your account has been deactivated. Please contact support.");
            return response;
        }

        String token = jwtUtils.generateToken(
                user.getId(), 
                user.getEmail(), 
                user.getRole(), 
                user.getWardId(), 
                user.getDistrictId()
        );
        
        response.put("success", true);
        response.put("message", "Login successful");
        response.put("token", token);
        response.put("user", user);
        return response;
    }

    @Override
    public Map<String, Object> getDemoAccounts() {
        Map<String, Object> response = new HashMap<>();
        
        List<User> officers = userRepository.findByRole("officer");
        List<User> employees = userRepository.findByRole("employee");
        List<User> managers = userRepository.findByRole("manager");
        
        response.put("success", true);
        
        if (!officers.isEmpty()) {
            response.put("officer", Map.of("email", officers.get(0).getEmail(), "password", "password123"));
        }
        if (!employees.isEmpty()) {
            response.put("employee", Map.of("email", employees.get(0).getEmail(), "password", "password123"));
        }
        if (!managers.isEmpty()) {
            response.put("manager", Map.of("email", managers.get(0).getEmail(), "password", "password123"));
        }
        
        if (officers.isEmpty() && employees.isEmpty() && managers.isEmpty()) {
            response.put("manager", Map.of("email", "manager@dengueshield.com", "password", "password123"));
            response.put("officer", Map.of("email", "officer.ariyalur@dengueshield.com", "password", "password123"));
            response.put("employee", Map.of("email", "employee.chennai.01@dengueshield.com", "password", "password123"));
        }

        return response;
    }

    @Override
    public Map<String, Object> forgotPassword(String email) {
        Map<String, Object> response = new HashMap<>();
        Optional<User> userOpt = userRepository.findByEmail(email);

        if (userOpt.isEmpty()) {
            response.put("success", false);
            response.put("message", "User not found with this email");
            return response;
        }

        String token = UUID.randomUUID().toString();
        resetTokens.put(token, email);

        response.put("success", true);
        response.put("message", "Password reset link generated successfully");
        response.put("token", token);
        return response;
    }

    @Override
    public Map<String, Object> resetPassword(String token, String newPassword) {
        Map<String, Object> response = new HashMap<>();
        String email = resetTokens.get(token);

        if (email == null) {
            response.put("success", false);
            response.put("message", "Invalid or expired reset token");
            return response;
        }

        Optional<User> userOpt = userRepository.findByEmail(email);
        if (userOpt.isPresent()) {
            User user = userOpt.get();
            user.setPassword(passwordEncoder.encode(newPassword));
            userRepository.save(user);
            resetTokens.remove(token);
            response.put("success", true);
            response.put("message", "Password reset successful");
        } else {
            response.put("success", false);
            response.put("message", "User not found");
        }
        return response;
    }
}
