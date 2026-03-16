import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { TaskService } from '../../../core/task.service';
import { Task, TaskStatus } from '../../../models/task.model';
import { ConfirmModalComponent } from '../../../shared/confirm-modal/confirm-modal.component';

@Component({
  selector: 'app-task-list',
  standalone: true,
  imports: [CommonModule, RouterModule, ConfirmModalComponent],
  templateUrl: './task-list.component.html',
  styleUrls: ['./task-list.component.scss']
})
export class TaskListComponent implements OnInit {
  tasks: Task[] = [];
  loading = true;
  errorMessage = '';
  actionErrorMessage = '';
  showDeleteModal = false;
  taskToDeleteId: number | null = null;
  draggedTaskId: number | null = null;
  dragOverColumn: string | null = null;

  constructor(private taskService: TaskService) {}

  ngOnInit(): void {
    this.loadTasks();
  }

  loadTasks(): void {
    this.loading = true;
    this.errorMessage = '';
    this.actionErrorMessage = '';

    this.taskService.getAll().subscribe({
      next: (tasks) => {
        this.tasks = tasks;
        this.loading = false;
      },
      error: () => {
        this.errorMessage = 'Impossible de charger les taches.';
        this.loading = false;
      }
    });
  }

  get aFaireTasks(): Task[] {
    return this.tasks.filter(t => t.status === TaskStatus.A_FAIRE);
  }

  get enCoursTasks(): Task[] {
    return this.tasks.filter(t => t.status === TaskStatus.EN_COURS);
  }

  get termineTasks(): Task[] {
    return this.tasks.filter(t => t.status === TaskStatus.TERMINE);
  }

  markComplete(id: number): void {
    this.actionErrorMessage = '';
    this.taskService.markComplete(id).subscribe({
      next: () => this.loadTasks(),
      error: () => {
        this.actionErrorMessage = 'Impossible de terminer cette tache.';
      }
    });
  }

  markEnCours(id: number): void {
    this.actionErrorMessage = '';
    this.taskService.markEnCours(id).subscribe({
      next: () => this.loadTasks(),
      error: () => {
        this.actionErrorMessage = 'Impossible de reouvrir cette tache.';
      }
    });
  }

  markAFaire(id: number): void {
    this.actionErrorMessage = '';
    this.taskService.markAFaire(id).subscribe({
      next: () => this.loadTasks(),
      error: () => {
        this.actionErrorMessage = 'Impossible de deplacer cette tache.';
      }
    });
  }

  deleteTask(id: number): void {
    this.taskToDeleteId = id;
    this.showDeleteModal = true;
  }

  confirmDelete(): void {
    if (this.taskToDeleteId === null) return;

    this.actionErrorMessage = '';
    const id = this.taskToDeleteId;
    this.showDeleteModal = false;
    this.taskToDeleteId = null;

    this.taskService.delete(id).subscribe({
      next: () => this.loadTasks(),
      error: () => {
        this.actionErrorMessage = 'Impossible de supprimer cette tache.';
      }
    });
  }

  cancelDelete(): void {
    this.showDeleteModal = false;
    this.taskToDeleteId = null;
  }

  isTermine(task: Task): boolean {
    return task.status === TaskStatus.TERMINE;
  }

  getTaskDescription(task: Task): string {
    return task.description?.trim() || 'Aucune description.';
  }

  get summary(): string {
    const todoCount = this.aFaireTasks.length;
    const inProgressCount = this.enCoursTasks.length;
    const completedCount = this.termineTasks.length;
    return `${this.tasks.length} tache(s) au total, ${todoCount} a faire, ${inProgressCount} en cours, ${completedCount} terminee(s).`;
  }

  trackByTaskId(_: number, task: Task): number {
    return task.id;
  }

  // Drag & Drop
  onDragStart(event: DragEvent, taskId: number): void {
    this.draggedTaskId = taskId;
    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = 'move';
      event.dataTransfer.setData('text/plain', String(taskId));
    }
  }

  onDragEnd(): void {
    this.draggedTaskId = null;
    this.dragOverColumn = null;
  }

  onDragOver(event: DragEvent, column: string): void {
    event.preventDefault();
    if (event.dataTransfer) {
      event.dataTransfer.dropEffect = 'move';
    }
    this.dragOverColumn = column;
  }

  onDragLeave(event: DragEvent, column: string): void {
    const target = event.currentTarget as HTMLElement;
    const related = event.relatedTarget as HTMLElement | null;
    if (!related || !target.contains(related)) {
      if (this.dragOverColumn === column) {
        this.dragOverColumn = null;
      }
    }
  }

  onDrop(event: DragEvent, targetStatus: string): void {
    event.preventDefault();
    this.dragOverColumn = null;

    if (this.draggedTaskId === null) return;

    const task = this.tasks.find(t => t.id === this.draggedTaskId);
    if (!task) return;

    if (targetStatus === 'A_FAIRE' && task.status !== TaskStatus.A_FAIRE) {
      this.markAFaire(task.id);
    } else if (targetStatus === 'EN_COURS' && task.status !== TaskStatus.EN_COURS) {
      this.markEnCours(task.id);
    } else if (targetStatus === 'TERMINE' && task.status !== TaskStatus.TERMINE) {
      this.markComplete(task.id);
    }

    this.draggedTaskId = null;
  }
}
