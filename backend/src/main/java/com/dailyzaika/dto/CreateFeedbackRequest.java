package com.dailyzaika.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record CreateFeedbackRequest(
        @NotBlank(message = "Apna naam likhiye.")
        @Size(max = 80, message = "Naam 80 characters se chhota rakhiye.")
        String name,

        @Pattern(regexp = "^$|^[+]?[0-9\\s-]{10,15}$", message = "Phone number sahi nahi hai.")
        @Size(max = 20)
        String phone,

        @NotNull(message = "Rating 1 se 5 ke beech chuniye.")
        @Min(value = 1, message = "Rating 1 se 5 ke beech chuniye.")
        @Max(value = 5, message = "Rating 1 se 5 ke beech chuniye.")
        Integer rating,

        @Size(max = 40)
        String category,

        @NotBlank(message = "Apni feedback likhiye.")
        @Size(max = 1000, message = "Feedback 1000 characters se chhoti rakhiye.")
        String comment
) {}
