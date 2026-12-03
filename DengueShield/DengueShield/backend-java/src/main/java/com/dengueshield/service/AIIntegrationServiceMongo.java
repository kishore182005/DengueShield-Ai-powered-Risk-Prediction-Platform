package com.dengueshield.service;

import com.dengueshield.model.mongo.AIPrediction;
import com.dengueshield.repository.mongo.AIPredictionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Profile;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.core.io.ByteArrayResource;
import java.time.LocalDateTime;
import java.util.Map;

@Service
@Profile("mongodb")
@SuppressWarnings({"unchecked", "rawtypes", "null"})
public class AIIntegrationServiceMongo implements IAIIntegrationService {

    @Autowired
    private AIPredictionRepository aiPredictionRepository;

    private final RestTemplate restTemplate = new RestTemplate();
    private final String AI_SERVICE_URL = "http://localhost:5001/api/ai";

    @Override
    public Map<String, Object> predictRisk(String userId, Map<String, Object> requestBody) {
        String url = AI_SERVICE_URL + "/predict-risk";
        
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);

        try {
            ResponseEntity<Map> response = restTemplate.postForEntity(url, entity, Map.class);
            Map<String, Object> body = response.getBody();

            if (body != null && Boolean.TRUE.equals(body.get("success"))) {
                String risk = (String) body.get("risk");
                Object probObj = body.get("probability");
                Double prob = probObj instanceof Number ? ((Number) probObj).doubleValue() : 0.0;

                AIPrediction prediction = AIPrediction.builder()
                        .userId(userId != null ? Long.valueOf(userId) : null)
                        .riskLevel(risk)
                        .probability(prob)
                        .predictionData(requestBody.toString())
                        .createdAt(LocalDateTime.now())
                        .build();

                aiPredictionRepository.save(prediction);
            }

            return body != null ? body : Map.of("success", false, "message", "Empty response from AI Service");
        } catch (Exception e) {
            return Map.of("success", false, "message", "Failed to communicate with AI Service: " + e.getMessage());
        }
    }

    @Override
    public Map<String, Object> predictRisk(Long userId, Map<String, Object> requestBody) {
        return predictRisk(userId != null ? userId.toString() : null, requestBody);
    }

    @Override
    public Map<String, Object> detectImage(MultipartFile imageFile) {
        String url = AI_SERVICE_URL + "/detect-image";

        try {
            MultiValueMap<String, Object> body = new LinkedMultiValueMap<>();
            ByteArrayResource fileResource = new ByteArrayResource(imageFile.getBytes()) {
                @Override
                public String getFilename() {
                    return imageFile.getOriginalFilename();
                }
            };
            body.add("image", fileResource);

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.MULTIPART_FORM_DATA);
            HttpEntity<MultiValueMap<String, Object>> requestEntity = new HttpEntity<>(body, headers);

            ResponseEntity<Map> response = restTemplate.postForEntity(url, requestEntity, Map.class);
            Map<String, Object> resBody = response.getBody();
            return resBody != null ? resBody : Map.of("success", false, "message", "Empty response from AI Service");
        } catch (Exception e) {
            return Map.of("success", false, "message", "Failed to process image via AI Service: " + e.getMessage());
        }
    }

    @Override
    public Map<String, Object> chatbot(Map<String, Object> requestBody) {
        String url = AI_SERVICE_URL + "/chatbot";

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);

        try {
            ResponseEntity<Map> response = restTemplate.postForEntity(url, entity, Map.class);
            Map<String, Object> resBody = response.getBody();
            return resBody != null ? resBody : Map.of("success", false, "message", "Empty response");
        } catch (Exception e) {
            return Map.of("success", false, "message", "Chatbot service unavailable: " + e.getMessage());
        }
    }

    @Override
    public Map<String, Object> hotspotPrediction(Map<String, Object> requestBody) {
        String url = AI_SERVICE_URL + "/predict-hotspot";

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);

        try {
            ResponseEntity<Map> response = restTemplate.postForEntity(url, entity, Map.class);
            Map<String, Object> resBody = response.getBody();
            return resBody != null ? resBody : Map.of("success", false, "message", "Empty response");
        } catch (Exception e) {
            return Map.of("success", false, "message", "Hotspot Prediction failed: " + e.getMessage());
        }
    }

    @Override
    public Map<String, Object> generateReportSummary(Map<String, Object> requestBody) {
        String url = AI_SERVICE_URL + "/generate-summary";

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);

        try {
            ResponseEntity<Map> response = restTemplate.postForEntity(url, entity, Map.class);
            Map<String, Object> resBody = response.getBody();
            return resBody != null ? resBody : Map.of("success", false, "message", "Empty response");
        } catch (Exception e) {
            return Map.of("success", false, "message", "Report summary generation failed: " + e.getMessage());
        }
    }

    @Override
    public Map<String, Object> optimizeRoute(Map<String, Object> requestBody) {
        String url = AI_SERVICE_URL + "/optimize-route";

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);

        try {
            ResponseEntity<Map> response = restTemplate.postForEntity(url, entity, Map.class);
            Map<String, Object> resBody = response.getBody();
            return resBody != null ? resBody : Map.of("success", false, "message", "Empty response");
        } catch (Exception e) {
            return Map.of("success", false, "message", "Route optimization failed: " + e.getMessage());
        }
    }
}
