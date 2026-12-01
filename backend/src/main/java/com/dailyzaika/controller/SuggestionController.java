package com.dailyzaika.controller;

import com.dailyzaika.dto.CreateSuggestionRequest;
import com.dailyzaika.dto.PublicSuggestionResponse;
import com.dailyzaika.model.DishSuggestion;
import com.dailyzaika.model.MealType;
import com.dailyzaika.repository.DishSuggestionRepository;
import jakarta.validation.Valid;
import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/suggestions")
public class SuggestionController {

    private final DishSuggestionRepository repository;

    public SuggestionController(DishSuggestionRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    public List<PublicSuggestionResponse> list(@RequestParam(required = false) MealType meal) {
        List<DishSuggestion> rows = (meal == null)
                ? repository.findAllByOrderByVotesDescCreatedAtDesc()
                : repository.findByMealTypeOrderByVotesDescCreatedAtDesc(meal);
        return rows.stream().map(PublicSuggestionResponse::from).toList();
    }

    @PostMapping
    public ResponseEntity<PublicSuggestionResponse> create(@Valid @RequestBody CreateSuggestionRequest req) {
        DishSuggestion entity = new DishSuggestion();
        entity.setCustomerName(req.name().trim());
        entity.setPhone(req.phone() == null ? "" : req.phone().trim());
        entity.setMealType(req.meal());
        entity.setDishName(req.dish().trim());
        entity.setDetails(req.details() == null ? "" : req.details().trim());
        entity.setVotes(1);

        DishSuggestion saved = repository.save(entity);
        return ResponseEntity.status(HttpStatus.CREATED).body(PublicSuggestionResponse.from(saved));
    }

    @PostMapping("/{id}/vote")
    public ResponseEntity<?> upvote(@PathVariable Long id) {
        return repository.findById(id)
                .map(suggestion -> {
                    suggestion.setVotes(suggestion.getVotes() + 1);
                    DishSuggestion saved = repository.save(suggestion);
                    return ResponseEntity.<Object>ok(PublicSuggestionResponse.from(saved));
                })
                .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of("error", "Suggestion nahi mila.")));
    }
}
