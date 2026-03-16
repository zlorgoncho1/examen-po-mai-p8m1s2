import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { TaskService } from '../../../core/task.service';
import { TaskRequest } from '../../../models/task.model';

@Component({
  selector: 'app-task-form',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './task-form.component.html',
  styleUrls: ['./task-form.component.scss']
})
export class TaskFormComponent implements OnInit {
  taskRequest: TaskRequest = { title: '', description: '' };
  isEdit = false;
  taskId: number | null = null;
  loading = false;
  loadingTask = false;
  errorMessage = '';
  readonly maxTitleLength = 255;
  readonly maxDescriptionLength = 1000;

  constructor(
    private taskService: TaskService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.isEdit = true;
      this.taskId = Number(idParam);
      this.loadingTask = true;

      this.taskService.getById(this.taskId).subscribe({
        next: (task) => {
          this.taskRequest = { title: task.title, description: task.description };
          this.loadingTask = false;
        },
        error: () => {
          this.loadingTask = false;
          this.router.navigate(['/']);
        }
      });
    }
  }

  onSubmit(): void {
    if (!this.taskRequest.title.trim()) {
      return;
    }

    this.loading = true;
    this.errorMessage = '';

    if (this.isEdit && this.taskId !== null) {
      this.taskService.update(this.taskId, this.taskRequest).subscribe({
        next: () => this.router.navigate(['/']),
        error: () => {
          this.loading = false;
          this.errorMessage = 'Impossible d enregistrer les modifications.';
        }
      });
      return;
    }

    this.taskService.create(this.taskRequest).subscribe({
      next: () => this.router.navigate(['/']),
      error: () => {
        this.loading = false;
        this.errorMessage = 'Impossible de creer la tache.';
      }
    });
  }
}
