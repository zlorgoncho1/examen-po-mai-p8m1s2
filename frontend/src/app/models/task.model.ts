export enum TaskStatus {
  A_FAIRE = 'A_FAIRE',
  EN_COURS = 'EN_COURS',
  TERMINE = 'TERMINE'
}

export interface Task {
  id: number;
  title: string;
  description: string;
  status: TaskStatus;
}

export interface TaskRequest {
  title: string;
  description: string;
}
