package com.dailyzaika.controller;

import com.dailyzaika.dto.AddSuggestionToMenuRequest;
import com.dailyzaika.dto.AdminLoginRequest;
import com.dailyzaika.dto.AdminSummaryResponse;
import com.dailyzaika.dto.CreateMenuItemRequest;
import com.dailyzaika.dto.MenuItemResponse;
import com.dailyzaika.dto.UpdateFeedbackStatusRequest;
import com.dailyzaika.dto.UpdateMenuActiveRequest;
import com.dailyzaika.dto.UpdateMenuItemRequest;
import com.dailyzaika.dto.UpdateStatusRequest;
import com.dailyzaika.model.CustomerFeedback;
import com.dailyzaika.model.DishSuggestion;
import com.dailyzaika.model.FeedbackStatus;
import com.dailyzaika.model.MealType;
import com.dailyzaika.repository.CustomerFeedbackRepository;
import com.dailyzaika.repository.DishSuggestionRepository;
import com.dailyzaika.service.AdminSessionService;
import com.dailyzaika.service.MenuService;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import java.time.Duration;
import java.util.Arrays;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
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
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private static final Logger log = LoggerFactory.getLogger(AdminController.class);

    private final AdminSessionService sessionService;
    private final DishSuggestionRepository suggestionRepository;
    private final CustomerFeedbackRepository feedbackRepository;
    private final MenuService menuService;
    private final boolean secureCookie;

    public AdminController(
            AdminSessionService sessionService,
            DishSuggestionRepository suggestionRepository,
            CustomerFeedbackRepository feedbackRepository,
            MenuService menuService,
            @Value("${app.cookie.secure:false}") boolean secureCookie) {
        this.sessionService = sessionService;
        this.suggestionRepository = suggestionRepository;
        this.feedbackRepository = feedbackRepository;
        this.menuService = menuService;
        this.secureCookie = secureCookie;
    }

    @GetMapping("/session")
    public Map<String, Object> sessionStatus(HttpServletRequest request) {
        return Map.of(
                "configured", sessionService.isConfigured(),
                "authenticated", sessionService.isValidSession(extractToken(request))
        );
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody AdminLoginRequest body, HttpServletRequest request) {
        if (!sessionService.isConfigured()) {
            log.warn("Admin login attempted while ADMIN_PASSWORD is not configured");
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
                    .body(Map.of("error", "Admin login is temporarily unavailable. Please try again later."));
        }
        String clientKey = request.getRemoteAddr() == null ? "unknown" : request.getRemoteAddr();
        if (sessionService.isRateLimited(clientKey)) {
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS)
                    .body(Map.of("error", "Too many failed attempts. Please try again later."));
        }
        if (!sessionService.verifyPassword(body.password(), clientKey)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Incorrect password."));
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
    public ResponseEntity<?> summary() {
        List<DishSuggestion> suggestions = suggestionRepository.findAllByOrderByCreatedAtDesc();
        List<CustomerFeedback> feedback = feedbackRepository.findAllByOrderByCreatedAtDesc();

        int totalVotes = suggestions.stream().mapToInt(DishSuggestion::getVotes).sum();
        List<CustomerFeedback> approvedFeedback = feedback.stream()
                .filter(f -> f.getStatus() == FeedbackStatus.APPROVED)
                .toList();
        Double averageRating = approvedFeedback.isEmpty()
                ? null
                : Math.round(approvedFeedback.stream().mapToInt(CustomerFeedback::getRating).average().orElse(0.0) * 10.0)
                        / 10.0;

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
            @Valid @RequestBody UpdateStatusRequest req) {
        if (req.status() == com.dailyzaika.model.SuggestionStatus.ADDED) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", "Use Add to Menu to convert a suggestion into a menu item."));
        }
        return suggestionRepository.findById(id)
                .map(suggestion -> {
                    if (suggestion.getStatus() == com.dailyzaika.model.SuggestionStatus.ADDED) {
                        return ResponseEntity.<Object>status(HttpStatus.CONFLICT)
                                .body(Map.of("error", "This suggestion is already on the menu."));
                    }
                    suggestion.setStatus(req.status());
                    return ResponseEntity.<Object>ok(suggestionRepository.save(suggestion));
                })
                .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of("error", "Suggestion not found.")));
    }

    @DeleteMapping("/suggestions/{id}")
    public ResponseEntity<?> deleteSuggestion(@PathVariable Long id) {
        if (!suggestionRepository.existsById(id)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "Suggestion not found."));
        }
        suggestionRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("ok", true));
    }

    @PatchMapping("/feedback/{id}/status")
    public ResponseEntity<?> updateFeedbackStatus(
            @PathVariable Long id,
            @Valid @RequestBody UpdateFeedbackStatusRequest req) {
        return feedbackRepository.findById(id)
                .map(feedback -> {
                    feedback.setStatus(req.status());
                    return ResponseEntity.<Object>ok(feedbackRepository.save(feedback));
                })
                .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of("error", "Feedback not found.")));
    }

    @DeleteMapping("/feedback/{id}")
    public ResponseEntity<?> deleteFeedback(@PathVariable Long id) {
        if (!feedbackRepository.existsById(id)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "Feedback not found."));
        }
        feedbackRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("ok", true));
    }

    @GetMapping("/menu")
    public List<MenuItemResponse> listMenu() {
        return menuService.listAdminMenu();
    }

    @PostMapping("/menu")
    public ResponseEntity<MenuItemResponse> createMenuItem(@Valid @RequestBody CreateMenuItemRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(menuService.create(req));
    }

    @PutMapping("/menu/{id}")
    public MenuItemResponse updateMenuItem(
            @PathVariable Long id,
            @Valid @RequestBody UpdateMenuItemRequest req) {
        return menuService.update(id, req);
    }

    @PatchMapping("/menu/{id}/active")
    public MenuItemResponse setMenuItemActive(
            @PathVariable Long id,
            @Valid @RequestBody UpdateMenuActiveRequest req) {
        return menuService.setActive(id, Boolean.TRUE.equals(req.active()));
    }

    @DeleteMapping("/menu/{id}")
    public ResponseEntity<?> deleteMenuItem(@PathVariable Long id) {
        menuService.delete(id);
        return ResponseEntity.ok(Map.of("ok", true));
    }

    @PostMapping("/suggestions/{id}/add-to-menu")
    public ResponseEntity<MenuItemResponse> addSuggestionToMenu(
            @PathVariable Long id,
            @Valid @RequestBody AddSuggestionToMenuRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(menuService.addSuggestionToMenu(id, req));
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
}
