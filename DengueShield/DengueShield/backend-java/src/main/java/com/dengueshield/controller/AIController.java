package com.dengueshield.controller;

import com.dengueshield.service.IAIIntegrationService;
import io.jsonwebtoken.Claims;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.util.Map;

@RestController
@RequestMapping("/api/ai")
public class AIController {

    @Autowired
    private IAIIntegrationService aiIntegrationService;

    @PostMapping("/predict-risk")
    public ResponseEntity<Map<String, Object>> predictRisk(
            @AuthenticationPrincipal Claims claims,
            @RequestBody Map<String, Object> payload) {
        
        Long userId = null;
        if (claims != null && claims.get("id") != null) {
            Object idObj = claims.get("id");
            userId = idObj instanceof Number ? ((Number) idObj).longValue() : Long.parseLong(idObj.toString().trim());
        }
        Map<String, Object> result = aiIntegrationService.predictRisk(userId, payload);
        return ResponseEntity.ok(result);
    }

    @PostMapping("/detect-image")
    public ResponseEntity<Map<String, Object>> detectImage(@RequestParam("image") MultipartFile imageFile) {
        Map<String, Object> result = aiIntegrationService.detectImage(imageFile);
        return ResponseEntity.ok(result);
    }

    @PostMapping("/chatbot")
    public ResponseEntity<Map<String, Object>> chatbot(@RequestBody Map<String, Object> payload) {
        Map<String, Object> result = aiIntegrationService.chatbot(payload);
        return ResponseEntity.ok(result);
    }

    @PostMapping("/predict-hotspots")
    public ResponseEntity<Map<String, Object>> hotspotPrediction(@RequestBody Map<String, Object> payload) {
        Map<String, Object> result = aiIntegrationService.hotspotPrediction(payload);
        return ResponseEntity.ok(result);
    }

    @PostMapping("/report-summary")
    public ResponseEntity<Map<String, Object>> generateReportSummary(@RequestBody Map<String, Object> payload) {
        Map<String, Object> result = aiIntegrationService.generateReportSummary(payload);
        return ResponseEntity.ok(result);
    }

    @PostMapping("/optimize-route")
    public ResponseEntity<Map<String, Object>> optimizeRoute(@RequestBody Map<String, Object> payload) {
        Map<String, Object> result = aiIntegrationService.optimizeRoute(payload);
        return ResponseEntity.ok(result);
    }
}
