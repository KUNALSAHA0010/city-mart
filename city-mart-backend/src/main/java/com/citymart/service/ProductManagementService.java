
package com.citymart.service;

import com.citymart.dto.ProductRequest;
import com.citymart.dto.ProductResponse;

import com.citymart.entity.AppUser;
import com.citymart.entity.Product;
import com.citymart.entity.Store;
import com.citymart.entity.UserRole;

import com.citymart.repository.ProductRepository;
import com.citymart.repository.StoreRepository;
import com.citymart.repository.UserRepository;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class ProductManagementService {

    private final ProductRepository productRepository;
    private final StoreRepository storeRepository;
    private final UserRepository userRepository;

    public ProductManagementService(
            ProductRepository productRepository,
            StoreRepository storeRepository,
            UserRepository userRepository) {

        this.productRepository = productRepository;
        this.storeRepository = storeRepository;
        this.userRepository = userRepository;
    }

    // ==========================================
    // CREATE PRODUCT
    // ==========================================

    @Transactional
    public ProductResponse createProduct(
            Long storeId,
            ProductRequest request,
            Authentication authentication) {

        AppUser owner = getAuthenticatedOwner(authentication);

        Store store = getOwnerStore(storeId, owner.getId());

        validateStoreSetup(store);

        Product product = new Product();

        product.setProductName(request.productName().trim());
        product.setDescription(request.description());
        product.setPrice(request.price());
        product.setImageUrl(request.imageUrl());

        // Products are available by default.
        product.setAvailable(
                request.available() == null
                        || request.available()
        );

        product.setStore(store);

        Product savedProduct = productRepository.save(product);

        return convertToResponse(savedProduct);
    }

    // ==========================================
    // GET ALL PRODUCTS OF A STORE
    // ==========================================

    @Transactional(readOnly = true)
    public List<ProductResponse> getStoreProducts(
            Long storeId,
            Authentication authentication) {

        AppUser owner = getAuthenticatedOwner(authentication);

        Store store = getOwnerStore(storeId, owner.getId());

        return productRepository
                .findByStoreId(store.getId())
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    // ==========================================
    // GET AVAILABLE PRODUCTS OF A STORE
    // ==========================================

    @Transactional(readOnly = true)
    public List<ProductResponse> getAvailableProducts(
            Long storeId,
            Authentication authentication) {

        AppUser owner = getAuthenticatedOwner(authentication);

        Store store = getOwnerStore(storeId, owner.getId());

        return productRepository
                .findByStoreIdAndAvailableTrue(store.getId())
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    // ==========================================
    // GET SINGLE PRODUCT
    // ==========================================

    @Transactional(readOnly = true)
    public ProductResponse getProduct(
            Long storeId,
            Long productId,
            Authentication authentication) {

        AppUser owner = getAuthenticatedOwner(authentication);

        Store store = getOwnerStore(storeId, owner.getId());

        Product product = productRepository
                .findByIdAndStoreId(productId, store.getId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Product not found."
                ));

        return convertToResponse(product);
    }

    // ==========================================
    // UPDATE PRODUCT
    // ==========================================

    @Transactional
    public ProductResponse updateProduct(
            Long storeId,
            Long productId,
            ProductRequest request,
            Authentication authentication) {

        AppUser owner = getAuthenticatedOwner(authentication);

        Store store = getOwnerStore(storeId, owner.getId());

        validateStoreSetup(store);

        Product product = productRepository
                .findByIdAndStoreId(productId, store.getId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Product not found."
                ));

        product.setProductName(request.productName().trim());
        product.setDescription(request.description());
        product.setPrice(request.price());
        product.setImageUrl(request.imageUrl());

        // If availability is not provided, preserve its existing value.
        if (request.available() != null) {
            product.setAvailable(request.available());
        }

        Product updatedProduct = productRepository.save(product);

        return convertToResponse(updatedProduct);
    }

    // ==========================================
    // DELETE PRODUCT
    // ==========================================

    @Transactional
    public void deleteProduct(
            Long storeId,
            Long productId,
            Authentication authentication) {

        AppUser owner = getAuthenticatedOwner(authentication);

        Store store = getOwnerStore(storeId, owner.getId());

        validateStoreSetup(store);

        Product product = productRepository
                .findByIdAndStoreId(productId, store.getId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Product not found."
                ));

        productRepository.delete(product);
    }

    // ==========================================
    // GET AUTHENTICATED SHOP OWNER
    // ==========================================

    private AppUser getAuthenticatedOwner(
            Authentication authentication) {

        if (authentication == null ||
                authentication.getName() == null) {

            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "User is not authenticated."
            );
        }

        AppUser user = userRepository.findByEmail(
                authentication.getName()
        );

        if (user == null) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "User not found."
            );
        }

        if (user.getRole() != UserRole.SHOP_OWNER) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only shop owners can manage products."
            );
        }

        return user;
    }

    // ==========================================
    // GET STORE BELONGING TO OWNER
    // ==========================================

    private Store getOwnerStore(
            Long storeId,
            Long ownerId) {

        Store store = storeRepository.findByIdAndOwner_Id(
                storeId,
                ownerId
        );

        if (store == null) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Store not found."
            );
        }

        return store;
    }

    // ==========================================
    // VALIDATE BASIC STORE SETUP
    // ==========================================

    private void validateStoreSetup(Store store) {

        if (!store.isBasicSetupCompleted()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Please complete your basic store setup before managing products."
            );
        }
    }

    // ==========================================
    // CONVERT PRODUCT TO RESPONSE
    // ==========================================

    private ProductResponse convertToResponse(Product product) {

        return new ProductResponse(
                product.getId(),
                product.getStore().getId(),
                product.getProductName(),
                product.getDescription(),
                product.getPrice(),
                product.getImageUrl(),
                product.isAvailable(),
                product.getCreatedAt(),
                product.getUpdatedAt()
        );
    }
}
