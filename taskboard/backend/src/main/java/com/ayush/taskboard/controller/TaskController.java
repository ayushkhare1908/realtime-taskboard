package com.ayush.taskboard.controller;

import com.ayush.taskboard.model.Task;
import com.ayush.taskboard.service.TaskService;
import com.ayush.taskboard.websocket.TaskWebSocketHandler;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.io.IOException;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/tasks")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
@Tag(name = "Tasks", description = "Task management with real-time WebSocket sync")
public class TaskController {

    private final TaskService taskService;
    private final TaskWebSocketHandler wsHandler;

    @GetMapping
    @Operation(summary = "Get all tasks")
    public ResponseEntity<List<Task>> getAll(
            @RequestParam(required = false) String assignee,
            @RequestParam(required = false) Task.TaskStatus status) {
        return ResponseEntity.ok(taskService.getTasks(assignee, status));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Task> getById(@PathVariable Long id) {
        return ResponseEntity.ok(taskService.getById(id));
    }

    @PostMapping
    @Operation(summary = "Create task and broadcast to all connected clients")
    public ResponseEntity<Task> create(@Valid @RequestBody Task task) throws IOException {
        Task created = taskService.create(task);
        wsHandler.broadcastTaskUpdate(Map.of("type", "TASK_CREATED", "task", created));
        return ResponseEntity.ok(created);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update task and broadcast to all connected clients")
    public ResponseEntity<Task> update(@PathVariable Long id, @Valid @RequestBody Task task) throws IOException {
        Task updated = taskService.update(id, task);
        wsHandler.broadcastTaskUpdate(Map.of("type", "TASK_UPDATED", "task", updated));
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete task and broadcast to all connected clients")
    public ResponseEntity<Void> delete(@PathVariable Long id) throws IOException {
        taskService.delete(id);
        wsHandler.broadcastTaskUpdate(Map.of("type", "TASK_DELETED", "taskId", id));
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/stats")
    @Operation(summary = "Get board statistics")
    public ResponseEntity<Map<String, Object>> getStats() {
        return ResponseEntity.ok(taskService.getStats());
    }
}
