package com.campuscore;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class CampusCoreIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    private final ObjectMapper objectMapper = new ObjectMapper();

    private String loginAndGetToken(String username, String password) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"" + username + "\",\"password\":\"" + password + "\"}"))
                .andExpect(status().isOk())
                .andReturn();
        JsonNode json = objectMapper.readTree(result.getResponse().getContentAsString());
        return json.get("token").asText();
    }

    @Test
    void healthAndAuthRoleIsolationWork() throws Exception {
        mockMvc.perform(get("/api/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("UP"));

        mockMvc.perform(get("/api/dashboard/student"))
                .andExpect(status().isUnauthorized());

        String studentToken = loginAndGetToken("student1", "student123");
        mockMvc.perform(get("/api/dashboard/student")
                        .header("Authorization", "Bearer " + studentToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.profile.usn").value("1BG25CS001"))
                .andExpect(jsonPath("$.stats.sgpa").isNumber());

        mockMvc.perform(get("/api/dashboard/admin")
                        .header("Authorization", "Bearer " + studentToken))
                .andExpect(status().isForbidden());
    }

    @Test
    void persistentTokenRevocationOnLogoutAndPasswordChange() throws Exception {
        String s2Token = loginAndGetToken("student2", "student123");
        mockMvc.perform(post("/api/auth/logout")
                        .header("Authorization", "Bearer " + s2Token))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/auth/me")
                        .header("Authorization", "Bearer " + s2Token))
                .andExpect(status().isUnauthorized());

        String freshToken = loginAndGetToken("student2", "student123");
        MvcResult cpRes = mockMvc.perform(post("/api/auth/change-password")
                        .header("Authorization", "Bearer " + freshToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"currentPassword\":\"student123\",\"newPassword\":\"newpass123\"}"))
                .andExpect(status().isOk())
                .andReturn();
        String rotatedToken = objectMapper.readTree(cpRes.getResponse().getContentAsString()).get("token").asText();

        mockMvc.perform(get("/api/auth/me")
                        .header("Authorization", "Bearer " + freshToken))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(get("/api/auth/me")
                        .header("Authorization", "Bearer " + rotatedToken))
                .andExpect(status().isOk());

        // Restore original password
        mockMvc.perform(post("/api/auth/change-password")
                        .header("Authorization", "Bearer " + rotatedToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"currentPassword\":\"newpass123\",\"newPassword\":\"student123\"}"))
                .andExpect(status().isOk());
    }

    @Test
    void attendanceMarksAndTimetableConflictChecks() throws Exception {
        String studentToken = loginAndGetToken("student1", "student123");
        mockMvc.perform(get("/api/attendance/student")
                        .header("Authorization", "Bearer " + studentToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.subjectSummary", hasSize(greaterThanOrEqualTo(5))));

        mockMvc.perform(get("/api/marks/student")
                        .header("Authorization", "Bearer " + studentToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.sgpa").isNumber())
                .andExpect(jsonPath("$.totalCredits").value(greaterThan(0)));

        String adminToken = loginAndGetToken("admin", "admin123");
        // Conflict with seeded Monday 09:00-11:00 Lab-204
        mockMvc.perform(post("/api/timetable")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"subjectId\":1,\"facultyId\":1,\"semester\":3,\"section\":\"A\",\"dayOfWeek\":\"MONDAY\",\"startTime\":\"09:30\",\"endTime\":\"10:30\",\"classroom\":\"Lab-204\"}"))
                .andExpect(status().isConflict());
    }

    @Test
    void leaveWorkflowAndStudyResourcesWork() throws Exception {
        String studentToken = loginAndGetToken("student1", "student123");
        String facultyToken = loginAndGetToken("faculty1", "faculty123");

        MvcResult created = mockMvc.perform(post("/api/leaves")
                        .header("Authorization", "Bearer " + studentToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"type\":\"ON_DUTY\",\"startDate\":\"2026-12-20\",\"endDate\":\"2026-12-21\",\"reason\":\"Hackathon finals\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("PENDING"))
                .andReturn();
        long leaveId = objectMapper.readTree(created.getResponse().getContentAsString()).get("id").asLong();

        mockMvc.perform(post("/api/leaves/" + leaveId + "/review")
                        .header("Authorization", "Bearer " + facultyToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"APPROVED\",\"remarks\":\"Good luck!\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("APPROVED"));

        mockMvc.perform(get("/api/resources")
                        .header("Authorization", "Bearer " + studentToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(greaterThanOrEqualTo(3))));
    }

    @Test
    void assignmentUploadIsolationAndJavaSandboxRunner() throws Exception {
        String student1Token = loginAndGetToken("student1", "student123");
        String student2Token = loginAndGetToken("student2", "student123");

        MockMultipartFile file = new MockMultipartFile(
                "file", "Solution.java", "text/plain", "class Solution { public static void main(String[] a) {} }".getBytes());
        MvcResult subRes = mockMvc.perform(multipart("/api/assignments/1/submit")
                        .file(file)
                        .param("answerText", "Implemented custom exceptions")
                        .header("Authorization", "Bearer " + student1Token))
                .andExpect(status().isOk())
                .andReturn();
        long subId = objectMapper.readTree(subRes.getResponse().getContentAsString()).get("submissionId").asLong();

        mockMvc.perform(get("/api/assignments/submissions/" + subId + "/file")
                        .header("Authorization", "Bearer " + student2Token))
                .andExpect(status().isForbidden());

        // Live Java 27 Sandbox compilation and execution
        String javaCode = "public class HelloLab { public static void main(String[] args) { System.out.println(\"Hello Java 27!\"); } }";
        mockMvc.perform(post("/api/javalab/run")
                        .header("Authorization", "Bearer " + student1Token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(java.util.Map.of("code", javaCode, "stdin", ""))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.compiled").value(true))
                .andExpect(jsonPath("$.exitCode").value(0))
                .andExpect(jsonPath("$.stdout", containsString("Hello Java 27!")));

        // Sandbox policy enforcement
        String unsafeCode = "public class Bad { public static void main(String[] a) throws Exception { Runtime.getRuntime().exec(\"calc\"); } }";
        mockMvc.perform(post("/api/javalab/run")
                        .header("Authorization", "Bearer " + student1Token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(java.util.Map.of("code", unsafeCode, "stdin", ""))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.compiled").value(false))
                .andExpect(jsonPath("$.stderr", containsString("Sandbox policy blocked")));

        // Live ERP Streams & JDBC Schema Demos
        mockMvc.perform(get("/api/javalab/streams-erp-demo")
                        .header("Authorization", "Bearer " + student1Token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalRecords").value(greaterThan(0)));

        mockMvc.perform(get("/api/javalab/jdbc-schema-demo")
                        .header("Authorization", "Bearer " + student1Token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.tables", hasSize(greaterThan(5))));
    }
}
