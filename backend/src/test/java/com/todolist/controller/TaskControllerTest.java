package com.todolist.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.todolist.dto.TaskRequest;
import com.todolist.dto.TaskResponse;
import com.todolist.entity.TaskStatus;
import com.todolist.service.TaskService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.util.Arrays;
import java.util.List;

import static org.hamcrest.Matchers.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(TaskController.class)
class TaskControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private TaskService taskService;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void getAllTasks_shouldReturn200WithList() throws Exception {
        List<TaskResponse> tasks = Arrays.asList(
                new TaskResponse(1L, "Tache 1", "Desc 1", TaskStatus.EN_COURS),
                new TaskResponse(2L, "Tache 2", "Desc 2", TaskStatus.TERMINE)
        );
        when(taskService.getAllTasks()).thenReturn(tasks);

        mockMvc.perform(get("/api/tasks"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(2)))
                .andExpect(jsonPath("$[0].title").value("Tache 1"))
                .andExpect(jsonPath("$[0].status").value("EN_COURS"))
                .andExpect(jsonPath("$[1].title").value("Tache 2"))
                .andExpect(jsonPath("$[1].status").value("TERMINE"));
    }

    @Test
    void getAllTasks_shouldReturn200WithEmptyList() throws Exception {
        when(taskService.getAllTasks()).thenReturn(List.of());

        mockMvc.perform(get("/api/tasks"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(0)));
    }

    @Test
    void getTaskById_shouldReturn200() throws Exception {
        TaskResponse response = new TaskResponse(1L, "Tache 1", "Desc", TaskStatus.EN_COURS);
        when(taskService.getTaskById(1L)).thenReturn(response);

        mockMvc.perform(get("/api/tasks/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.title").value("Tache 1"))
                .andExpect(jsonPath("$.description").value("Desc"))
                .andExpect(jsonPath("$.status").value("EN_COURS"));
    }

    @Test
    void getTaskById_shouldReturn404WhenNotFound() throws Exception {
        when(taskService.getTaskById(99L)).thenThrow(new RuntimeException("Tâche non trouvée avec l'id : 99"));

        mockMvc.perform(get("/api/tasks/99"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.error").value(containsString("99")));
    }

    @Test
    void createTask_shouldReturn201() throws Exception {
        TaskRequest request = new TaskRequest("Nouvelle tache", "Description");
        TaskResponse response = new TaskResponse(1L, "Nouvelle tache", "Description", TaskStatus.A_FAIRE);
        when(taskService.createTask(any(TaskRequest.class))).thenReturn(response);

        mockMvc.perform(post("/api/tasks")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.title").value("Nouvelle tache"))
                .andExpect(jsonPath("$.status").value("A_FAIRE"));
    }

    @Test
    void createTask_shouldReturn400WhenTitleBlank() throws Exception {
        TaskRequest request = new TaskRequest("", "Description");

        mockMvc.perform(post("/api/tasks")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.title").exists());
    }

    @Test
    void createTask_shouldReturn400WhenTitleNull() throws Exception {
        String json = "{\"description\":\"test\"}";

        mockMvc.perform(post("/api/tasks")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.title").exists());
    }

    @Test
    void updateTask_shouldReturn200() throws Exception {
        TaskRequest request = new TaskRequest("Modifiee", "Nouvelle desc");
        TaskResponse response = new TaskResponse(1L, "Modifiee", "Nouvelle desc", TaskStatus.A_FAIRE);
        when(taskService.updateTask(eq(1L), any(TaskRequest.class))).thenReturn(response);

        mockMvc.perform(put("/api/tasks/1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value("Modifiee"));
    }

    @Test
    void updateTask_shouldReturn400WhenTitleBlank() throws Exception {
        TaskRequest request = new TaskRequest("  ", "desc");

        mockMvc.perform(put("/api/tasks/1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest());
    }

    @Test
    void markAsComplete_shouldReturn200() throws Exception {
        TaskResponse response = new TaskResponse(1L, "Tache", "Desc", TaskStatus.TERMINE);
        when(taskService.markAsComplete(1L)).thenReturn(response);

        mockMvc.perform(patch("/api/tasks/1/complete"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("TERMINE"));
    }

    @Test
    void markAsComplete_shouldReturn404WhenNotFound() throws Exception {
        when(taskService.markAsComplete(99L)).thenThrow(new RuntimeException("Tâche non trouvée avec l'id : 99"));

        mockMvc.perform(patch("/api/tasks/99/complete"))
                .andExpect(status().isNotFound());
    }

    @Test
    void markAsEnCours_shouldReturn200() throws Exception {
        TaskResponse response = new TaskResponse(1L, "Tache", "Desc", TaskStatus.EN_COURS);
        when(taskService.markAsEnCours(1L)).thenReturn(response);

        mockMvc.perform(patch("/api/tasks/1/reopen"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("EN_COURS"));
    }

    @Test
    void markAsEnCours_shouldReturn404WhenNotFound() throws Exception {
        when(taskService.markAsEnCours(99L)).thenThrow(new RuntimeException("Tâche non trouvée avec l'id : 99"));

        mockMvc.perform(patch("/api/tasks/99/reopen"))
                .andExpect(status().isNotFound());
    }

    @Test
    void markAsAFaire_shouldReturn200() throws Exception {
        TaskResponse response = new TaskResponse(1L, "Tache", "Desc", TaskStatus.A_FAIRE);
        when(taskService.markAsAFaire(1L)).thenReturn(response);

        mockMvc.perform(patch("/api/tasks/1/todo"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("A_FAIRE"));
    }

    @Test
    void markAsAFaire_shouldReturn404WhenNotFound() throws Exception {
        when(taskService.markAsAFaire(99L)).thenThrow(new RuntimeException("Tâche non trouvée avec l'id : 99"));

        mockMvc.perform(patch("/api/tasks/99/todo"))
                .andExpect(status().isNotFound());
    }

    @Test
    void updateTask_shouldReturn404WhenNotFound() throws Exception {
        TaskRequest request = new TaskRequest("Modifiee", "desc");
        when(taskService.updateTask(eq(99L), any(TaskRequest.class)))
                .thenThrow(new RuntimeException("Tâche non trouvée avec l'id : 99"));

        mockMvc.perform(put("/api/tasks/99")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isNotFound());
    }

    @Test
    void deleteTask_shouldReturn204() throws Exception {
        doNothing().when(taskService).deleteTask(1L);

        mockMvc.perform(delete("/api/tasks/1"))
                .andExpect(status().isNoContent());

        verify(taskService).deleteTask(1L);
    }

    @Test
    void deleteTask_shouldReturn404WhenNotFound() throws Exception {
        doThrow(new RuntimeException("Tâche non trouvée avec l'id : 99"))
                .when(taskService).deleteTask(99L);

        mockMvc.perform(delete("/api/tasks/99"))
                .andExpect(status().isNotFound());
    }
}
