package com.dailyzaika.dto;

import com.dailyzaika.model.FeedbackStatus;
import jakarta.validation.constraints.NotNull;

public record UpdateFeedbackStatusRequest(
        @NotNull(message = "Status select kijiye.")
        FeedbackStatus status
) {}
