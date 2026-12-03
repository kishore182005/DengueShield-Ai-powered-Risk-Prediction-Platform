package com.dengueshield.service;

import com.dengueshield.repository.jpa.ComplaintRepository;
import com.dengueshield.repository.jpa.HotspotRepository;
import com.dengueshield.repository.jpa.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Service;
import java.util.*;

@Service
@Profile("oracle")
public class AnalyticsServiceJPA implements IAnalyticsService {

    @Autowired
    private ComplaintRepository complaintRepository;

    @Autowired
    private HotspotRepository hotspotRepository;

    @Autowired
    private UserRepository userRepository;

    @Override
    public Map<String, Object> getDashboardStats() {
        Map<String, Object> stats = new HashMap<>();

        long totalCases = complaintRepository.count();
        long activeHotspots = hotspotRepository.count();
        long completedInspections = complaintRepository.countByStatus("resolved");
        long activeStaff = userRepository.findByRole("officer").size() + userRepository.findByRole("employee").size();

        stats.put("totalCases", totalCases);
        stats.put("activeHotspots", activeHotspots);
        stats.put("completedInspections", completedInspections);
        stats.put("activeStaff", activeStaff);

        return Map.of("success", true, "stats", stats);
    }

    @Override
    public Map<String, Object> getRiskDistribution() {
        // Return dummy risk values grouped by Tamil Nadu districts to populate frontend
        // maps/charts
        Map<String, Object> risk = new HashMap<>();
        risk.put("Chennai", "High");
        risk.put("Coimbatore", "Medium");
        risk.put("Madurai", "Medium");
        risk.put("Ariyalur", "Low");
        risk.put("Salem", "Low");
        risk.put("Trichy", "Medium");

        return Map.of("success", true, "riskDistribution", risk);
    }

    @Override
    public Map<String, Object> getMonthlyCases() {
        // Return monthly trends for charting (e.g. last 6 months)
        List<Map<String, Object>> monthly = new ArrayList<>();
        monthly.add(Map.of("month", "Jan", "cases", 12));
        monthly.add(Map.of("month", "Feb", "cases", 19));
        monthly.add(Map.of("month", "Mar", "cases", 3));
        monthly.add(Map.of("month", "Apr", "cases", 5));
        monthly.add(Map.of("month", "May", "cases", 2));
        monthly.add(Map.of("month", "Jun", "cases", 3));

        return Map.of("success", true, "monthlyCases", monthly);
    }
}
