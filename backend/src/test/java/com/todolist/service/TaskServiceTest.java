package com.todolist.service;

import com.todolist.dto.TaskRequest;
import com.todolist.dto.TaskResponse;
import com.todolist.entity.Task;
import com.todolist.entity.TaskStatus;
import com.todolist.repository.TaskRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Arrays;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class TaskServiceTest {

    @Mock
    private TaskRepository taskRepository;

    @InjectMocks
    private TaskService taskService;

    private Task task;

    @BeforeEach
    void setUp() {
        task = new Task("Test titre", "Test description");
        task.setId(1L);
        task.setStatus(TaskStatus.A_FAIRE);
    }

    @Test
    void getAllTasks_shouldReturnAllTasks() {
        Task task2 = new Task("Titre 2", "Desc 2");
        task2.setId(2L);
        when(taskRepository.findAll()).thenReturn(Arrays.asList(task, task2));

        List<TaskResponse> result = taskService.getAllTasks();

        assertEquals(2, result.size());
        assertEquals("Test titre", result.get(0).getTitle());
        assertEquals("Titre 2", result.get(1).getTitle());
        verify(taskRepository).findAll();
    }

    @Test
    void getAllTasks_shouldReturnEmptyList() {
        when(taskRepository.findAll()).thenReturn(List.of());

        List<TaskResponse> result = taskService.getAllTasks();

        assertTrue(result.isEmpty());
    }

    @Test
    void getTaskById_shouldReturnTask() {
        when(taskRepository.findById(1L)).thenReturn(Optional.of(task));

        TaskResponse result = taskService.getTaskById(1L);

        assertEquals(1L, result.getId());
        assertEquals("Test titre", result.getTitle());
        assertEquals("Test description", result.getDescription());
        assertEquals(TaskStatus.A_FAIRE, result.getStatus());
    }

    @Test
    void getTaskById_shouldThrowWhenNotFound() {
        when(taskRepository.findById(99L)).thenReturn(Optional.empty());

        RuntimeException exception = assertThrows(RuntimeException.class,
                () -> taskService.getTaskById(99L));

        assertTrue(exception.getMessage().contains("99"));
    }

    @Test
    void createTask_shouldCreateAndReturnTask() {
        TaskRequest request = new TaskRequest("Nouveau", "Description");
        when(taskRepository.save(any(Task.class))).thenAnswer(invocation -> {
            Task saved = invocation.getArgument(0);
            saved.setId(10L);
            return saved;
        });

        TaskResponse result = taskService.createTask(request);

        assertEquals(10L, result.getId());
        assertEquals("Nouveau", result.getTitle());
        assertEquals("Description", result.getDescription());
        assertEquals(TaskStatus.A_FAIRE, result.getStatus());
        verify(taskRepository).save(any(Task.class));
    }

    @Test
    void updateTask_shouldUpdateAndReturnTask() {
        TaskRequest request = new TaskRequest("Modifie", "Nouvelle desc");
        when(taskRepository.findById(1L)).thenReturn(Optional.of(task));
        when(taskRepository.save(any(Task.class))).thenAnswer(i -> i.getArgument(0));

        TaskResponse result = taskService.updateTask(1L, request);

        assertEquals("Modifie", result.getTitle());
        assertEquals("Nouvelle desc", result.getDescription());
        assertEquals(TaskStatus.A_FAIRE, result.getStatus());
    }

    @Test
    void updateTask_shouldThrowWhenNotFound() {
        when(taskRepository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(RuntimeException.class,
                () -> taskService.updateTask(99L, new TaskRequest("t", "d")));
    }

    @Test
    void markAsComplete_shouldSetStatusTermine() {
        when(taskRepository.findById(1L)).thenReturn(Optional.of(task));
        when(taskRepository.save(any(Task.class))).thenAnswer(i -> i.getArgument(0));

        TaskResponse result = taskService.markAsComplete(1L);

        assertEquals(TaskStatus.TERMINE, result.getStatus());
    }

    @Test
    void markAsComplete_shouldThrowWhenNotFound() {
        when(taskRepository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(RuntimeException.class,
                () -> taskService.markAsComplete(99L));
    }

    @Test
    void markAsEnCours_shouldSetStatusEnCours() {
        when(taskRepository.findById(1L)).thenReturn(Optional.of(task));
        when(taskRepository.save(any(Task.class))).thenAnswer(i -> i.getArgument(0));

        TaskResponse result = taskService.markAsEnCours(1L);

        assertEquals(TaskStatus.EN_COURS, result.getStatus());
    }

    @Test
    void markAsEnCours_shouldThrowWhenNotFound() {
        when(taskRepository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(RuntimeException.class,
                () -> taskService.markAsEnCours(99L));
    }

    @Test
    void markAsAFaire_shouldSetStatusAFaire() {
        task.setStatus(TaskStatus.EN_COURS);
        when(taskRepository.findById(1L)).thenReturn(Optional.of(task));
        when(taskRepository.save(any(Task.class))).thenAnswer(i -> i.getArgument(0));

        TaskResponse result = taskService.markAsAFaire(1L);

        assertEquals(TaskStatus.A_FAIRE, result.getStatus());
    }

    @Test
    void markAsAFaire_shouldThrowWhenNotFound() {
        when(taskRepository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(RuntimeException.class,
                () -> taskService.markAsAFaire(99L));
    }

    @Test
    void deleteTask_shouldDeleteWhenExists() {
        when(taskRepository.existsById(1L)).thenReturn(true);

        taskService.deleteTask(1L);

        verify(taskRepository).deleteById(1L);
    }

    @Test
    void deleteTask_shouldThrowWhenNotFound() {
        when(taskRepository.existsById(99L)).thenReturn(false);

        assertThrows(RuntimeException.class,
                () -> taskService.deleteTask(99L));

        verify(taskRepository, never()).deleteById(any());
    }
}
