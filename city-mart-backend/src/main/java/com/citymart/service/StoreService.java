
package com.citymart.service;

import com.citymart.dto.StoreRequest;

import com.citymart.dto.StoreResponse;
import com.citymart.entity.AppUser;
import com.citymart.entity.ShopSlot;
import com.citymart.entity.SlotStatus;
import com.citymart.entity.Store;
import com.citymart.entity.StoreStatus;
import com.citymart.entity.UserRole;
import com.citymart.repository.ShopSlotRepository;
import com.citymart.repository.StoreRepository;
import com.citymart.repository.UserRepository;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import com.citymart.entity.Category;
import com.citymart.repository.CategoryRepository;
import com.citymart.service.CloudinaryService;

import com.citymart.dto.StoreImageUploadResponse;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Map;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class StoreService {

    private final StoreRepository storeRepository;
    private final UserRepository userRepository;
    private final ShopSlotRepository shopSlotRepository;
    private final CategoryRepository categoryRepository;
    private final CloudinaryService cloudinaryService;

    public StoreService(
            StoreRepository storeRepository,
            UserRepository userRepository,
            ShopSlotRepository shopSlotRepository,
            CategoryRepository categoryRepository,
            CloudinaryService cloudinaryService) {

        this.storeRepository = storeRepository;
        this.userRepository = userRepository;
        this.shopSlotRepository = shopSlotRepository;
        this.categoryRepository = categoryRepository;
        this.cloudinaryService = cloudinaryService;
    }

    @Transactional
    public StoreResponse createStore(StoreRequest request,
                                     Authentication authentication) {

        AppUser owner = getAuthenticatedOwner(authentication);
        
        Category category = categoryRepository
                .findById(request.categoryId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Selected category does not exist."
                ));

        if (!category.isActive()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Selected category is not active."
            );
        }

        // Find an available slot belonging to this owner
        ShopSlot slot =
                shopSlotRepository.findFirstByOwner_IdAndStatusOrderByCreatedAtAsc(
                        owner.getId(),
                        SlotStatus.AVAILABLE
                );

        if (slot == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "No available shop slots. Please acquire a slot first."
            );
        }

        // Create the store
        Store store = new Store();

        store.setStoreName(request.storeName());
        store.setDescription(request.description());
        store.setPhoneNumber(request.phoneNumber());
        store.setAddress(request.address());
        store.setCity(request.city());
        store.setState(request.state());
        store.setPostalCode(request.postalCode());
        store.setCountry(request.country());

        store.setOwner(owner);
        store.setCategory(category);
        store.setStatus(StoreStatus.PENDING);

        // Assign the slot to the store
        store.setSlot(slot);

        // Mark the slot as used
        slot.setStatus(SlotStatus.USED);
        slot.setUsedAt(LocalDateTime.now());

        shopSlotRepository.save(slot);

        Store savedStore = storeRepository.save(store);

        return convertToResponse(
                savedStore,
                "Store created successfully. Waiting for admin approval."
        );
    }

    public List<StoreResponse> getMyStores(Authentication authentication) {

        AppUser owner = getAuthenticatedOwner(authentication);

        return storeRepository.findAllByOwner_Id(owner.getId())
                .stream()
                .map(store -> convertToResponse(store, "Store details"))
                .toList();
    }

    public StoreResponse getMyStore(Long storeId,
                                    Authentication authentication) {

        AppUser owner = getAuthenticatedOwner(authentication);

        Store store = storeRepository.findByIdAndOwner_Id(
                storeId, owner.getId()
        );

        if (store == null) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Store not found."
            );
        }

        return convertToResponse(store, "Store details");
    }

    private AppUser getAuthenticatedOwner(Authentication authentication) {

        AppUser user = userRepository.findByEmail(authentication.getName());

        if (user == null) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "User not found."
            );
        }

        if (user.getRole() != UserRole.SHOP_OWNER) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only shop owners can manage stores."
            );
        }

        return user;
    }

    private StoreResponse convertToResponse(Store store, String message) {

		return new StoreResponse(
		        store.getId(),
		        store.getStoreName(),
		        store.getDescription(),
		        store.getPhoneNumber(),
		        store.getAddress(),
		        store.getCity(),
		        store.getState(),
		        store.getPostalCode(),
		        store.getCountry(),
		        store.getCategory().getId(),
		        store.getCategory().getName(),
		        store.getLogoUrl(),
		        store.getCoverImageUrl(),
		        store.getStatus(),
		        store.getOwner().getId(),
		        store.getCreatedAt(),
		        message,
		        store.getLatitude(),
		        store.getLongitude(),
		        null
		);
    }
    
    @Transactional
    public StoreImageUploadResponse uploadStoreImage(
            Long storeId,
            String imageType,
            MultipartFile file,
            Authentication authentication) {

        AppUser owner = getAuthenticatedOwner(authentication);

        Store store = storeRepository.findByIdAndOwner_Id(
                storeId, owner.getId()
        );

        if (store == null) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Store not found."
            );
        }

        if (!List.of("logo", "image1", "image2", "image3", "image4")
                .contains(imageType)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid image type."
            );
        }

        try {
            Map<String, String> uploaded =
                    cloudinaryService.uploadImage(
                            file,
                            "stores/" + storeId
                    );

            String imageUrl = uploaded.get("url");

            switch (imageType) {
                case "logo" -> store.setLogoUrl(imageUrl);
                case "image1" -> store.setImage1Url(imageUrl);
                case "image2" -> store.setImage2Url(imageUrl);
                case "image3" -> store.setImage3Url(imageUrl);
                case "image4" -> store.setImage4Url(imageUrl);
            }

            storeRepository.save(store);

            return new StoreImageUploadResponse(
                    storeId,
                    imageType,
                    imageUrl,
                    uploaded.get("publicId"),
                    "Image uploaded successfully."
            );

        } catch (IOException e) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "Image upload failed."
            );
        }
    }
}
