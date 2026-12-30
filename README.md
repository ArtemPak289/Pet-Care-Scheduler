# Paws & Whiskers — PetCare Scheduler

A fullstack pet care management application built with **Java 21 + Spring Boot 3.4** and **React 19 + TypeScript + Vite + Tailwind CSS**.

The original console-based IBM course project is preserved untouched in [`legacy/`](legacy/).

## Project Structure

```text
PetCare Scheduler/
├── backend/       # Spring Boot 3.4 REST API, JPA/Hibernate, H2 database, OpenAPI/Swagger
├── frontend/      # React 19 + TypeScript + Vite + Tailwind CSS v4 web application
├── legacy/        # Original untouched Java console application (Pet, Appointment, Main)
└── start.sh       # Convenience script to start backend and frontend together
```

For the Vite development server, set `API_TARGET` to proxy requests to a different Spring port. The default is `http://localhost:8080`.

## Features

- **Dashboard**: KPI cards (Registered Pets, Upcoming in 7 Days, Overdue Vet Visits, Completed This Month), upcoming schedule with a day filter, overdue vet alerts with one-click booking, and species distribution chart.
- **Pet Management**: Register pets with custom or auto-generated IDs (`PET-001`, ...), species/breed, age, owner & contact details, registration date, and care notes. Search by ID/name/breed/owner, filter by species, edit profiles, or delete (cascading appointments).
- **Appointment Scheduling**: Book Vet Visits, Vaccinations, Grooming, Dental Care, Wellness Checkups, or Other visits. Track statuses (`Scheduled`, `Completed`, `Cancelled`), filter by scope (`Upcoming`, `Past History`, `All Visits`), pet, type, and status.
- **Pet Profile Drawer**: Full pet record with overdue warning banner and complete appointment history timeline with inline Complete / Cancel / Edit / Delete actions.
- **Reports & Backup**:
  - Upcoming appointments report with configurable window (`7 / 14 / 30 days`)
  - Overdue vet visit report with configurable threshold (`3 / 6 / 12 months`), surfacing both last visit date and any future booked vet visit
  - Printable report layout (`window.print()`)
  - Downloadable full **JSON backup** (`/api/v1/export/json`)
- **Automatic Persistence & Sample Data**: Uses file-based H2 (`backend/data/petcare`) so records persist across restarts. On first launch with an empty database, sample pets and appointments are seeded automatically.

## Prerequisites

- **Java 21+** (JDK 21 is used by default for `backend/`)
- **Maven 3.9+**
- **Node.js 20+** and **npm**
- *(Optional)* **Java 25** to compile `legacy/` directly without modifying its `pom.xml`

## Quick Start

Run both services with one command:

```bash
./start.sh
```

Or run them in separate terminals:

```bash
# Terminal 1 — Backend API (http://localhost:8080)
cd backend
mvn spring-boot:run

# Terminal 2 — Frontend UI (http://localhost:5173)
cd frontend
npm install   # first run only
npm run dev
```

### Useful URLs

- **Web App**: http://localhost:5173
- **Swagger UI / OpenAPI Docs**: http://localhost:8080/swagger-ui.html
- **H2 Console**: http://localhost:8080/h2-console (JDBC URL: `jdbc:h2:file:./data/petcare`, user: `sa`, empty password)

## REST API Overview (`/api/v1`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/v1/pets?search=&species=` | List/filter pets with summary stats |
| `GET` | `/api/v1/pets/{id}` | Get pet detail with appointments |
| `POST` | `/api/v1/pets` | Register a new pet (`409` on duplicate ID) |
| `PUT` | `/api/v1/pets/{id}` | Update a pet profile |
| `DELETE` | `/api/v1/pets/{id}` | Delete a pet and its appointments |
| `GET` | `/api/v1/appointments?petId=&scope=&type=&status=&from=&to=` | List/filter appointments |
| `POST` | `/api/v1/pets/{petId}/appointments` | Schedule an appointment |
| `PUT` | `/api/v1/appointments/{id}` | Update an appointment |
| `PATCH` | `/api/v1/appointments/{id}/status` | Update appointment status |
| `DELETE` | `/api/v1/appointments/{id}` | Delete an appointment |
| `GET` | `/api/v1/reports/dashboard` | Dashboard KPIs & overview lists |
| `GET` | `/api/v1/reports/upcoming?days=7` | Upcoming scheduled appointments |
| `GET` | `/api/v1/reports/overdue-vet?months=6` | Pets overdue for a vet visit |
| `GET` | `/api/v1/export/json` | Download full JSON backup |

## Running Tests

```bash
# Backend (JUnit 5, Mockito, Spring Boot MockMvc integration tests)
mvn -f backend/pom.xml test

# Frontend (TypeScript strict check, Vitest, React Testing Library, Vite build)
npm --prefix frontend run typecheck
npm --prefix frontend test
npm --prefix frontend run build
```

## Legacy Console Project

To run or compile the original IBM course console code without touching it:

```bash
JAVA_HOME=$(/usr/libexec/java_home -v 25) mvn -f legacy/pom.xml compile
```
