package com.dailyzaika;

import static org.hamcrest.Matchers.hasItem;
import static org.hamcrest.Matchers.not;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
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
        "spring.datasource.url=jdbc:h2:mem:daily_zaika_menu_workflow;MODE=MySQL;DB_CLOSE_DELAY=-1",
        "spring.datasource.driver-class-name=org.h2.Driver",
        "spring.datasource.username=sa",
        "spring.datasource.password=",
        "spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.H2Dialect",
        "app.admin.password=test-secret"
})
class MenuAndWorkflowTests {

    private static final String USER_A = "cccccccccccccccccccccccccccccccc";

    @Autowired
    private MockMvc mockMvc;

    @Test
    void publicMenuShowsOnlyActiveItems() throws Exception {
        Cookie admin = login();

        MvcResult created = mockMvc.perform(post("/api/admin/menu")
                        .cookie(admin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Active Poha",
                                  "description": "Fresh",
                                  "category": "BREAKFAST",
                                  "active": true,
                                  "displayOrder": 1
                                }
                                """))
                .andExpect(status().isCreated())
                .andReturn();
        int activeId = JsonPath.read(created.getResponse().getContentAsString(), "$.id");

        MvcResult inactive = mockMvc.perform(post("/api/admin/menu")
                        .cookie(admin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Hidden Maggie",
                                  "category": "BREAKFAST",
                                  "active": false,
                                  "displayOrder": 2
                                }
                                """))
                .andExpect(status().isCreated())
                .andReturn();
        int inactiveId = JsonPath.read(inactive.getResponse().getContentAsString(), "$.id");

        mockMvc.perform(get("/api/menu"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.BREAKFAST[*].name", hasItem("Active Poha")))
                .andExpect(jsonPath("$.BREAKFAST[*].name", not(hasItem("Hidden Maggie"))));

        mockMvc.perform(patch("/api/admin/menu/" + inactiveId + "/active")
                        .cookie(admin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                { "active": true }
                                """))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/menu"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.BREAKFAST[*].name", hasItem("Hidden Maggie")));

        mockMvc.perform(delete("/api/admin/menu/" + activeId).cookie(admin))
                .andExpect(status().isOk());
        mockMvc.perform(delete("/api/admin/menu/" + inactiveId).cookie(admin))
                .andExpect(status().isOk());
    }

    @Test
    void unauthenticatedUsersCannotMutateMenu() throws Exception {
        mockMvc.perform(post("/api/admin/menu")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Hack Dish",
                                  "category": "LUNCH"
                                }
                                """))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(put("/api/admin/menu/1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Hack Dish",
                                  "category": "LUNCH",
                                  "active": true,
                                  "displayOrder": 1
                                }
                                """))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(delete("/api/admin/menu/1"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void adminCanPerformMenuCrud() throws Exception {
        Cookie admin = login();

        MvcResult created = mockMvc.perform(post("/api/admin/menu")
                        .cookie(admin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Paneer Bhurji",
                                  "description": "Sunday style",
                                  "category": "SUNDAY_SPECIAL",
                                  "displayOrder": 10,
                                  "imageUrl": "https://example.com/paneer.jpg"
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.name").value("Paneer Bhurji"))
                .andExpect(jsonPath("$.active").value(true))
                .andExpect(jsonPath("$.category").value("SUNDAY_SPECIAL"))
                .andReturn();

        int id = JsonPath.read(created.getResponse().getContentAsString(), "$.id");

        mockMvc.perform(put("/api/admin/menu/" + id)
                        .cookie(admin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Paneer Bhurji Special",
                                  "description": "Updated",
                                  "category": "DINNER",
                                  "active": true,
                                  "displayOrder": 3,
                                  "imageUrl": ""
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Paneer Bhurji Special"))
                .andExpect(jsonPath("$.category").value("DINNER"));

        mockMvc.perform(get("/api/admin/menu").cookie(admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].name", hasItem("Paneer Bhurji Special")));

        mockMvc.perform(patch("/api/admin/menu/" + id + "/active")
                        .cookie(admin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                { "active": false }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.active").value(false));

        mockMvc.perform(delete("/api/admin/menu/" + id).cookie(admin))
                .andExpect(status().isOk());
    }

    @Test
    void pendingReviewsAreHiddenAndOnlyApprovedArePublic() throws Exception {
        mockMvc.perform(post("/api/feedback")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Asha",
                                  "phone": "9000000001",
                                  "rating": 5,
                                  "category": "TASTE",
                                  "comment": "Pending review body"
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.message").value(org.hamcrest.Matchers.containsString("awaiting approval")));

        mockMvc.perform(get("/api/feedback"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].comment", not(hasItem("Pending review body"))));

        Cookie admin = login();
        String summaryJson = mockMvc.perform(get("/api/admin/summary").cookie(admin))
                .andExpect(status().isOk())
                .andReturn()
                .getResponse()
                .getContentAsString();

        int feedbackId = ((java.util.List<Integer>) JsonPath.read(
                summaryJson, "$.feedback[?(@.comment=='Pending review body')].id")).get(0);

        mockMvc.perform(patch("/api/admin/feedback/" + feedbackId + "/status")
                        .cookie(admin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                { "status": "APPROVED" }
                                """))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/feedback"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].comment", hasItem("Pending review body")));

        mockMvc.perform(patch("/api/admin/feedback/" + feedbackId + "/status")
                        .cookie(admin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                { "status": "REJECTED" }
                                """))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/feedback"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].comment", not(hasItem("Pending review body"))));
    }

    @Test
    void adminCanConvertSuggestionToMenuItemOnce() throws Exception {
        mockMvc.perform(post("/api/suggestions")
                        .header("X-Submitter-Key", USER_A)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Ravi",
                                  "phone": "9111111111",
                                  "meal": "BREAKFAST",
                                  "dish": "Besan Chilla",
                                  "details": "Green chutney ke saath"
                                }
                                """))
                .andExpect(status().isCreated());

        Cookie admin = login();
        String summaryJson = mockMvc.perform(get("/api/admin/summary").cookie(admin))
                .andExpect(status().isOk())
                .andReturn()
                .getResponse()
                .getContentAsString();
        int suggestionId = ((java.util.List<Integer>) JsonPath.read(
                summaryJson, "$.suggestions[?(@.dishName=='Besan Chilla')].id")).get(0);

        mockMvc.perform(post("/api/admin/suggestions/" + suggestionId + "/add-to-menu")
                        .cookie(admin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Besan Chilla",
                                  "category": "BREAKFAST",
                                  "description": "Green chutney ke saath",
                                  "imageUrl": ""
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.name").value("Besan Chilla"))
                .andExpect(jsonPath("$.active").value(true))
                .andExpect(jsonPath("$.sourceSuggestionId").value(suggestionId));

        mockMvc.perform(get("/api/menu"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.BREAKFAST[*].name", hasItem("Besan Chilla")));

        mockMvc.perform(get("/api/admin/summary").cookie(admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.suggestions[?(@.id==" + suggestionId + ")].status")
                        .value(hasItem("ADDED")));

        mockMvc.perform(post("/api/admin/suggestions/" + suggestionId + "/add-to-menu")
                        .cookie(admin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Besan Chilla Again",
                                  "category": "BREAKFAST"
                                }
                                """))
                .andExpect(status().isConflict());
    }

    @Test
    void rejectedSuggestionCannotBeAddedToMenu() throws Exception {
        mockMvc.perform(post("/api/suggestions")
                        .header("X-Submitter-Key", USER_A)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Neha",
                                  "phone": "9222222222",
                                  "meal": "LUNCH",
                                  "dish": "Rejected Sabzi",
                                  "details": ""
                                }
                                """))
                .andExpect(status().isCreated());

        Cookie admin = login();
        String summaryJson = mockMvc.perform(get("/api/admin/summary").cookie(admin))
                .andExpect(status().isOk())
                .andReturn()
                .getResponse()
                .getContentAsString();
        int suggestionId = ((java.util.List<Integer>) JsonPath.read(
                summaryJson, "$.suggestions[?(@.dishName=='Rejected Sabzi')].id")).get(0);

        mockMvc.perform(patch("/api/admin/suggestions/" + suggestionId + "/status")
                        .cookie(admin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                { "status": "REJECTED" }
                                """))
                .andExpect(status().isOk());

        mockMvc.perform(post("/api/admin/suggestions/" + suggestionId + "/add-to-menu")
                        .cookie(admin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Rejected Sabzi",
                                  "category": "LUNCH"
                                }
                                """))
                .andExpect(status().isConflict());
    }

    @Test
    void suggestionIsolationAndAdminAuthStillWork() throws Exception {
        mockMvc.perform(get("/api/admin/summary"))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(post("/api/suggestions")
                        .header("X-Submitter-Key", USER_A)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Only Me",
                                  "phone": "9333333333",
                                  "meal": "DINNER",
                                  "dish": "Private Dish",
                                  "details": ""
                                }
                                """))
                .andExpect(status().isCreated());

        mockMvc.perform(get("/api/suggestions").header("X-Submitter-Key", "dddddddddddddddddddddddddddddddd"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].dish", not(hasItem("Private Dish"))));

        mockMvc.perform(get("/api/suggestions").header("X-Submitter-Key", USER_A))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].dish", hasItem("Private Dish")));
    }

    private Cookie login() throws Exception {
        MvcResult login = mockMvc.perform(post("/api/admin/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                { "password": "test-secret" }
                                """))
                .andExpect(status().isOk())
                .andReturn();
        return login.getResponse().getCookie("dz_admin_session");
    }
}
