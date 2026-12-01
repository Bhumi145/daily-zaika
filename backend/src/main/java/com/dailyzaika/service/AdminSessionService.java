package com.dailyzaika.service;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class AdminSessionService {

    public static final String COOKIE_NAME = "dz_admin_session";
    private static final Duration SESSION_TTL = Duration.ofHours(12);
    private static final Duration RATE_LIMIT_WINDOW = Duration.ofMinutes(15);
    private static final int MAX_FAILED_ATTEMPTS = 8;

    private final String configuredPassword;
    private final SecureRandom secureRandom = new SecureRandom();
    private final Map<String, Instant> sessions = new ConcurrentHashMap<>();
    private final Map<String, AttemptWindow> failedAttempts = new ConcurrentHashMap<>();

    public AdminSessionService(@Value("${app.admin.password:}") String configuredPassword) {
        this.configuredPassword = configuredPassword == null ? "" : configuredPassword.trim();
    }

    public boolean isConfigured() {
        return !configuredPassword.isEmpty();
    }

    public boolean isRateLimited(String clientKey) {
        AttemptWindow window = failedAttempts.get(clientKey);
        if (window == null) {
            return false;
        }
        if (Instant.now().isAfter(window.resetAt)) {
            failedAttempts.remove(clientKey);
            return false;
        }
        return window.count >= MAX_FAILED_ATTEMPTS;
    }

    public boolean verifyPassword(String rawPassword, String clientKey) {
        if (!isConfigured() || rawPassword == null) {
            return false;
        }
        byte[] expected = configuredPassword.getBytes(StandardCharsets.UTF_8);
        byte[] provided = rawPassword.getBytes(StandardCharsets.UTF_8);
        boolean matches = MessageDigest.isEqual(expected, provided);
        if (matches) {
            failedAttempts.remove(clientKey);
            return true;
        }
        recordFailure(clientKey);
        return false;
    }

    public String createSession() {
        cleanupExpiredSessions();
        byte[] randomBytes = new byte[32];
        secureRandom.nextBytes(randomBytes);
        String token = Base64.getUrlEncoder().withoutPadding().encodeToString(randomBytes);
        sessions.put(token, Instant.now().plus(SESSION_TTL));
        return token;
    }

    public boolean isValidSession(String token) {
        if (!isConfigured() || token == null || token.isBlank()) {
            return false;
        }
        Instant expiresAt = sessions.get(token);
        if (expiresAt == null) {
            return false;
        }
        if (Instant.now().isAfter(expiresAt)) {
            sessions.remove(token);
            return false;
        }
        return true;
    }

    public void invalidateSession(String token) {
        if (token != null && !token.isBlank()) {
            sessions.remove(token);
        }
    }

    private void recordFailure(String clientKey) {
        Instant now = Instant.now();
        failedAttempts.compute(clientKey, (k, existing) -> {
            if (existing == null || now.isAfter(existing.resetAt)) {
                return new AttemptWindow(1, now.plus(RATE_LIMIT_WINDOW));
            }
            return new AttemptWindow(existing.count + 1, existing.resetAt);
        });
    }

    private void cleanupExpiredSessions() {
        Instant now = Instant.now();
        sessions.entrySet().removeIf(entry -> now.isAfter(entry.getValue()));
    }

    private record AttemptWindow(int count, Instant resetAt) {}
}
