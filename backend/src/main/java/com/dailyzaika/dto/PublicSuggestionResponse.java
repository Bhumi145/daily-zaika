package com.dailyzaika.dto;

import com.dailyzaika.model.DishSuggestion;
import com.dailyzaika.model.MealType;
import com.dailyzaika.model.SuggestionStatus;
import java.time.Instant;

public record PublicSuggestionResponse(
        Long id,
        String name,
        MealType meal,
        String dish,
        String details,
        int votes,
        SuggestionStatus status,
        Instant createdAt
) {
    public static PublicSuggestionResponse from(DishSuggestion entity) {
        return new PublicSuggestionResponse(
                entity.getId(),
                entity.getCustomerName(),
                entity.getMealType(),
                entity.getDishName(),
                entity.getDetails(),
                entity.getVotes(),
                entity.getStatus(),
                entity.getCreatedAt()
        );
    }
}
