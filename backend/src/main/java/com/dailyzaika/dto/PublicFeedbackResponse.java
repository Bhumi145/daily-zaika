package com.dailyzaika.dto;

import com.dailyzaika.model.CustomerFeedback;
import java.time.Instant;

public record PublicFeedbackResponse(
        Long id,
        String name,
        int rating,
        String category,
        String comment,
        Instant createdAt
) {
    public static PublicFeedbackResponse from(CustomerFeedback entity) {
        return new PublicFeedbackResponse(
                entity.getId(),
                entity.getCustomerName(),
                entity.getRating(),
                entity.getCategory(),
                entity.getComment(),
                entity.getCreatedAt()
        );
    }
}
