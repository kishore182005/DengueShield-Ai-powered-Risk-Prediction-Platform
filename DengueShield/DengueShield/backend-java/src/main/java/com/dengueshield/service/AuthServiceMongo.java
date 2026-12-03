package com.dengueshield.service;

import com.dengueshield.config.JwtUtils;
import com.dengueshield.model.mongo.UserDoc;
import com.dengueshield.repository.mongo.UserDocRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

@Service
@Profile("mongodb")
@SuppressWarnings("null")
public class AuthServiceMongo implements IAuthService {

    @Autowired
    private UserDocRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtUtils jwtUtils;

    private final Map<String, String> resetTokens = new HashMap<>();

    @Override
    public Map<String, Object> register(String name, String email, String password, String phone, String address, Long wardId) {
        Map<String, Object> response = new HashMap<>();
        
        if (userRepository.findByEmail(email).isPresent()) {
            response.put("success", false);
            response.put("message", "Email already exists");
            return response;
        }

        UserDoc user = UserDoc.builder()
                .name(name)
                .email(email)
                .phone(phone)
                .password(passwordEncoder.encode(password))
                .role("citizen")
                .wardId(wardId != null ? wardId.toString() : null)
                .address(address)
                .isActive(1)
                .points(0)
                .createdAt(LocalDateTime.now())
                .build();

        UserDoc savedUser = userRepository.save(user);
        String token = jwtUtils.generateToken(savedUser.getId(), savedUser.getEmail(), savedUser.getRole(), savedUser.getWardId(), savedUser.getDistrictId());
        
        response.put("success", true);
        response.put("message", "Registration successful");
        response.put("token", token);
        response.put("user", savedUser);
        return response;
    }

    @Override
    public Map<String, Object> login(String email, String password) {
        Map<String, Object> response = new HashMap<>();
        Optional<UserDoc> userOpt = userRepository.findByEmail(email);

        if (userOpt.isEmpty() || !passwordEncoder.matches(password, userOpt.get().getPassword())) {
            response.put("success", false);
            response.put("message", "Invalid email or password");
            return response;
        }

        UserDoc user = userOpt.get();
        if (user.getIsActive() != 1) {
            response.put("success", false);
            response.put("message", "Your account has been deactivated. Please contact support.");
            return response;
        }

        String token = jwtUtils.generateToken(user.getId(), user.getEmail(), user.getRole(), user.getWardId(), user.getDistrictId());
        
        response.put("success", true);
        response.put("message", "Login successful");
        response.put("token", token);
        response.put("user", user);
        return response;
    }

    @Override
    public Map<String, Object> getDemoAccounts() {
        Map<String, Object> response = new HashMap<>();
        
        List<UserDoc> officers = userRepository.findByRole("officer");
        List<UserDoc> employees = userRepository.findByRole("employee");
        List<UserDoc> managers = userRepository.findByRole("manager");
        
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
        Optional<UserDoc> userOpt = userRepository.findByEmail(email);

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

        Optional<UserDoc> userOpt = userRepository.findByEmail(email);
        if (userOpt.isPresent()) {
            UserDoc user = userOpt.get();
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
