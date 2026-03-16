import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TaskService } from './task.service';
import { Task, TaskStatus, TaskRequest } from '../models/task.model';

describe('TaskService', () => {
  let service: TaskService;
  let httpMock: HttpTestingController;

  const mockTask: Task = {
    id: 1,
    title: 'Test tache',
    description: 'Description test',
    status: TaskStatus.EN_COURS
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [TaskService]
    });
    service = TestBed.inject(TaskService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('getAll() should return tasks via GET', () => {
    const mockTasks: Task[] = [
      mockTask,
      { id: 2, title: 'Tache 2', description: '', status: TaskStatus.TERMINE }
    ];

    service.getAll().subscribe(tasks => {
      expect(tasks.length).toBe(2);
      expect(tasks[0].title).toBe('Test tache');
      expect(tasks[1].status).toBe(TaskStatus.TERMINE);
    });

    const req = httpMock.expectOne('/api/tasks');
    expect(req.request.method).toBe('GET');
    req.flush(mockTasks);
  });

  it('getById() should return a single task via GET', () => {
    service.getById(1).subscribe(task => {
      expect(task.id).toBe(1);
      expect(task.title).toBe('Test tache');
    });

    const req = httpMock.expectOne('/api/tasks/1');
    expect(req.request.method).toBe('GET');
    req.flush(mockTask);
  });

  it('create() should send POST with task data', () => {
    const newTask: TaskRequest = { title: 'Nouvelle', description: 'Desc' };

    service.create(newTask).subscribe(task => {
      expect(task.id).toBe(1);
      expect(task.title).toBe('Test tache');
    });

    const req = httpMock.expectOne('/api/tasks');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(newTask);
    req.flush(mockTask);
  });

  it('update() should send PUT with task data', () => {
    const updateData: TaskRequest = { title: 'Modifiee', description: 'Nouvelle desc' };

    service.update(1, updateData).subscribe(task => {
      expect(task).toBeTruthy();
    });

    const req = httpMock.expectOne('/api/tasks/1');
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(updateData);
    req.flush({ ...mockTask, ...updateData });
  });

  it('markComplete() should send PATCH', () => {
    service.markComplete(1).subscribe(task => {
      expect(task.status).toBe(TaskStatus.TERMINE);
    });

    const req = httpMock.expectOne('/api/tasks/1/complete');
    expect(req.request.method).toBe('PATCH');
    req.flush({ ...mockTask, status: TaskStatus.TERMINE });
  });

  it('delete() should send DELETE', () => {
    service.delete(1).subscribe();

    const req = httpMock.expectOne('/api/tasks/1');
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
  });
});
