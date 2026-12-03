package com.dengueshield.repository.jpa;

import com.dengueshield.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
    List<User> findByRole(String role);
    List<User> findByRoleAndDistrictId(String role, Long districtId);
    List<User> findByRoleAndWardId(String role, Long wardId);
    List<User> findByRoleOrderByPointsDescCreatedAtAsc(String role);
}
