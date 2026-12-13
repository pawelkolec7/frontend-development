import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Task } from '../models/task.model';

@Injectable({ providedIn: 'root' })
export class TaskService {
  private apiUrl = 'http://127.0.0.1:8000/tasks/';

  constructor(private http: HttpClient) {}

  getTasks(): Observable<Task[]> { return this.http.get<Task[]>(this.apiUrl); }
  createTask(title: string): Observable<Task> { return this.http.post<Task>(this.apiUrl, { title }); }
  updateTask(id: number, updates: Partial<Task>): Observable<Task> { return this.http.patch<Task>(`${this.apiUrl}${id}`, updates); }
  deleteTask(id: number): Observable<any> { return this.http.delete(`${this.apiUrl}${id}`); }
}