import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { of } from 'rxjs';
import { TaskFormComponent } from './task-form.component';
import { TaskService } from '../../../core/task.service';
import { TaskStatus } from '../../../models/task.model';

describe('TaskFormComponent', () => {
  let component: TaskFormComponent;
  let fixture: ComponentFixture<TaskFormComponent>;
  let taskService: jasmine.SpyObj<TaskService>;
  let router: Router;

  describe('Create mode', () => {
    beforeEach(async () => {
      const spy = jasmine.createSpyObj('TaskService', ['create', 'update', 'getById']);
      spy.create.and.returnValue(of({ id: 1, title: 'Test', description: '', status: TaskStatus.EN_COURS }));

      await TestBed.configureTestingModule({
        imports: [TaskFormComponent, HttpClientTestingModule, RouterTestingModule],
        providers: [
          { provide: TaskService, useValue: spy },
          { provide: ActivatedRoute, useValue: { snapshot: { paramMap: { get: () => null } } } }
        ]
      }).compileComponents();

      taskService = TestBed.inject(TaskService) as jasmine.SpyObj<TaskService>;
      router = TestBed.inject(Router);
      fixture = TestBed.createComponent(TaskFormComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
    });

    it('should create in create mode', () => {
      expect(component).toBeTruthy();
      expect(component.isEdit).toBeFalse();
      expect(component.taskId).toBeNull();
    });

    it('should display create title', () => {
      const compiled = fixture.nativeElement as HTMLElement;
      expect(compiled.querySelector('h2')?.textContent).toContain('Nouvelle tache');
    });

    it('should have empty form fields', () => {
      expect(component.taskRequest.title).toBe('');
      expect(component.taskRequest.description).toBe('');
    });

    it('should call create on submit', () => {
      spyOn(router, 'navigate');
      component.taskRequest = { title: 'My task', description: 'Desc' };
      component.onSubmit();
      expect(taskService.create).toHaveBeenCalledWith({ title: 'My task', description: 'Desc' });
    });

    it('should not submit with empty title', () => {
      component.taskRequest = { title: '  ', description: '' };
      component.onSubmit();
      expect(taskService.create).not.toHaveBeenCalled();
    });

    it('should disable button when title is empty', () => {
      component.taskRequest.title = '';
      fixture.detectChanges();
      const btn = fixture.nativeElement.querySelector('button[type="submit"]');
      expect(btn.disabled).toBeTrue();
    });
  });

  describe('Edit mode', () => {
    beforeEach(async () => {
      const spy = jasmine.createSpyObj('TaskService', ['create', 'update', 'getById']);
      spy.getById.and.returnValue(of({ id: 5, title: 'Existing', description: 'Existing desc', status: TaskStatus.EN_COURS }));
      spy.update.and.returnValue(of({ id: 5, title: 'Updated', description: 'New', status: TaskStatus.EN_COURS }));

      await TestBed.configureTestingModule({
        imports: [TaskFormComponent, HttpClientTestingModule, RouterTestingModule],
        providers: [
          { provide: TaskService, useValue: spy },
          { provide: ActivatedRoute, useValue: { snapshot: { paramMap: { get: () => '5' } } } }
        ]
      }).compileComponents();

      taskService = TestBed.inject(TaskService) as jasmine.SpyObj<TaskService>;
      router = TestBed.inject(Router);
      fixture = TestBed.createComponent(TaskFormComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
    });

    it('should create in edit mode', () => {
      expect(component.isEdit).toBeTrue();
      expect(component.taskId).toBe(5);
    });

    it('should load existing task data', () => {
      expect(taskService.getById).toHaveBeenCalledWith(5);
      expect(component.taskRequest.title).toBe('Existing');
      expect(component.taskRequest.description).toBe('Existing desc');
    });

    it('should display edit title', () => {
      const compiled = fixture.nativeElement as HTMLElement;
      expect(compiled.querySelector('h2')?.textContent).toContain('Modifier la tache');
    });

    it('should call update on submit', () => {
      spyOn(router, 'navigate');
      component.taskRequest = { title: 'Updated', description: 'New' };
      component.onSubmit();
      expect(taskService.update).toHaveBeenCalledWith(5, { title: 'Updated', description: 'New' });
    });
  });
});
