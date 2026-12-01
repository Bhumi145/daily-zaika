package com.dailyzaika.controller;

import com.dailyzaika.dto.AdminLoginRequest;
import com.dailyzaika.dto.AdminSummaryResponse;
import com.dailyzaika.dto.UpdateStatusRequest;
import com.dailyzaika.model.CustomerFeedback;
import com.dailyzaika.model.DishSuggestion;
import com.dailyzaika.model.MealType;
import com.dailyzaika.repository.CustomerFeedbackRepository;
import com.dailyzaika.repository.DishSuggestionRepository;
import com.dailyzaika.service.AdminSessionService;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import java.time.Duration;
import java.util.Arrays;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final AdminSessionService sessionService;
    private final DishSuggestionRepository suggestionRepository;
    private final CustomerFeedbackRepository feedbackRepository;
    private final boolean secureCookie;

    public AdminController(
            AdminSessionService sessionService,
            DishSuggestionRepository suggestionRepository,
            CustomerFeedbackRepository feedbackRepository,
            @Value("${app.cookie.secure:false}") boolean secureCookie) {
        this.sessionService = sessionService;
        this.suggestionRepository = suggestionRepository;
        this.feedbackRepository = feedbackRepository;
        this.secureCookie = secureCookie;
    }

    @GetMapping("/session")
    public Map<String, Object> sessionStatus(HttpServletRequest request) {
        return Map.of(
                "configured", sessionService.isConfigured(),
                "authenticated", isAuthenticated(request)
        );
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody AdminLoginRequest body, HttpServletRequest request) {
        if (!sessionService.isConfigured()) {
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
                    .body(Map.of("error", "ADMIN_PASSWORD set nahi hai. Backend environment mein set kijiye."));
        }
        String clientKey = request.getRemoteAddr() == null ? "unknown" : request.getRemoteAddr();
        if (sessionService.isRateLimited(clientKey)) {
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS)
                    .body(Map.of("error", "Bahut zyada galat koshish. Thodi der baad try kijiye."));
        }
        if (!sessionService.verifyPassword(body.password(), clientKey)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Password galat hai."));
        }

        String token = sessionService.createSession();
        ResponseCookie cookie = ResponseCookie.from(AdminSessionService.COOKIE_NAME, token)
                .httpOnly(true)
                .secure(secureCookie)
                .sameSite(secureCookie ? "None" : "Lax")
                .path("/")
                .maxAge(Duration.ofHours(12))
                .build();

        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, cookie.toString())
                .body(Map.of("ok", true));
    }

    @PostMapping("/logout")
    public ResponseEntity<?> logout(HttpServletRequest request) {
        sessionService.invalidateSession(extractToken(request));
        ResponseCookie cookie = ResponseCookie.from(AdminSessionService.COOKIE_NAME, "")
                .httpOnly(true)
                .secure(secureCookie)
                .sameSite(secureCookie ? "None" : "Lax")
                .path("/")
                .maxAge(0)
                .build();
        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, cookie.toString())
                .body(Map.of("ok", true));
    }

    @GetMapping("/summary")
    public ResponseEntity<?> summary(HttpServletRequest request) {
        if (!isAuthenticated(request)) {
            return unauthorized();
        }
        List<DishSuggestion> suggestions = suggestionRepository.findAllByOrderByCreatedAtDesc();
        List<CustomerFeedback> feedback = feedbackRepository.findAllByOrderByCreatedAtDesc();

        int totalVotes = suggestions.stream().mapToInt(DishSuggestion::getVotes).sum();
        Double averageRating = feedback.isEmpty()
                ? null
                : Math.round(feedback.stream().mapToInt(CustomerFeedback::getRating).average().orElse(0.0) * 10.0) / 10.0;

        Map<String, Long> mealCounts = new LinkedHashMap<>();
        for (MealType meal : MealType.values()) {
            long count = suggestions.stream().filter(s -> s.getMealType() == meal).count();
            mealCounts.put(meal.name(), count);
        }

        return ResponseEntity.ok(new AdminSummaryResponse(
                suggestions.size(),
                totalVotes,
                feedback.size(),
                averageRating,
                mealCounts,
                suggestions,
                feedback
        ));
    }

    @PatchMapping("/suggestions/{id}/status")
    public ResponseEntity<?> updateSuggestionStatus(
            @PathVariable Long id,
            @Valid @RequestBody UpdateStatusRequest req,
            HttpServletRequest request) {
        if (!isAuthenticated(request)) {
            return unauthorized();
        }
        return suggestionRepository.findById(id)
                .map(suggestion -> {
                    suggestion.setStatus(req.status());
                    return ResponseEntity.<Object>ok(suggestionRepository.save(suggestion));
                })
                .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of("error", "Suggestion nahi mila.")));
    }

    @DeleteMapping("/suggestions/{id}")
    public ResponseEntity<?> deleteSuggestion(@PathVariable Long id, HttpServletRequest request) {
        if (!isAuthenticated(request)) {
            return unauthorized();
        }
        if (!suggestionRepository.existsById(id)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "Suggestion nahi mila."));
        }
        suggestionRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("ok", true));
    }

    @DeleteMapping("/feedback/{id}")
    public ResponseEntity<?> deleteFeedback(@PathVariable Long id, HttpServletRequest request) {
        if (!isAuthenticated(request)) {
            return unauthorized();
        }
        if (!feedbackRepository.existsById(id)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "Feedback nahi mila."));
        }
        feedbackRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("ok", true));
    }

    private boolean isAuthenticated(HttpServletRequest request) {
        return sessionService.isValidSession(extractToken(request));
    }

    private String extractToken(HttpServletRequest request) {
        Cookie[] cookies = request.getCookies();
        if (cookies != null) {
            return Arrays.stream(cookies)
                    .filter(c -> AdminSessionService.COOKIE_NAME.equals(c.getName()))
                    .map(Cookie::getValue)
                    .findFirst()
                    .orElse(null);
        }
        return null;
    }

    private ResponseEntity<Map<String, String>> unauthorized() {
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(Map.of("error", "Admin login zaroori hai."));
    }
}
