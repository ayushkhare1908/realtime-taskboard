# Real-Time Task Board

A full-stack Kanban-style task management application with **real-time WebSocket sync** — drag a card on one browser, it moves instantly on all others.

## Live Demo
> Deploy with `docker-compose up` — see instructions below

## Features

- **Real-time sync** — WebSocket broadcasts push task updates instantly to all connected clients
- **Drag & Drop Kanban** — move tasks across columns (To Do → In Progress → In Review → Done)
- **Priority system** — LOW / MEDIUM / HIGH / CRITICAL with colour-coded cards
- **Live user counter** — shows how many users are currently on the board
- **Overdue detection** — past-due tasks are highlighted automatically
- **Full CRUD** — create, edit, assign, and delete tasks
- **REST API** — fully documented with Swagger UI

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Angular 17, TypeScript, RxJS |
| Backend | Java 17, Spring Boot 3 |
| Real-time | WebSocket (Spring WebSocket) |
| Database | PostgreSQL |
| ORM | Spring Data JPA |
| API Docs | Swagger / OpenAPI |
| DevOps | Docker, Docker Compose |

## Quick Start

```bash
git clone https://github.com/ayushkhare1908/realtime-taskboard
cd realtime-taskboard
docker-compose up --build
```

- Frontend: `http://localhost:4200`
- Backend API: `http://localhost:8080`
- Swagger UI: `http://localhost:8080/swagger-ui.html`
- WebSocket: `ws://localhost:8080/ws/tasks`

## Architecture

```
┌─────────────────┐     REST API      ┌──────────────────┐
│  Angular 17     │ ←───────────────→ │  Spring Boot 3   │
│  Frontend       │                   │  Backend         │
│                 │ ←── WebSocket ──→ │                  │
└─────────────────┘   (real-time)     └────────┬─────────┘
                                               │ JPA
                                      ┌────────▼─────────┐
                                      │   PostgreSQL      │
                                      └──────────────────┘
```

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/tasks | Get all tasks (filter by assignee/status) |
| POST | /api/tasks | Create task + broadcast via WebSocket |
| PUT | /api/tasks/{id} | Update task + broadcast via WebSocket |
| DELETE | /api/tasks/{id} | Delete task + broadcast via WebSocket |
| GET | /api/tasks/stats | Board statistics |

## Author
Ayush Khare — [linkedin.com/in/ayush-khare2209](https://linkedin.com/in/ayush-khare2209)
