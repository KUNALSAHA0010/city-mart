package com.citymart.controller;

import com.citymart.dto.CustomerResponse;
import com.citymart.service.AdminCustomerService;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/customers")
@PreAuthorize("hasRole('ADMIN')")
public class AdminCustomerController {

    private final AdminCustomerService adminCustomerService;

    public AdminCustomerController(
            AdminCustomerService adminCustomerService
    ) {
        this.adminCustomerService = adminCustomerService;
    }

    @GetMapping
    public List<CustomerResponse> getAllCustomers() {
        return adminCustomerService.getAllCustomers();
    }

    @GetMapping("/{customerId}")
    public CustomerResponse getCustomerById(
            @PathVariable Long customerId
    ) {
        return adminCustomerService.getCustomerById(customerId);
    }
}