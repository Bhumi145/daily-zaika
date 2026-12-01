package com.dailyzaika.dto;

import com.dailyzaika.model.CustomerFeedback;
import com.dailyzaika.model.DishSuggestion;
import java.util.List;
import java.util.Map;

public record AdminSummaryResponse(
        int totalSuggestions,
        int totalVotes,
        int totalFeedback,
        Double averageRating,
        Map<String, Long> mealCounts,
        List<DishSuggestion> suggestions,
        List<CustomerFeedback> feedback
) {}
