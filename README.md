<img width="1366" height="666" alt="Screenshot (39)" src="https://github.com/user-attachments/assets/20927574-4e04-4de5-8e52-24d6ec71b95f" />
<img width="1366" height="671" alt="Screenshot (41)" src="https://github.com/user-attachments/assets/4492718b-ae1c-4bf1-bf9c-f67eb22c4589" />


# Employee Management System

REST API and web dashboard built with Java 21, Spring Boot, Spring Security (JWT), Spring Data JPA and PostgreSQL.

**Live demo:** (https://employee-management-scks.onrender.com/login.html)
(Free hosting: the first load may take about a minute.)

## Features
- Add, view, update and delete employees
- JWT login; employee APIs limited to the HR and MANAGER roles (same access)
- Input validation and global exception handling
- Search, filter, salary sort, pagination and CSV export in the dashboard
- Unit tests with JUnit and Mockito

## Run locally
1. Create a PostgreSQL database named `employee_management`.
2. Set `DB_PASSWORD`, `HR_PASSWORD`, `MANAGER_PASSWORD` and `JWT_SECRET` (32 characters or more).
3. Run `mvnw.cmd spring-boot:run` (Windows) or `./mvnw spring-boot:run`.
4. Open `http://localhost:8080/login.html` and sign in as `hr@email.com` or `manager@email.com`.

## API
Send `Authorization: Bearer <token>` with every employee request.

| Method | Endpoint | Purpose |
|---|---|---|
| POST | /api/auth/login | Get a token |
| GET | /api/employees | List employees |
| GET | /api/employees/{id} | View one employee |
| POST | /api/employees | Add |
| PUT | /api/employees/{id} | Update |
| DELETE | /api/employees/{id} | Delete |
