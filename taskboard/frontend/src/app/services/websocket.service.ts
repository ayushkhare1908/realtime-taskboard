import { Injectable } from '@angular/core';
import { Subject, Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class WebSocketService {

  private socket!: WebSocket;
  private taskUpdate$ = new Subject<any>();
  private userCount$ = new Subject<number>();

  connect(): void {
    this.socket = new WebSocket(`${environment.wsUrl}/ws/tasks`);

    this.socket.onmessage = (event) => {
      const message = JSON.parse(event.data);
      if (message.type === 'USER_COUNT') {
        this.userCount$.next(message.count);
      } else {
        this.taskUpdate$.next(message);
      }
    };

    this.socket.onopen = () => console.log('WebSocket connected');
    this.socket.onclose = () => setTimeout(() => this.connect(), 3000);
  }

  sendTaskUpdate(update: any): void {
    if (this.socket?.readyState === WebSocket.OPEN) {
      this.socket.send(JSON.stringify(update));
    }
  }

  onTaskUpdate(): Observable<any> {
    return this.taskUpdate$.asObservable();
  }

  onUserCount(): Observable<number> {
    return this.userCount$.asObservable();
  }

  disconnect(): void {
    this.socket?.close();
  }
}
