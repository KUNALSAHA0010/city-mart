
package com.citymart.repository;

import com.citymart.entity.AppUser;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserRepository
        extends JpaRepository<AppUser, Long> {

    boolean existsByEmail(String email);

    AppUser findByEmail(String email);
}
