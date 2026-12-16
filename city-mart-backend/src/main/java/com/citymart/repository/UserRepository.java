package com.citymart.repository;

import com.citymart.entity.AppUser;
import com.citymart.entity.UserRole;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface UserRepository extends JpaRepository<AppUser, Long> {

    boolean existsByEmail(String email);

    AppUser findByEmail(String email);

    List<AppUser> findAllByRoleOrderByCreatedAtDesc(UserRole role);
    
    boolean existsByPublicId(String publicId);
    
    boolean existsByRole(UserRole role);
}