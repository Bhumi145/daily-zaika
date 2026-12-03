package com.dailyzaika.dto;

import jakarta.validation.constraints.NotNull;

public record UpdateMenuActiveRequest(
        @NotNull(message = "Active status is required.")
        Boolean active
) {}
