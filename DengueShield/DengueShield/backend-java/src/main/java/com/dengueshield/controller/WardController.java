package com.dengueshield.controller;

import com.dengueshield.model.District;
import com.dengueshield.model.Ward;
import com.dengueshield.repository.jpa.DistrictRepository;
import com.dengueshield.repository.jpa.WardRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/wards")
@SuppressWarnings("null")
public class WardController {

    @Autowired
    private WardRepository wardRepository;

    @Autowired
    private DistrictRepository districtRepository;

    @GetMapping
    public ResponseEntity<Map<String, Object>> getAllWards() {
        List<Ward> list = wardRepository.findAll();
        return ResponseEntity.ok(Map.of("success", true, "count", list.size(), "wards", list));
    }

    @GetMapping("/districts")
    public ResponseEntity<Map<String, Object>> getAllDistricts() {
        List<District> list = districtRepository.findAll();
        return ResponseEntity.ok(Map.of("success", true, "count", list.size(), "districts", list));
    }

    private Long parseLong(Object obj) {
        if (obj == null) return null;
        if (obj instanceof Number) return ((Number) obj).longValue();
        try {
            return Long.parseLong(obj.toString().trim());
        } catch (Exception e) {
            return null;
        }
    }

    @PostMapping
    public ResponseEntity<Map<String, Object>> createWard(@RequestBody Map<String, Object> payload) {
        Long districtId = parseLong(payload.get("district_id"));
        if (districtId == null) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", "district_id is required"));
        }
        Ward ward = Ward.builder()
                .name((String) payload.get("name"))
                .districtId(districtId)
                .build();
        Ward saved = wardRepository.save(ward);
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("success", true, "message", "Ward created successfully", "id", saved.getId()));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Map<String, Object>> updateWard(@PathVariable Long id, @RequestBody Map<String, Object> payload) {
        Optional<Ward> wardOpt = wardRepository.findById(id);
        if (wardOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("success", false, "message", "Ward not found"));
        }

        Ward ward = wardOpt.get();
        if (payload.containsKey("name")) ward.setName((String) payload.get("name"));
        if (payload.containsKey("district_id")) {
            Long districtId = parseLong(payload.get("district_id"));
            if (districtId != null) ward.setDistrictId(districtId);
        }
        
        wardRepository.save(ward);
        return ResponseEntity.ok(Map.of("success", true, "message", "Ward updated successfully"));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> deleteWard(@PathVariable Long id) {
        if (!wardRepository.existsById(id)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("success", false, "message", "Ward not found"));
        }
        wardRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("success", true, "message", "Ward deleted successfully"));
    }
}
