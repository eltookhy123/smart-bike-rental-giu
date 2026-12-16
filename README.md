# Smart Bike Rental App

## 🌐 Live Application

**Smart Bike Rental:** https://smart-bike-rental-giu.vercel.app/login

**German International University (GIU)**  
**Software Engineering — Milestone 2: Database Design and Implementation**

---

## 1. Project Overview

The Smart Bike Rental App is a bike-sharing system designed for German International University (GIU) students and staff.

The system provides convenient transportation between the university campus and the monorail station by allowing users to locate available bikes, rent them, track their rides, and make automatic payments.

The application also includes GPS tracking, geographical restrictions, bike problem reporting, and customer support.

### Main Features

- User registration and login restricted to GIU students and staff.
- Live bike availability and location tracking.
- QR code scanning to start bike rentals.
- GPS tracking and geographical boundary enforcement.
- Ride duration, distance, and cost calculation.
- Bike return procedures for campus and monorail locations.
- Payment card registration and automatic payments.
- Faulty bike reporting and availability management.
- Customer support requests and administrative responses.

---

## 2. Team Members

| Name | GIU ID | Role in Team |
|---|---|---|
| Malek Moaz | 19002369 | Team Leader and Project Coordination |
| Mazen Zaki | 19004099 | Requirements Analysis |
| Youssef Marawan | 19002534 | ERD Development |
| Omar Ebeid | 17002289 | Relationships and Cardinalities Review |
| Abdelrahman Gadallah | 19003313 | Database Table Creation |
| Mohamed Elshellity | 19006374 | Constraints and Indexes |
| Youssef Gheith | 19001973 | Sample Data Preparation |
| Zein Ahmed | 19007657 | Database Testing |
| Zeiad Ahmed | 19007457 | Documentation and Traceability |
| Abdelrahman Ehab | 19003060 | GitHub Organization and Final Review |

---

## 3. Entity Relationship Diagram (ERD)

The Entity Relationship Diagram represents the database structure, including its entities, attributes, primary keys, foreign keys, relationships, and cardinalities.

**Editable ERD Source:** [Open erd.drawio](docs/erd.drawio)  

### ERD Preview  
https://drive.google.com/file/d/1GAJG9yBb7PuCrnJlAI1fWz1W1msoQLJZ/view?usp=sharing

![Smart Bike Rental App Entity Relationship Diagram](docs/erd.png)

---

## 4. Entity-to-User-Story Traceability

The following table maps each database entity to the user stories from the final Milestone 1 product backlog that justify its inclusion.

| Entity | Related User Stories |
|---|---|
| users | US-001, US-002, US-003, US-004 |
| bikes | US-005, US-006, US-007, US-009, US-010, US-028 |
| stations | US-005, US-006, US-020, US-021 |
| rentals | US-009, US-010, US-016, US-017, US-018, US-019, US-020, US-021, US-022, US-023, US-024 |
| payments | US-026, US-027 |
| payment_methods | US-025, US-026, US-027 |
| bike_locations | US-011, US-013, US-014, US-015, US-017, US-022 |
| geofences | US-012, US-013, US-014, US-015, US-020, US-021, US-022 |
| bike_problems | US-028 |
| support_tickets | US-029, US-030 |

---

## 5. Database Information

| Property | Details |
|---|---|
| DBMS | PostgreSQL |
| PostgreSQL Version | 18 |
| Database Name | `smart_bike_rental` |
| Database Administration Tool | pgAdmin 4 |

### Database Design

The database consists of 10 main entities:

1. `users`
2. `bikes`
3. `stations`
4. `rentals`
5. `payments`
6. `payment_methods`
7. `bike_locations`
8. `geofences`
9. `bike_problems`
10. `support_tickets`

The database uses primary keys, foreign keys, unique constraints, check constraints, and indexes to maintain data integrity and establish relationships between entities.

---

## 6. PostgreSQL Scripts

All database scripts are stored in the `schema/` directory.

The scripts should be executed in the following order on an empty PostgreSQL database named `smart_bike_rental`.

| Script | Description |
|---|---|
| `01_create_tables.sql` | Creates all database tables and defines primary and foreign keys. |
| `02_constraints_indexes.sql` | Adds database constraints, validation rules, and indexes. |
| `03_seed_data.sql` | Inserts sample records into the database for testing. |
| `04_database_tests.sql` | Contains separate tests to verify database constraints and data integrity. |

**Note:** The fourth script contains intentional invalid-data tests. It is separate from the normal database setup sequence.

---

## 7. Repository Structure

```text
smart-bike-rental-giu/
│
├── README.md
│
├── docs/
│   ├── erd.png
│   └── erd.drawio
│
└── schema/
    ├── 01_create_tables.sql
    ├── 02_constraints_indexes.sql
    ├── 03_seed_data.sql
    └── 04_database_tests.sql
```

---

## 8. Tools and Technologies

- **PostgreSQL 18:** Relational database management system.
- **pgAdmin 4:** Database administration and SQL execution.
- **draw.io (diagrams.net):** Entity Relationship Diagram design.
- **Git and GitHub:** Version control, collaboration, and project submission.

---

**German International University (GIU)**  
**Software Engineering — Smart Bike Rental App — Milestone 2**


## 9. Backend API – Milestone 3

### Technology Stack
- Node.js
- Express.js
- PostgreSQL
- JWT Authentication
- bcrypt Password Hashing
- Postman API Testing

### Architecture

The backend follows a layered architecture:

- **Routes:** Define API endpoints and middleware.
- **Middleware:** Handle authentication, authorization, and device authentication.
- **Controllers:** Handle HTTP requests and responses.
- **Services:** Contain business logic and database queries.
- **Database:** PostgreSQL (`smart_bike_rental`).

### How to Run the Backend

1. Install Node.js.
2. Install project dependencies:

```bash
npm install
```

3. Create a local environment file by copying `.env.example` to `.env`.
4. Configure the database connection and environment variables in `.env`.
5. Start the development server:

```bash
npm run dev
```

The API runs locally at:

`http://localhost:3000`

### Postman Collection

The complete API collection contains 20 requests across 7 folders and has been tested using Postman's Collection Runner.

**Postman Collection:** [Smart Bike Rental API](https://eltookhy123-9473178.postman.co/workspace/Malek-Moaz-Mohamed-Salaheldeen-~f50f5029-6305-4027-84fc-d9f8c6612aa3/collection/60745154-cc677880-d8a1-4a3a-a5da-c43040fa92b6?action=share&source=copy-link&creator=60745154)

Exported collection: `postman/Smart Bike Rental API.postman_collection.json`

### API Endpoint Traceability

| Module | Endpoint | Related User Stories |
|---|---|---|
| Auth | POST /api/auth/register | US-001, US-002, US-004 |
| Auth | POST /api/auth/login | US-003, US-004 |
| Users | GET /api/users/me | US-001, US-003 |
| Users | PATCH /api/users/me | US-001 |
| Users | GET /api/users/me/stats | US-016, US-017 |
| Stations | GET /api/stations | US-005, US-006 |
| Stations | POST /api/stations | US-006, US-012 |
| Bikes | GET /api/bikes | US-005, US-006, US-007 |
| Bikes | POST /api/bikes | US-005, US-011 |
| Bikes | PATCH /api/bikes/:id/status | US-028 |
| Bikes | POST /api/bikes/:id/unlock | US-009, US-010 |
| Bikes | GET /api/bikes/:id/lock-status | US-010 |
| Bikes | POST /api/bikes/:id/location | US-011 |
| Bikes | GET /api/bikes/:id/location | US-005, US-011 |
| Rentals | POST /api/rentals/:id/end | US-017, US-019 |
| Rentals | GET /api/rentals/history | US-016, US-019 |
| Reports | POST /api/reports | US-028 |
| Reports | GET /api/reports | US-028 |
| Admin | GET /api/admin/stats | US-028 |

### Testing

The API was tested using Postman.

Collection Runner results:
- 25 tests passed.
- 0 failed.
- 0 skipped. 

---

## 10. Frontend Application – Milestone 4

The fourth and final milestone introduces the frontend application, providing a complete user interface for GIU students, staff, and administrators.

### Technology Stack

- **React:** Frontend user interface.
- **Vite:** Development server and build tool.
- **React Router:** Client-side navigation and protected routes.
- **Axios:** HTTP communication with the backend API.
- **Leaflet and React Leaflet:** Interactive maps.
- **html5-qrcode:** QR code scanning.
- **vite-plugin-pwa:** Progressive Web App functionality.

### Rider Features

The rider interface provides the following functionality:

| Page | Description |
|---|---|
| Login | Allows registered GIU users to log in. |
| Register | Allows eligible users to create an account. |
| Stations | Displays available stations and bike availability. |
| Bikes | Displays bike information and availability. |
| History | Displays previous rental activity. |
| Profile | Displays and allows users to edit profile information. |
| Report Damage | Allows users to report damaged bikes. |

### Administrator Features

The administrator interface provides tools for managing and monitoring the bike rental system.

| Page | Description |
|---|---|
| Admin Dashboard | Main administration interface. |
| Statistics | Displays system statistics. |
| Stations Management | Allows administrators to manage stations. |
| Bikes Management | Allows administrators to manage bikes. |
| Reports Management | Allows administrators to review reported bike problems. |

---

## 11. Authentication and Routing

The frontend uses JWT-based authentication integrated with the backend API.

### Authentication Features

- Login and registration.
- JWT token storage and authentication headers.
- Protected routes for authenticated users.
- Role-based access control for students, staff, and administrators.
- Automatic logout when an unauthorized response (401) is received.
- Profile management.
- Logout functionality.

### Application Routes

**Public Routes**
- `/login`
- `/register`

**Rider Routes**
- `/stations`
- `/bikes`
- `/history`
- `/profile`
- `/report-damage`

**Administrator Routes**
- `/admin`
- `/admin/stats`
- `/admin/stations`
- `/admin/bikes`
- `/admin/reports`

---

## 12. Progressive Web App (PWA) and Offline Support

The application includes Progressive Web App functionality to improve accessibility and provide a better user experience.

Implemented features include:

- Web App Manifest.
- Service Worker.
- Application installation support.
- Offline fallback page.
- Offline status notification.
- Caching of selected API GET requests and map tiles.
- User-specific cache clearing during logout and authentication expiration.

The application can be installed on supported devices through the browser's installation functionality.

---

## 13. Running the Complete Application

The project consists of two main parts: the backend API and the React frontend.

### Prerequisites

- Node.js and npm.
- PostgreSQL.
- Git.

### 1. Clone the Repository

```bash
git clone https://github.com/eltookhy123/smart-bike-rental-giu.git
cd smart-bike-rental-giu
```

### 2. Configure the Backend

Install the backend dependencies:

```bash
npm install
```

Copy `.env.example` to `.env` and configure the required environment variables, including the PostgreSQL database connection and authentication secrets.

Make sure the PostgreSQL database is configured and the required schema and sample data have been applied.

Start the backend:

```bash
npm run dev
```

The backend API runs at:

`http://localhost:3000`

### 3. Configure the Frontend

Open a second terminal:

```bash
cd frontend
npm install
```

Copy `frontend/.env.example` to `frontend/.env`.

Configure the API URL:

```env
VITE_API_URL=http://localhost:3000/api
```

Start the frontend:

```bash
npm run dev
```

The Vite development server will display the local frontend address in the terminal, normally:

`http://localhost:5173`

Both the backend and frontend must be running for the complete application to function correctly.

### 4. Production Build

To generate a production build of the frontend:

```bash
cd frontend
npm run build
```

To preview the production build:

```bash
npm run preview
```

---

## 14. Final Application Testing

The application was tested across both rider and administrator interfaces.

### Backend API Testing

The backend API was tested using Postman Collection Runner.

- 25 tests passed.
- 0 failed.
- 0 skipped.

### Rider Interface Testing

The rider interface was manually tested, including:

- Login and logout.
- Stations and bike availability.
- Bikes page.
- Rental history.
- Profile information.
- Profile editing.
- Damage reporting interface.

### Administrator Interface Testing

The administrator interface was tested by the project team, including:

- Administrator dashboard.
- Statistics.
- Station management.
- Bike management.
- Reports management.
- Administrator logout.

The rider and administrator testing stages were completed successfully.

### Final Integration

All project pull requests were merged into the `main` branch, bringing the database, backend API, authentication, rider interface, administrator interface, and PWA functionality together.

---

**German International University (GIU)**  
**Software Engineering — Smart Bike Rental App — Final Milestone**
