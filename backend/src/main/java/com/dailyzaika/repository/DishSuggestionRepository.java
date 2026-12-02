package com.dailyzaika.repository;

import com.dailyzaika.model.DishSuggestion;
import com.dailyzaika.model.MealType;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DishSuggestionRepository extends JpaRepository<DishSuggestion, Long> {
    List<DishSuggestion> findAllByOrderByVotesDescCreatedAtDesc();

    List<DishSuggestion> findByMealTypeOrderByVotesDescCreatedAtDesc(MealType mealType);

    List<DishSuggestion> findAllByOrderByCreatedAtDesc();

    List<DishSuggestion> findBySubmitterKeyOrderByCreatedAtDesc(String submitterKey);

    List<DishSuggestion> findBySubmitterKeyAndMealTypeOrderByCreatedAtDesc(String submitterKey, MealType mealType);
}
