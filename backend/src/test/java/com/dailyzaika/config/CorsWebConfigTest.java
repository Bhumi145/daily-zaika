package com.dailyzaika.config;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.Arrays;
import java.util.Locale;
import java.util.Set;
import java.util.stream.Collectors;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

@SpringBootTest
@AutoConfigureMockMvc
@TestPropertySource(properties = {
        "spring.datasource.url=jdbc:h2:mem:daily_zaika_cors_test;MODE=MySQL;DB_CLOSE_DELAY=-1",
        "spring.datasource.driver-class-name=org.h2.Driver",
        "spring.datasource.username=sa",
        "spring.datasource.password=",
        "spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.H2Dialect",
        "app.admin.password=test-secret",
        "app.cors.allowed-origins=http://localhost:5173,https://daily-zaika.vercel.app"
})
class CorsWebConfigTest {

    private static final String PRODUCTION_ORIGIN = "https://daily-zaika.vercel.app";
    private static final String LOCAL_ORIGIN = "http://localhost:5173";

    @Autowired
    private MockMvc mockMvc;

    @Test
    void preflightFromProductionAllowsSubmitterKeyAndCredentials() throws Exception {
        MvcResult result = mockMvc.perform(options("/api/suggestions")
                        .header("Origin", PRODUCTION_ORIGIN)
                        .header("Access-Control-Request-Method", "POST")
                        .header("Access-Control-Request-Headers",
                                "content-type,authorization,x-submitter-key"))
                .andExpect(status().isOk())
                .andExpect(header().string("Access-Control-Allow-Origin", PRODUCTION_ORIGIN))
                .andExpect(header().string("Access-Control-Allow-Credentials", "true"))
                .andReturn();

        Set<String> allowedHeaders = parseHeaderList(
                result.getResponse().getHeader("Access-Control-Allow-Headers"));
        assertThat(allowedHeaders)
                .contains("content-type", "authorization", "x-submitter-key");

        Set<String> allowedMethods = parseHeaderList(
                result.getResponse().getHeader("Access-Control-Allow-Methods"));
        assertThat(allowedMethods)
                .contains("get", "post", "put", "patch", "delete", "options");
    }

    @Test
    void preflightFromLocalDevOriginIsAllowed() throws Exception {
        mockMvc.perform(options("/api/suggestions")
                        .header("Origin", LOCAL_ORIGIN)
                        .header("Access-Control-Request-Method", "GET")
                        .header("Access-Control-Request-Headers", "x-submitter-key"))
                .andExpect(status().isOk())
                .andExpect(header().string("Access-Control-Allow-Origin", LOCAL_ORIGIN))
                .andExpect(header().string("Access-Control-Allow-Credentials", "true"));
    }

    @Test
    void preflightFromUnknownOriginIsRejected() throws Exception {
        mockMvc.perform(options("/api/suggestions")
                        .header("Origin", "https://evil.example")
                        .header("Access-Control-Request-Method", "POST")
                        .header("Access-Control-Request-Headers", "x-submitter-key"))
                .andExpect(status().isForbidden())
                .andExpect(header().doesNotExist("Access-Control-Allow-Origin"));
    }

    @Test
    void adminPreflightIsNotBlockedByAuthInterceptor() throws Exception {
        MvcResult result = mockMvc.perform(options("/api/admin/summary")
                        .header("Origin", PRODUCTION_ORIGIN)
                        .header("Access-Control-Request-Method", "GET")
                        .header("Access-Control-Request-Headers", "content-type"))
                .andExpect(status().isOk())
                .andExpect(header().string("Access-Control-Allow-Origin", PRODUCTION_ORIGIN))
                .andExpect(header().string("Access-Control-Allow-Credentials", "true"))
                .andReturn();

        Set<String> allowedHeaders = parseHeaderList(
                result.getResponse().getHeader("Access-Control-Allow-Headers"));
        assertThat(allowedHeaders).contains("content-type");
    }

    private static Set<String> parseHeaderList(String headerValue) {
        assertThat(headerValue).isNotBlank();
        return Arrays.stream(headerValue.split(","))
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .map(s -> s.toLowerCase(Locale.ROOT))
                .collect(Collectors.toSet());
    }
}
