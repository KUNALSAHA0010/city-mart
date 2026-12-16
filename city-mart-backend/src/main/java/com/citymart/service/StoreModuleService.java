
package com.citymart.service;

import com.citymart.dto.StoreModuleResponse;
import com.citymart.entity.CategoryModule;
import com.citymart.entity.Store;
import com.citymart.entity.StoreModule;
import com.citymart.entity.StoreModuleStatus;
import com.citymart.repository.CategoryModuleRepository;
import com.citymart.repository.StoreModuleRepository;
import com.citymart.repository.StoreRepository;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class StoreModuleService {

    private final StoreRepository storeRepository;
    private final CategoryModuleRepository categoryModuleRepository;
    private final StoreModuleRepository storeModuleRepository;

    public StoreModuleService(
            StoreRepository storeRepository,
            CategoryModuleRepository categoryModuleRepository,
            StoreModuleRepository storeModuleRepository
    ) {
        this.storeRepository = storeRepository;
        this.categoryModuleRepository = categoryModuleRepository;
        this.storeModuleRepository = storeModuleRepository;
    }

    // Load active modules and initialize missing progress records
    @Transactional
    public List<StoreModuleResponse> getStoreModules(
            Long storeId,
            Authentication authentication
    ) {
        Store store = findOwnerStore(storeId, authentication);

        if (!store.isBasicSetupCompleted()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Complete your basic store setup first."
            );
        }

        List<CategoryModule> activeModules =
                categoryModuleRepository
                        .findAllByCategory_IdAndActiveTrueOrderByDisplayOrderAsc(
                                store.getCategory().getId()
                        );

        for (CategoryModule categoryModule : activeModules) {

            boolean exists = storeModuleRepository
                    .existsByStore_IdAndCategoryModule_Id(
                            storeId,
                            categoryModule.getId()
                    );

            if (!exists) {
                StoreModule storeModule = new StoreModule();
                storeModule.setStore(store);
                storeModule.setCategoryModule(categoryModule);
                storeModule.setStatus(StoreModuleStatus.NOT_STARTED);

                storeModuleRepository.save(storeModule);
            }
        }

        return activeModules.stream()
                .map(categoryModule -> {
                    StoreModule storeModule =
                            storeModuleRepository
                                    .findByStore_IdAndCategoryModule_Id(
                                            storeId,
                                            categoryModule.getId()
                                    );

                    return convertToResponse(storeModule);
                })
                .toList();
    }

    // Update progress of a store module
    @Transactional
    public StoreModuleResponse updateModuleStatus(
            Long storeId,
            Long moduleId,
            StoreModuleStatus status,
            Authentication authentication
    ) {
        Store store = findOwnerStore(storeId, authentication);

        if (!store.isBasicSetupCompleted()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Complete your basic store setup first."
            );
        }

        StoreModule storeModule =
                storeModuleRepository
                        .findByStore_IdAndCategoryModule_Id(
                                storeId,
                                moduleId
                        );

        if (storeModule == null
                || !storeModule.getCategoryModule().isActive()) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Active store module not found."
            );
        }

        if (status == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Module status is required."
            );
        }

        storeModule.setStatus(status);

        StoreModule savedModule =
                storeModuleRepository.save(storeModule);

        return convertToResponse(savedModule);
    }

    private Store findOwnerStore(
            Long storeId,
            Authentication authentication
    ) {
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Please log in first."
            );
        }

        Store store = storeRepository.findById(storeId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Store not found."
                ));

        if (store.getOwner() == null
                || !store.getOwner().getEmail()
                        .equalsIgnoreCase(authentication.getName())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You are not authorized to access this store."
            );
        }

        return store;
    }

    private StoreModuleResponse convertToResponse(
            StoreModule storeModule
    ) {
        CategoryModule categoryModule =
                storeModule.getCategoryModule();

        return new StoreModuleResponse(
                storeModule.getId(),
                storeModule.getStore().getId(),
                categoryModule.getId(),
                categoryModule.getModuleKey(),
                categoryModule.getModuleName(),
                categoryModule.getDescription(),
                categoryModule.isRequired(),
                storeModule.getStatus(),
                storeModule.getCompletedAt(),
                categoryModule.getDisplayOrder()
        );
    }
}
