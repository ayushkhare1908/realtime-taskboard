import { Component, OnInit, OnDestroy } from '@angular/core';
import { TaskService } from '../services/task.service';
import { WebSocketService } from '../services/websocket.service';
import { Task, TaskStatus } from '../models/task.model';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-task-board',
  template: `
    <div class="board-header">
      <h1>Task Board</h1>
      <div class="board-meta">
        <span class="live-badge">● LIVE</span>
        <span>{{ connectedUsers }} users online</span>
        <button class="btn-primary" (click)="openCreateDialog()">+ New Task</button>
      </div>
    </div>

    <div class="board-columns">
      <div class="column" *ngFor="let col of columns">
        <div class="column-header">
          <h3>{{ col.label }}</h3>
          <span class="count-badge">{{ getTasksByStatus(col.status).length }}</span>
        </div>
        <div class="task-list"
             (dragover)="onDragOver($event)"
             (drop)="onDrop($event, col.status)">
          <div class="task-card"
               *ngFor="let task of getTasksByStatus(col.status)"
               [class]="'priority-' + task.priority.toLowerCase()"
               draggable="true"
               (dragstart)="onDragStart($event, task)"
               (click)="openTask(task)">
            <div class="task-top">
              <span class="priority-badge">{{ task.priority }}</span>
              <span class="task-id">#{{ task.id }}</span>
            </div>
            <h4>{{ task.title }}</h4>
            <p>{{ task.description | slice:0:80 }}{{ task.description.length > 80 ? '...' : '' }}</p>
            <div class="task-footer">
              <span class="assignee">{{ task.assignee }}</span>
              <span class="due-date" [class.overdue]="isOverdue(task)">
                {{ task.dueDate | date:'MMM d' }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <app-task-dialog *ngIf="showDialog"
                     [task]="selectedTask"
                     (save)="saveTask($event)"
                     (close)="closeDialog()">
    </app-task-dialog>
  `,
  styleUrls: ['./task-board.component.scss']
})
export class TaskBoardComponent implements OnInit, OnDestroy {

  tasks: Task[] = [];
  connectedUsers = 0;
  showDialog = false;
  selectedTask: Task | null = null;
  draggedTask: Task | null = null;
  private subs: Subscription[] = [];

  columns = [
    { label: 'To Do', status: TaskStatus.TODO },
    { label: 'In Progress', status: TaskStatus.IN_PROGRESS },
    { label: 'In Review', status: TaskStatus.IN_REVIEW },
    { label: 'Done', status: TaskStatus.DONE }
  ];

  constructor(
    private taskService: TaskService,
    private wsService: WebSocketService
  ) {}

  ngOnInit(): void {
    this.loadTasks();
    this.connectWebSocket();
  }

  loadTasks(): void {
    this.subs.push(
      this.taskService.getAllTasks().subscribe(tasks => this.tasks = tasks)
    );
  }

  connectWebSocket(): void {
    this.wsService.connect();

    this.subs.push(
      this.wsService.onTaskUpdate().subscribe(update => {
        if (update.type === 'TASK_CREATED') {
          this.tasks.push(update.task);
        } else if (update.type === 'TASK_UPDATED') {
          const idx = this.tasks.findIndex(t => t.id === update.task.id);
          if (idx !== -1) this.tasks[idx] = update.task;
        } else if (update.type === 'TASK_DELETED') {
          this.tasks = this.tasks.filter(t => t.id !== update.taskId);
        }
      }),
      this.wsService.onUserCount().subscribe(count => this.connectedUsers = count)
    );
  }

  getTasksByStatus(status: TaskStatus): Task[] {
    return this.tasks.filter(t => t.status === status);
  }

  onDragStart(event: DragEvent, task: Task): void {
    this.draggedTask = task;
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
  }

  onDrop(event: DragEvent, newStatus: TaskStatus): void {
    event.preventDefault();
    if (this.draggedTask && this.draggedTask.status !== newStatus) {
      const updated = { ...this.draggedTask, status: newStatus };
      this.taskService.updateTask(updated).subscribe();
      this.wsService.sendTaskUpdate({ type: 'TASK_UPDATED', task: updated });
    }
    this.draggedTask = null;
  }

  isOverdue(task: Task): boolean {
    return new Date(task.dueDate) < new Date() && task.status !== TaskStatus.DONE;
  }

  openCreateDialog(): void {
    this.selectedTask = null;
    this.showDialog = true;
  }

  openTask(task: Task): void {
    this.selectedTask = task;
    this.showDialog = true;
  }

  saveTask(task: Task): void {
    if (task.id) {
      this.taskService.updateTask(task).subscribe();
    } else {
      this.taskService.createTask(task).subscribe();
    }
    this.closeDialog();
  }

  closeDialog(): void {
    this.showDialog = false;
    this.selectedTask = null;
  }

  ngOnDestroy(): void {
    this.subs.forEach(s => s.unsubscribe());
    this.wsService.disconnect();
  }
}
