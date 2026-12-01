package com.dailyzaika.dto;

import jakarta.validation.constraints.NotBlank;

public record AdminLoginRequest(
        @NotBlank(message = "Password dalein.")
        String password
) {}
