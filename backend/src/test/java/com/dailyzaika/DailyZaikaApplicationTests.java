package com.dailyzaika;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.jayway.jsonpath.JsonPath;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

@SpringBootTest
@AutoConfigureMockMvc
@TestPropertySource(properties = {
        "spring.datasource.url=jdbc:h2:mem:daily_zaika_test;MODE=MySQL;DB_CLOSE_DELAY=-1",
        "spring.datasource.driver-class-name=org.h2.Driver",
        "spring.datasource.username=sa",
        "spring.datasource.password=",
        "spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.H2Dialect",
        "app.admin.password=test-secret"
})
class DailyZaikaApplicationTests {

    private static final String USER_A = "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa";
    private static final String USER_B = "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb";

    @Autowired
    private MockMvc mockMvc;

    @Test
    void healthEndpointReturnsOk() throws Exception {
        mockMvc.perform(get("/api/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("ok"));
    }

    @Test
    void suggestionCreateIsScopedToSubmitterAndHidesPhone() throws Exception {
        mockMvc.perform(post("/api/suggestions")
                        .header("X-Submitter-Key", USER_A)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Bhumi",
                                  "phone": "9876543210",
                                  "meal": "BREAKFAST",
                                  "dish": "Aloo Poha",
                                  "details": "Extra sev ke saath"
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.dish").value("Aloo Poha"))
                .andExpect(jsonPath("$.votes").value(1))
                .andExpect(jsonPath("$.phone").doesNotExist());

        mockMvc.perform(post("/api/suggestions")
                        .header("X-Submitter-Key", USER_B)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Ravi",
                                  "phone": "9123456780",
                                  "meal": "LUNCH",
                                  "dish": "Bhindi Masala",
                                  "details": ""
                                }
                                """))
                .andExpect(status().isCreated());

        mockMvc.perform(get("/api/suggestions").header("X-Submitter-Key", USER_A))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].dish").value("Aloo Poha"))
                .andExpect(jsonPath("$[0].phone").doesNotExist());

        mockMvc.perform(get("/api/suggestions").header("X-Submitter-Key", USER_B))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].dish").value("Bhindi Masala"));
    }

    @Test
    void publicFeedbackShowsOnlyApprovedReviews() throws Exception {
        mockMvc.perform(post("/api/feedback")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Neha",
                                  "phone": "9988776655",
                                  "rating": 5,
                                  "category": "TASTE",
                                  "comment": "Bahut tasty tha"
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.ok").value(true));

        mockMvc.perform(get("/api/feedback"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(0));

        MvcResult login = mockMvc.perform(post("/api/admin/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                { "password": "test-secret" }
                                """))
                .andExpect(status().isOk())
                .andReturn();

        Cookie session = login.getResponse().getCookie("dz_admin_session");

        String summaryJson = mockMvc.perform(get("/api/admin/summary").cookie(session))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalFeedback").value(1))
                .andReturn()
                .getResponse()
                .getContentAsString();

        int feedbackId = JsonPath.read(summaryJson, "$.feedback[0].id");

        mockMvc.perform(patch("/api/admin/feedback/" + feedbackId + "/status")
                        .cookie(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                { "status": "APPROVED" }
                                """))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/feedback"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].comment").value("Bahut tasty tha"))
                .andExpect(jsonPath("$[0].phone").doesNotExist());
    }

    @Test
    void adminSummaryRequiresLogin() throws Exception {
        mockMvc.perform(get("/api/admin/summary"))
                .andExpect(status().isUnauthorized());
    }
}
