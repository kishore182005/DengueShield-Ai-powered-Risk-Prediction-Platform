package com.dengueshield.config;

import com.dengueshield.model.*;
import com.dengueshield.repository.jpa.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.annotation.Profile;
import org.springframework.context.event.EventListener;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Component
@Profile("oracle")
@SuppressWarnings("null")
public class DataSeederJPA {

    @Autowired
    private DistrictRepository districtRepository;

    @Autowired
    private WardRepository wardRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private HotspotRepository hotspotRepository;

    @Autowired
    private ComplaintRepository complaintRepository;

    @Autowired
    private InspectionRepository inspectionRepository;

    @Autowired
    private NotificationRepository notificationRepository;

    @EventListener(ApplicationReadyEvent.class)
    @Order(2)
    public void seedData() {
        // 1. Seed District
        District district;
        if (districtRepository.count() == 0) {
            district = districtRepository.save(District.builder()
                    .name("Coimbatore")
                    .state("Tamil Nadu")
                    .createdAt(LocalDateTime.now())
                    .build());
            System.out.println("Seeded district: " + district.getName());
        } else {
            district = districtRepository.findAll().get(0);
        }

        Long districtId = district.getId();

        // 2. Seed Wards
        if (wardRepository.count() == 0) {
            wardRepository.save(Ward.builder().name("Ward 1 - Riverside").districtId(districtId).createdAt(LocalDateTime.now()).build());
            wardRepository.save(Ward.builder().name("Ward 2 - Market Area").districtId(districtId).createdAt(LocalDateTime.now()).build());
            wardRepository.save(Ward.builder().name("Ward 3 - North Colony").districtId(districtId).createdAt(LocalDateTime.now()).build());
            wardRepository.save(Ward.builder().name("Ward 4 - South Block").districtId(districtId).createdAt(LocalDateTime.now()).build());
            wardRepository.save(Ward.builder().name("Ward 5 - Industrial Zone").districtId(districtId).createdAt(LocalDateTime.now()).build());
            System.out.println("Seeded 5 wards");
        }

        List<Ward> wards = wardRepository.findAll();
        Long ward1Id = wards.size() > 0 ? wards.get(0).getId() : 1L;
        Long ward2Id = wards.size() > 1 ? wards.get(1).getId() : 2L;

        // 3. Update demo users with correct ward and district IDs
        Optional<User> adminOpt = userRepository.findByEmail("admin@dengueshield.com");
        adminOpt.ifPresent(u -> {
            u.setDistrictId(districtId);
            u.setWardId(ward1Id);
            userRepository.save(u);
        });

        Optional<User> officer1Opt = userRepository.findByEmail("officer1@dengueshield.com");
        officer1Opt.ifPresent(u -> {
            u.setDistrictId(districtId);
            u.setWardId(ward1Id);
            userRepository.save(u);
        });

        Optional<User> citizenOpt = userRepository.findByEmail("citizen1@dengueshield.com");
        citizenOpt.ifPresent(u -> {
            u.setDistrictId(districtId);
            u.setWardId(ward1Id);
            userRepository.save(u);
        });

        Long citizenId = citizenOpt.map(User::getId).orElse(1L);
        Long officerId = officer1Opt.map(User::getId).orElse(2L);

        // 4. Seed Hotspots
        if (hotspotRepository.count() == 0) {
            hotspotRepository.save(Hotspot.builder()
                    .name("Riverside Hotspot")
                    .latitude(11.1930)
                    .longitude(77.2680)
                    .riskLevel("High")
                    .casesCount(12)
                    .radius(500.0)
                    .createdAt(LocalDateTime.now())
                    .build());

            hotspotRepository.save(Hotspot.builder()
                    .name("Market Area Hotspot")
                    .latitude(11.1955)
                    .longitude(77.2710)
                    .riskLevel("Medium")
                    .casesCount(7)
                    .radius(500.0)
                    .createdAt(LocalDateTime.now())
                    .build());

            hotspotRepository.save(Hotspot.builder()
                    .name("North Colony Cluster")
                    .latitude(11.2000)
                    .longitude(77.2650)
                    .riskLevel("Low")
                    .casesCount(2)
                    .radius(400.0)
                    .createdAt(LocalDateTime.now())
                    .build());

            hotspotRepository.save(Hotspot.builder()
                    .name("South Block Hotspot")
                    .latitude(11.1880)
                    .longitude(77.2730)
                    .riskLevel("Medium")
                    .casesCount(5)
                    .radius(600.0)
                    .createdAt(LocalDateTime.now())
                    .build());

            hotspotRepository.save(Hotspot.builder()
                    .name("Industrial Zone Sector")
                    .latitude(11.1990)
                    .longitude(77.2800)
                    .riskLevel("Low")
                    .casesCount(1)
                    .radius(450.0)
                    .createdAt(LocalDateTime.now())
                    .build());

            System.out.println("Seeded 5 hotspots");
        }

        // 5. Seed Complaints
        if (complaintRepository.count() == 0) {
            complaintRepository.save(Complaint.builder()
                    .citizenId(citizenId)
                    .type("stagnant_water")
                    .title("Water Stagnation")
                    .description("Stagnant water near construction site creating mosquito breeding conditions")
                    .latitude(11.1932)
                    .longitude(77.2682)
                    .address("12 Main St, Riverside")
                    .status("pending")
                    .priority("High")
                    .wardId(ward1Id)
                    .districtId(districtId)
                    .createdAt(LocalDateTime.now().minusDays(2))
                    .build());

            Complaint c2 = complaintRepository.save(Complaint.builder()
                    .citizenId(citizenId)
                    .type("mosquito_breeding")
                    .title("Mosquito Breeding in Tyre Dump")
                    .description("Large pile of abandoned tyres collecting rainwater with visible mosquito larvae")
                    .latitude(11.1940)
                    .longitude(77.2690)
                    .address("20 Main St, Riverside")
                    .status("assigned")
                    .priority("High")
                    .wardId(ward1Id)
                    .districtId(districtId)
                    .officerId(officerId)
                    .createdAt(LocalDateTime.now().minusDays(3))
                    .build());

            complaintRepository.save(Complaint.builder()
                    .citizenId(citizenId)
                    .type("fever_cluster")
                    .title("Fever Cases Cluster")
                    .description("3 fever cases reported in same street within 48 hours")
                    .latitude(11.1958)
                    .longitude(77.2715)
                    .address("45 Market Rd")
                    .status("in_progress")
                    .priority("High")
                    .wardId(ward2Id)
                    .districtId(districtId)
                    .officerId(officerId)
                    .createdAt(LocalDateTime.now().minusDays(4))
                    .build());

            Complaint c4 = complaintRepository.save(Complaint.builder()
                    .citizenId(citizenId)
                    .type("stagnant_water")
                    .title("Blocked Drain")
                    .description("Blocked stormwater drain causing foul water stagnation")
                    .latitude(11.1960)
                    .longitude(77.2718)
                    .address("50 Market Rd")
                    .status("resolved")
                    .priority("Medium")
                    .wardId(ward2Id)
                    .districtId(districtId)
                    .officerId(officerId)
                    .resolutionDetails("Drain cleared and larvicide sprayed successfully")
                    .createdAt(LocalDateTime.now().minusDays(5))
                    .updatedAt(LocalDateTime.now().minusDays(1))
                    .build());

            complaintRepository.save(Complaint.builder()
                    .citizenId(citizenId)
                    .type("mosquito_breeding")
                    .title("Open Overhead Water Tank")
                    .description("Overhead water tank left uncovered on commercial building terrace")
                    .latitude(11.1935)
                    .longitude(77.2685)
                    .address("15 Main St, Riverside")
                    .status("pending")
                    .priority("Medium")
                    .wardId(ward1Id)
                    .districtId(districtId)
                    .createdAt(LocalDateTime.now().minusDays(1))
                    .build());

            System.out.println("Seeded 5 complaints");

            // 6. Seed Inspections
            if (inspectionRepository.count() == 0) {
                inspectionRepository.save(Inspection.builder()
                        .complaintId(c2.getId())
                        .employeeId(officerId)
                        .inspectionDate(LocalDateTime.now().minusDays(1))
                        .findings("Confirmed Aedes mosquito larvae in water collected inside old tyres")
                        .mosquitoBreedingFound(1)
                        .actionTaken("Treated with Bacillus thuringiensis israelensis (BTI) and issued clearance notice")
                        .status("completed")
                        .createdAt(LocalDateTime.now().minusDays(1))
                        .build());

                inspectionRepository.save(Inspection.builder()
                        .complaintId(c4.getId())
                        .employeeId(officerId)
                        .inspectionDate(LocalDateTime.now().minusDays(2))
                        .findings("Stormwater drain cleared. No residual mosquito larvae detected.")
                        .mosquitoBreedingFound(0)
                        .actionTaken("Cleaned debris and flushed with high-pressure water")
                        .status("completed")
                        .createdAt(LocalDateTime.now().minusDays(2))
                        .build());

                System.out.println("Seeded 2 inspections");
            }
        }

        // 7. Seed Notifications
        if (notificationRepository.count() == 0) {
            notificationRepository.save(Notification.builder()
                    .userId(citizenId)
                    .title("Complaint Received")
                    .message("Your complaint #1 (Water Stagnation) has been registered and scheduled for inspection.")
                    .isRead(0)
                    .createdAt(LocalDateTime.now().minusDays(2))
                    .build());

            notificationRepository.save(Notification.builder()
                    .userId(citizenId)
                    .title("Officer Assigned")
                    .message("Officer Ravi has been assigned to inspect complaint #2.")
                    .isRead(0)
                    .createdAt(LocalDateTime.now().minusDays(1))
                    .build());

            notificationRepository.save(Notification.builder()
                    .userId(officerId)
                    .title("New Assignment")
                    .message("You have been assigned 2 new complaints in Ward 1 - Riverside.")
                    .isRead(0)
                    .createdAt(LocalDateTime.now().minusDays(1))
                    .build());

            System.out.println("Seeded notifications");
        }
    }
}
