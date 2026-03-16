# To-Do List - Angular + Spring Boot + PostgreSQL

Application de gestion de taches (To-Do List) avec :
- **Frontend** : Angular 17 (standalone components, servi par Nginx)
- **Backend** : Spring Boot 3.2.5 / Java 21 (API REST)
- **Base de donnees** : PostgreSQL 15

## Lancement

```bash
docker compose up --build
```

L'application est accessible sur : **http://localhost**

## Fonctionnalites

- Lister toutes les taches (vue Kanban 3 colonnes)
- Creer une nouvelle tache (statut par defaut : "A faire")
- Modifier une tache existante
- Changer le statut d'une tache (A faire / En cours / Termine) via drag & drop
- Supprimer une tache (avec confirmation)

## Statuts

| Statut     | Description                        |
| ---------- | ---------------------------------- |
| `A_FAIRE`  | Tache creee, pas encore commencee  |
| `EN_COURS` | Tache en cours de realisation      |
| `TERMINE`  | Tache terminee                     |

## API REST

| Methode | URL                        | Action                       |
| ------- | -------------------------- | ---------------------------- |
| GET     | `/api/tasks`               | Lister toutes les taches     |
| GET     | `/api/tasks/{id}`          | Detail d'une tache           |
| POST    | `/api/tasks`               | Creer une tache              |
| PUT     | `/api/tasks/{id}`          | Modifier une tache           |
| PATCH   | `/api/tasks/{id}/todo`     | Marquer comme a faire        |
| PATCH   | `/api/tasks/{id}/reopen`   | Marquer comme en cours       |
| PATCH   | `/api/tasks/{id}/complete` | Marquer comme terminee       |
| DELETE  | `/api/tasks/{id}`          | Supprimer une tache          |

## Architecture

```
backend/
  src/main/java/com/todolist/
    controller/    -- TaskController (REST)
    service/       -- TaskService (logique metier)
    repository/    -- TaskRepository (JPA)
    entity/        -- Task, TaskStatus
    dto/           -- TaskRequest, TaskResponse
    config/        -- GlobalExceptionHandler

frontend/
  src/app/
    core/          -- TaskService (HTTP)
    models/        -- Task, TaskStatus
    features/tasks/
      task-list/   -- Kanban board (3 colonnes)
      task-form/   -- Formulaire creation/edition
    shared/        -- ConfirmModalComponent
```

## Stack technique

- **Backend** : Spring Boot 3.2.5, Java 21, Spring Data JPA, Hibernate, Bean Validation
- **Frontend** : Angular 17, TypeScript, RxJS, SCSS
- **BDD** : PostgreSQL 15 (Alpine)
- **Infra** : Docker Compose, Nginx (reverse proxy)
