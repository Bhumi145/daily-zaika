package com.dailyzaika.controller;

import com.dailyzaika.dto.CreateSuggestionRequest;
import com.dailyzaika.dto.PublicSuggestionResponse;
import com.dailyzaika.model.DishSuggestion;
import com.dailyzaika.model.MealType;
import com.dailyzaika.repository.DishSuggestionRepository;
import jakarta.validation.Valid;
import java.util.List;
import java.util.Map;
import java.util.regex.Pattern;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/suggestions")
public class SuggestionController {

    private static final Pattern SUBMITTER_KEY_PATTERN = Pattern.compile("^[A-Za-z0-9_-]{16,64}$");

    private final DishSuggestionRepository repository;

    public SuggestionController(DishSuggestionRepository repository) {
        this.repository = repository;
    }

    /**
     * Returns only the caller's own suggestions. Requires X-Submitter-Key.
     * Other users' suggestions are never exposed on this public endpoint.
     */
    @GetMapping
    public ResponseEntity<?> list(
            @RequestParam(required = false) MealType meal,
            @RequestHeader(value = "X-Submitter-Key", required = false) String submitterKey) {
        String key = normalizeSubmitterKey(submitterKey);
        if (key == null) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", "Unable to load your suggestions. Please refresh and try again."));
        }

        List<DishSuggestion> rows = (meal == null)
                ? repository.findBySubmitterKeyOrderByCreatedAtDesc(key)
                : repository.findBySubmitterKeyAndMealTypeOrderByCreatedAtDesc(key, meal);

        return ResponseEntity.ok(rows.stream().map(PublicSuggestionResponse::from).toList());
    }

    @PostMapping
    public ResponseEntity<?> create(
            @Valid @RequestBody CreateSuggestionRequest req,
            @RequestHeader(value = "X-Submitter-Key", required = false) String submitterKey) {
        String key = normalizeSubmitterKey(submitterKey);
        if (key == null) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", "Unable to submit your suggestion. Please refresh and try again."));
        }

        DishSuggestion entity = new DishSuggestion();
        entity.setCustomerName(req.name().trim());
        entity.setPhone(req.phone() == null ? "" : req.phone().trim());
        entity.setSubmitterKey(key);
        entity.setMealType(req.meal());
        entity.setDishName(req.dish().trim());
        entity.setDetails(req.details() == null ? "" : req.details().trim());
        entity.setVotes(1);

        DishSuggestion saved = repository.save(entity);
        return ResponseEntity.status(HttpStatus.CREATED).body(PublicSuggestionResponse.from(saved));
    }

    @PostMapping("/{id}/vote")
    public ResponseEntity<?> upvote(
            @PathVariable Long id,
            @RequestHeader(value = "X-Submitter-Key", required = false) String submitterKey) {
        String key = normalizeSubmitterKey(submitterKey);
        if (key == null) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", "Unable to vote right now. Please refresh and try again."));
        }

        return repository.findById(id)
                .map(suggestion -> {
                    if (!key.equals(suggestion.getSubmitterKey())) {
                        return ResponseEntity.status(HttpStatus.FORBIDDEN)
                                .<Object>body(Map.of("error", "You can only manage your own suggestions."));
                    }
                    suggestion.setVotes(suggestion.getVotes() + 1);
                    DishSuggestion saved = repository.save(suggestion);
                    return ResponseEntity.<Object>ok(PublicSuggestionResponse.from(saved));
                })
                .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of("error", "Suggestion nahi mila.")));
    }

    private String normalizeSubmitterKey(String submitterKey) {
        if (submitterKey == null) {
            return null;
        }
        String trimmed = submitterKey.trim();
        if (!SUBMITTER_KEY_PATTERN.matcher(trimmed).matches()) {
            return null;
        }
        return trimmed;
    }
}
