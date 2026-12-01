package com.dailyzaika.dto;

import com.dailyzaika.model.MealType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record CreateSuggestionRequest(
        @NotBlank(message = "Apna naam likhiye.")
        @Size(max = 80, message = "Naam 80 characters se chhota rakhiye.")
        String name,

        @Pattern(regexp = "^$|^[+]?[0-9\\s-]{10,15}$", message = "Phone number sahi nahi hai.")
        @Size(max = 20)
        String phone,

        @NotNull(message = "Meal select kijiye.")
        MealType meal,

        @NotBlank(message = "Dish ka naam likhiye.")
        @Size(max = 120, message = "Dish ka naam 120 characters se chhota rakhiye.")
        String dish,

        @Size(max = 500, message = "Details 500 characters se chhoti rakhiye.")
        String details
) {}
