package com.dailyzaika.controller;

import com.dailyzaika.dto.CreateFeedbackRequest;
import com.dailyzaika.dto.PublicFeedbackResponse;
import com.dailyzaika.model.CustomerFeedback;
import com.dailyzaika.model.FeedbackStatus;
import com.dailyzaika.repository.CustomerFeedbackRepository;
import jakarta.validation.Valid;
import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/feedback")
public class FeedbackController {

    private final CustomerFeedbackRepository repository;

    public FeedbackController(CustomerFeedbackRepository repository) {
        this.repository = repository;
    }

    /** Public list shows only approved reviews. */
    @GetMapping
    public List<PublicFeedbackResponse> listRecent() {
        return repository.findTop12ByStatusOrderByCreatedAtDesc(FeedbackStatus.APPROVED)
                .stream()
                .map(PublicFeedbackResponse::from)
                .toList();
    }

    @PostMapping
    public ResponseEntity<?> create(@Valid @RequestBody CreateFeedbackRequest req) {
        CustomerFeedback entity = new CustomerFeedback();
        entity.setCustomerName(req.name().trim());
        entity.setPhone(req.phone() == null ? "" : req.phone().trim());
        entity.setRating(req.rating());
        entity.setCategory(req.category() == null || req.category().isBlank() ? "OVERALL" : req.category().trim());
        entity.setComment(req.comment().trim());
        entity.setStatus(FeedbackStatus.PENDING);

        repository.save(entity);
        // Do not return the review body as if it were published — keep response minimal.
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(Map.of(
                        "ok", true,
                        "message",
                        "Thank you! Your review was submitted and is awaiting approval before it appears publicly."
                ));
    }
}
