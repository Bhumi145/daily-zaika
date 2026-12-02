package com.dailyzaika.config;

import com.dailyzaika.service.AdminSessionService;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.util.Arrays;
import java.util.Map;
import java.util.Set;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;

/**
 * Protects admin mutation/data endpoints at the request layer so auth is not
 * dependent on each controller method remembering to check the session.
 */
@Component
public class AdminAuthInterceptor implements HandlerInterceptor {

    private static final Set<String> PUBLIC_ADMIN_PATHS = Set.of(
            "/api/admin/session",
            "/api/admin/login",
            "/api/admin/logout"
    );

    private final AdminSessionService sessionService;
    private final ObjectMapper objectMapper;

    public AdminAuthInterceptor(AdminSessionService sessionService, ObjectMapper objectMapper) {
        this.sessionService = sessionService;
        this.objectMapper = objectMapper;
    }

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler)
            throws Exception {
        if ("OPTIONS".equalsIgnoreCase(request.getMethod())) {
            return true;
        }

        String path = request.getRequestURI();
        if (PUBLIC_ADMIN_PATHS.contains(path)) {
            return true;
        }

        if (sessionService.isValidSession(extractToken(request))) {
            return true;
        }

        response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        objectMapper.writeValue(response.getWriter(), Map.of("error", "Admin login zaroori hai."));
        return false;
    }

    private String extractToken(HttpServletRequest request) {
        Cookie[] cookies = request.getCookies();
        if (cookies == null) {
            return null;
        }
        return Arrays.stream(cookies)
                .filter(c -> AdminSessionService.COOKIE_NAME.equals(c.getName()))
                .map(Cookie::getValue)
                .findFirst()
                .orElse(null);
    }
}
