package com.dengueshield.service;

import com.dengueshield.model.Hotspot;
import com.dengueshield.repository.jpa.HotspotRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
@Profile("oracle")
@SuppressWarnings("null")
public class HotspotServiceJPA implements IHotspotService {

    @Autowired
    private HotspotRepository hotspotRepository;

    @Override
    public Map<String, Object> getAllHotspots() {
        List<Hotspot> list = hotspotRepository.findAll();
        return Map.of("success", true, "count", list.size(), "hotspots", list);
    }

    private Double parseDouble(Object obj, Double defaultValue) {
        if (obj == null) return defaultValue;
        if (obj instanceof Number) return ((Number) obj).doubleValue();
        try {
            return Double.parseDouble(obj.toString().trim());
        } catch (Exception e) {
            return defaultValue;
        }
    }

    private Integer parseInt(Object obj, Integer defaultValue) {
        if (obj == null) return defaultValue;
        if (obj instanceof Number) return ((Number) obj).intValue();
        try {
            return Integer.parseInt(obj.toString().trim());
        } catch (Exception e) {
            return defaultValue;
        }
    }

    @Override
    public Map<String, Object> createHotspot(Map<String, Object> payload) {
        Hotspot hotspot = Hotspot.builder()
                .name((String) payload.get("name"))
                .latitude(parseDouble(payload.get("latitude"), 0.0))
                .longitude(parseDouble(payload.get("longitude"), 0.0))
                .riskLevel((String) payload.getOrDefault("risk_level", "Medium"))
                .casesCount(parseInt(payload.get("cases_count"), 0))
                .radius(parseDouble(payload.get("radius"), 500.0))
                .createdAt(LocalDateTime.now())
                .build();
        Hotspot saved = hotspotRepository.save(hotspot);
        return Map.of("success", true, "message", "Hotspot created successfully", "id", saved.getId());
    }

    @Override
    public Map<String, Object> updateHotspot(String id, Map<String, Object> payload) {
        Optional<Hotspot> hOpt = hotspotRepository.findById(Long.valueOf(id));
        if (hOpt.isEmpty()) {
            return Map.of("success", false, "message", "Hotspot not found");
        }

        Hotspot hotspot = hOpt.get();
        if (payload.containsKey("name"))
            hotspot.setName((String) payload.get("name"));
        if (payload.containsKey("latitude"))
            hotspot.setLatitude(parseDouble(payload.get("latitude"), hotspot.getLatitude()));
        if (payload.containsKey("longitude"))
            hotspot.setLongitude(parseDouble(payload.get("longitude"), hotspot.getLongitude()));
        if (payload.containsKey("risk_level"))
            hotspot.setRiskLevel((String) payload.get("risk_level"));
        if (payload.containsKey("cases_count"))
            hotspot.setCasesCount(parseInt(payload.get("cases_count"), hotspot.getCasesCount()));
        if (payload.containsKey("radius"))
            hotspot.setRadius(parseDouble(payload.get("radius"), hotspot.getRadius()));

        hotspotRepository.save(hotspot);
        return Map.of("success", true, "message", "Hotspot updated successfully");
    }

    @Override
    public Map<String, Object> deleteHotspot(String id) {
        Long numericId = Long.valueOf(id);
        if (!hotspotRepository.existsById(numericId)) {
            return Map.of("success", false, "message", "Hotspot not found");
        }
        hotspotRepository.deleteById(numericId);
        return Map.of("success", true, "message", "Hotspot deleted successfully");
    }
}
