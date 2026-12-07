# Smart Bike Rental API – Milestone 3

## 1. API Overview

The Smart Bike Rental API is a Node.js and Express backend connected to a PostgreSQL database.

Base URL:
http://localhost:3000

## 2. Authentication

The API supports two authentication methods:

- JWT Bearer Token for authenticated users.
- Device authentication using the x-device-key header for bike devices.

Administrative endpoints require the admin role.

## 3. API Endpoints

| Method | Endpoint | Access |
|---|---|---|
| POST | /api/auth/register | Public |
| POST | /api/auth/login | Public |
| GET | /api/users/me | Authenticated |
| PATCH | /api/users/me | Authenticated |
| GET | /api/users/me/stats | Authenticated |
| GET | /api/stations | Authenticated |
| POST | /api/stations | Admin |
| GET | /api/bikes | Authenticated |
| POST | /api/bikes | Admin |
| PATCH | /api/bikes/:id/status | Admin |
| POST | /api/bikes/:id/unlock | Student/Staff |
| GET | /api/bikes/:id/lock-status | Device |
| POST | /api/bikes/:id/location | Device |
| GET | /api/bikes/:id/location | Authenticated |
| POST | /api/rentals/:id/end | Authenticated |
| GET | /api/rentals/history | Authenticated |
| POST | /api/reports | Authenticated |
| GET | /api/reports | Admin |
| GET | /api/admin/stats | Admin |

## 4. Main API Modules

### Authentication
Supports account registration, login, password hashing, and JWT authentication.

### Users
Supports profile retrieval, profile updates, and user rental statistics.

### Stations
Supports retrieving stations and creating new stations.

### Bikes
Supports bike management, QR code generation, unlocking, lock status, and GPS location updates.

### Rentals
Supports starting and ending rentals, calculating distance and sustainability statistics, and retrieving rental history.

### Reports
Supports submitting bike damage reports and retrieving reports for administrators.

### Administration
Provides fleet statistics, including bike availability, maintenance status, stations, users, and rentals.

## 5. User Story Traceability

| API Functionality | Related User Stories |
|---|---|
| Registration | US-001, US-002 |
| Login | US-003 |
| Student/Staff identification | US-004 |
| Bike availability | US-005, US-006, US-007 |
| QR scanning and unlocking | US-009, US-010 |
| GPS tracking | US-011 |
| Ride tracking | US-016, US-017 |
| Ending a ride | US-019 |
| Bike damage reporting | US-028 |

## 6. HTTP Status Codes

| Status Code | Meaning |
|---|---|
| 200 | OK |
| 201 | Created |
| 400 | Bad Request |
| 401 | Unauthorized |
| 403 | Forbidden |
| 404 | Not Found |
| 409 | Conflict |

## 7. Technologies

- Node.js
- Express.js
- PostgreSQL
- JWT
- bcrypt
- Postman
