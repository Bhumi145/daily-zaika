package com.dailyzaika.dto;

import com.dailyzaika.model.SuggestionStatus;
import jakarta.validation.constraints.NotNull;

public record UpdateStatusRequest(
        @NotNull(message = "Status select kijiye.")
        SuggestionStatus status
) {}
