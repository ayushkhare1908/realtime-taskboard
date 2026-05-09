package com.ayush.taskboard.websocket;

import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.*;
import org.springframework.web.socket.handler.TextWebSocketHandler;
import java.io.IOException;
import java.util.concurrent.CopyOnWriteArraySet;

@Component
@RequiredArgsConstructor
@Slf4j
public class TaskWebSocketHandler extends TextWebSocketHandler {

    private final CopyOnWriteArraySet<WebSocketSession> sessions = new CopyOnWriteArraySet<>();
    private final ObjectMapper objectMapper;

    @Override
    public void afterConnectionEstablished(WebSocketSession session) throws IOException {
        sessions.add(session);
        log.info("New WebSocket connection: {} | Total: {}", session.getId(), sessions.size());
        broadcastUserCount();
    }

    @Override
    protected void handleTextMessage(WebSocketSession session, TextMessage message) throws IOException {
        // Broadcast task updates to all connected clients
        broadcastToAll(message.getPayload(), session);
    }

    @Override
    public void afterConnectionClosed(WebSocketSession session, CloseStatus status) throws IOException {
        sessions.remove(session);
        log.info("WebSocket closed: {} | Total: {}", session.getId(), sessions.size());
        broadcastUserCount();
    }

    public void broadcastTaskUpdate(Object update) throws IOException {
        String payload = objectMapper.writeValueAsString(update);
        broadcastToAll(payload, null);
    }

    private void broadcastToAll(String payload, WebSocketSession exclude) {
        sessions.stream()
                .filter(s -> s.isOpen() && !s.equals(exclude))
                .forEach(s -> {
                    try {
                        s.sendMessage(new TextMessage(payload));
                    } catch (IOException e) {
                        log.error("Failed to send message to session {}", s.getId());
                    }
                });
    }

    private void broadcastUserCount() throws IOException {
        String msg = objectMapper.writeValueAsString(
                java.util.Map.of("type", "USER_COUNT", "count", sessions.size())
        );
        sessions.stream().filter(WebSocketSession::isOpen).forEach(s -> {
            try { s.sendMessage(new TextMessage(msg)); }
            catch (IOException e) { log.error("Count broadcast error"); }
        });
    }
}
