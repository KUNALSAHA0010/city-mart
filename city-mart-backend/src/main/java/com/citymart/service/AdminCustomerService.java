package com.citymart.service;

import com.citymart.dto.CustomerResponse;
import com.citymart.entity.AppUser;
import com.citymart.entity.UserRole;
import com.citymart.repository.UserRepository;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class AdminCustomerService {

    private final UserRepository userRepository;

    public AdminCustomerService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public List<CustomerResponse> getAllCustomers() {

        List<AppUser> customers =
                userRepository.findAllByRoleOrderByCreatedAtDesc(
                        UserRole.CUSTOMER
                );

        return customers.stream()
                .map(customer -> new CustomerResponse(
                        customer.getId(),
                        customer.getPublicId(),
                        customer.getName(),
                        customer.getEmail(),
                        customer.getPhoneNumber(),
                        customer.getCreatedAt()
                ))
                .toList();
    }

    public CustomerResponse getCustomerById(Long customerId) {

        AppUser customer = userRepository.findById(customerId)
                .filter(user -> user.getRole() == UserRole.CUSTOMER)
                .orElseThrow(() ->
                        new RuntimeException("Customer not found")
                );

        return new CustomerResponse(
                customer.getId(),
                customer.getPublicId(),
                customer.getName(),
                customer.getEmail(),
                customer.getPhoneNumber(),
                customer.getCreatedAt()
        );
    }
}