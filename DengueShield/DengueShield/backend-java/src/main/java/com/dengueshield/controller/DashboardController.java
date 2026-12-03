package com.dengueshield.controller;

import com.dengueshield.service.IDashboardService;
import io.jsonwebtoken.Claims;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    @Autowired
    private IDashboardService dashboardService;

    private Long getLongClaim(Claims claims, String key) {
        if (claims == null) return null;
        Object val = claims.get(key);
        if (val == null) return null;
        if (val instanceof Number) return ((Number) val).longValue();
        try {
            return Long.parseLong(val.toString().trim());
        } catch (Exception e) {
            return null;
        }
    }

    @GetMapping("/citizen")
    public ResponseEntity<Map<String, Object>> getCitizenDashboard(@AuthenticationPrincipal Claims claims) {
        Long citizenId = getLongClaim(claims, "id");
        Map<String, Object> result = dashboardService.getCitizenStats(citizenId);
        return ResponseEntity.ok(result);
    }

    @GetMapping("/officer")
    public ResponseEntity<Map<String, Object>> getOfficerDashboard(@AuthenticationPrincipal Claims claims) {
        Long officerId = getLongClaim(claims, "id");
        Long districtId = getLongClaim(claims, "district_id");
        Map<String, Object> result = dashboardService.getOfficerStats(officerId, districtId);
        return ResponseEntity.ok(result);
    }

    @GetMapping("/employee")
    public ResponseEntity<Map<String, Object>> getEmployeeDashboard(@AuthenticationPrincipal Claims claims) {
        Long employeeId = getLongClaim(claims, "id");
        Map<String, Object> result = dashboardService.getEmployeeStats(employeeId);
        return ResponseEntity.ok(result);
    }

    @GetMapping("/manager")
    public ResponseEntity<Map<String, Object>> getManagerDashboard() {
        Map<String, Object> result = dashboardService.getManagerStats();
        return ResponseEntity.ok(result);
    }

    @GetMapping("/admin")
    public ResponseEntity<Map<String, Object>> getAdminDashboard() {
        Map<String, Object> result = dashboardService.getManagerStats(); // Admin shares Manager high level view
        return ResponseEntity.ok(result);
    }
}
