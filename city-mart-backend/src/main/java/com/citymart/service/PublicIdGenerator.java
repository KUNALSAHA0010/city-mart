
package com.citymart.service;

import com.citymart.entity.UserRole;
import com.citymart.repository.UserRepository;

import org.springframework.stereotype.Service;

import java.security.SecureRandom;

@Service
public class PublicIdGenerator {

    private static final String CHARACTERS =
            "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

    private static final int ID_LENGTH = 8;

    private final SecureRandom random = new SecureRandom();
    private final UserRepository userRepository;

    public PublicIdGenerator(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public String generate(UserRole role) {

        String prefix;

        switch (role) {
            case SHOP_OWNER -> prefix = "OWN-";
            case CUSTOMER -> prefix = "CUS-";
            default -> throw new IllegalArgumentException(
                    "Public ID generation is not supported for this role."
            );
        }

        String publicId;

        do {
            StringBuilder randomPart = new StringBuilder();

            for (int i = 0; i < ID_LENGTH; i++) {
                int index = random.nextInt(CHARACTERS.length());
                randomPart.append(CHARACTERS.charAt(index));
            }

            publicId = prefix + randomPart;

        } while (userRepository.existsByPublicId(publicId));

        return publicId;
    }
}
