package com.dailyzaika.dto;

import com.dailyzaika.model.MenuCategory;
import com.dailyzaika.model.MenuItem;
import java.time.Instant;

public record MenuItemResponse(
        Long id,
        String name,
        String description,
        MenuCategory category,
        boolean active,
        int displayOrder,
        String imageUrl,
        Long sourceSuggestionId,
        Instant createdAt,
        Instant updatedAt
) {
    public static MenuItemResponse from(MenuItem item) {
        return new MenuItemResponse(
                item.getId(),
                item.getName(),
                item.getDescription(),
                item.getCategory(),
                item.isActive(),
                item.getDisplayOrder(),
                item.getImageUrl(),
                item.getSourceSuggestionId(),
                item.getCreatedAt(),
                item.getUpdatedAt()
        );
    }

    /** Public payload omits inactive flag and source linkage. */
    public static MenuItemResponse publicView(MenuItem item) {
        return new MenuItemResponse(
                item.getId(),
                item.getName(),
                item.getDescription(),
                item.getCategory(),
                true,
                item.getDisplayOrder(),
                item.getImageUrl(),
                null,
                item.getCreatedAt(),
                item.getUpdatedAt()
        );
    }
}
