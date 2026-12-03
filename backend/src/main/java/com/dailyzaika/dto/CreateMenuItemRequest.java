package com.dailyzaika.dto;

import com.dailyzaika.model.MenuCategory;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record CreateMenuItemRequest(
        @NotBlank(message = "Food name is required.")
        @Size(max = 120, message = "Food name must be 120 characters or less.")
        String name,

        @Size(max = 500, message = "Description must be 500 characters or less.")
        String description,

        @NotNull(message = "Category is required.")
        MenuCategory category,

        Boolean active,

        Integer displayOrder,

        @Size(max = 500, message = "Image URL must be 500 characters or less.")
        String imageUrl
) {}
