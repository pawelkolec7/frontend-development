import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TaskService } from './services/task';
import { Task } from './models/task.model';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.html'
})
export class App implements OnInit {
  tasks: Task[] = [];
  newTaskTitle: string = '';
  currentFilter: 'all' | 'todo' | 'done' = 'all';

  constructor(
    private taskService: TaskService,
    private cdr: ChangeDetectorRef 
  ) {}

  ngOnInit(): void { 
    this.loadTasks(); 
  }

  loadTasks(): void {
    this.taskService.getTasks().subscribe({
      next: (data) => {
        this.tasks = data;
        this.cdr.detectChanges(); // Błyskawiczne odświeżenie ekranu
      },
      error: (err) => console.error('Błąd pobierania zadań:', err)
    });
  }

  get filteredTasks(): Task[] {
    if (this.currentFilter === 'todo') return this.tasks.filter(t => !t.completed);
    if (this.currentFilter === 'done') return this.tasks.filter(t => t.completed);
    return this.tasks;
  }

  setFilter(filter: 'all' | 'todo' | 'done'): void { 
    this.currentFilter = filter; 
  }

  addTask(): void {
    if (!this.newTaskTitle.trim()) return;
    
    this.taskService.createTask(this.newTaskTitle).subscribe(() => {
      this.newTaskTitle = ''; // Czyścimy pole tekstowe
      this.loadTasks();       // Pobieramy świeżą listę i odświeżamy widok po 1 kliknięciu
    });
  }

  toggleCompletion(task: Task): void {
    const updatedStatus = !task.completed;
    this.taskService.updateTask(task.id, { completed: updatedStatus }).subscribe(() => {
      this.loadTasks(); 
    });
  }

  deleteTask(id: number): void {
    this.taskService.deleteTask(id).subscribe(() => {
      this.loadTasks(); 
    });
  }
}