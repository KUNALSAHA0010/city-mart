package com.citymart.repository;

import com.citymart.entity.CustomerProfile;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface CustomerProfileRepository
        extends JpaRepository<CustomerProfile, Long> {

}
