import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { of } from 'rxjs';
import { TaskListComponent } from './task-list.component';
import { TaskService } from '../../../core/task.service';
import { Task, TaskStatus } from '../../../models/task.model';

describe('TaskListComponent', () => {
  let component: TaskListComponent;
  let fixture: ComponentFixture<TaskListComponent>;
  let taskService: jasmine.SpyObj<TaskService>;

  const mockTasks: Task[] = [
    { id: 1, title: 'Tache 1', description: 'Desc 1', status: TaskStatus.EN_COURS },
    { id: 2, title: 'Tache 2', description: 'Desc 2', status: TaskStatus.TERMINE }
  ];

  beforeEach(async () => {
    const spy = jasmine.createSpyObj('TaskService', ['getAll', 'markComplete', 'markEnCours', 'delete']);
    spy.getAll.and.returnValue(of(mockTasks));
    spy.markComplete.and.returnValue(of({ ...mockTasks[0], status: TaskStatus.TERMINE }));
    spy.markEnCours.and.returnValue(of({ ...mockTasks[1], status: TaskStatus.EN_COURS }));
    spy.delete.and.returnValue(of(void 0));

    await TestBed.configureTestingModule({
      imports: [TaskListComponent, HttpClientTestingModule, RouterTestingModule],
      providers: [{ provide: TaskService, useValue: spy }]
    }).compileComponents();

    taskService = TestBed.inject(TaskService) as jasmine.SpyObj<TaskService>;
    fixture = TestBed.createComponent(TaskListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load tasks on init', () => {
    expect(taskService.getAll).toHaveBeenCalled();
    expect(component.tasks.length).toBe(2);
    expect(component.loading).toBeFalse();
  });

  it('should split tasks into en cours and termine columns', () => {
    expect(component.enCoursTasks.length).toBe(1);
    expect(component.termineTasks.length).toBe(1);
    expect(component.enCoursTasks[0].id).toBe(1);
    expect(component.termineTasks[0].id).toBe(2);
  });

  it('should return default description when empty', () => {
    const task: Task = { id: 3, title: 'Test', description: '', status: TaskStatus.EN_COURS };
    expect(component.getTaskDescription(task)).toBe('Aucune description.');
  });

  it('should compute summary text', () => {
    expect(component.summary).toBe('2 tache(s) au total, 1 en cours, 1 terminee(s).');
  });

  it('should call markComplete and reload tasks', () => {
    component.markComplete(1);
    expect(taskService.markComplete).toHaveBeenCalledWith(1);
    expect(taskService.getAll).toHaveBeenCalledTimes(2);
  });

  it('should call markEnCours and reload tasks', () => {
    component.markEnCours(2);
    expect(taskService.markEnCours).toHaveBeenCalledWith(2);
    expect(taskService.getAll).toHaveBeenCalledTimes(2);
  });

  it('should show delete modal when deleteTask is called', () => {
    component.deleteTask(1);
    expect(component.showDeleteModal).toBeTrue();
    expect(component.taskToDeleteId).toBe(1);
    expect(taskService.delete).not.toHaveBeenCalled();
  });

  it('should call delete and reload tasks on confirmDelete', () => {
    component.deleteTask(1);
    component.confirmDelete();
    expect(taskService.delete).toHaveBeenCalledWith(1);
    expect(taskService.getAll).toHaveBeenCalledTimes(2);
    expect(component.showDeleteModal).toBeFalse();
    expect(component.taskToDeleteId).toBeNull();
  });

  it('should hide modal and not delete on cancelDelete', () => {
    component.deleteTask(1);
    component.cancelDelete();
    expect(taskService.delete).not.toHaveBeenCalled();
    expect(component.showDeleteModal).toBeFalse();
    expect(component.taskToDeleteId).toBeNull();
  });

  it('should set draggedTaskId on drag start', () => {
    const event = new DragEvent('dragstart', { dataTransfer: new DataTransfer() });
    component.onDragStart(event, 1);
    expect(component.draggedTaskId).toBe(1);
  });

  it('should reset drag state on drag end', () => {
    component.draggedTaskId = 1;
    component.dragOverColumn = 'TERMINE';
    component.onDragEnd();
    expect(component.draggedTaskId).toBeNull();
    expect(component.dragOverColumn).toBeNull();
  });

  it('should call markComplete when dropping en cours task on termine column', () => {
    component.draggedTaskId = 1;
    const event = new DragEvent('drop');
    event.preventDefault();
    component.onDrop(event, 'TERMINE');
    expect(taskService.markComplete).toHaveBeenCalledWith(1);
  });

  it('should call markEnCours when dropping termine task on en cours column', () => {
    component.draggedTaskId = 2;
    const event = new DragEvent('drop');
    event.preventDefault();
    component.onDrop(event, 'EN_COURS');
    expect(taskService.markEnCours).toHaveBeenCalledWith(2);
  });

  it('should show empty state when no task exists', () => {
    taskService.getAll.and.returnValue(of([]));
    component.loadTasks();
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.empty-state')).toBeTruthy();
  });

  it('should display kanban columns when tasks exist', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    const columns = compiled.querySelectorAll('.kanban-column');
    expect(columns.length).toBe(2);
  });

  it('should trackByTaskId return task id', () => {
    expect(component.trackByTaskId(0, mockTasks[0])).toBe(1);
  });
});
