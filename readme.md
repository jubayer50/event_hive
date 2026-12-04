# EventHive – Event & Ticket Booking Platform

EventHive is a backend application for managing events and booking tickets. Users can register as attendees or organizers. Organizers can manage their own events, and users can book tickets and manage their bookings.

## Features

- User registration and login with JWT authentication.
- Role-based access control (Attendee and Organizer).
- Create, update, delete, and view events.
- Search events by title and description.
- Book tickets with automatic seat availability management.
- View personal booking history.
- Cancel bookings and restore available seats.
- Prevent organizers from booking their own events.
- Prevent event deletion when confirmed bookings exist.
- Input validation with Zod.
- Centralized error handling.

## Technology Stack

- Node.js
- TypeScript
- Express.js
- PostgreSQL
- `pg` (PostgreSQL driver)
- JWT (`jsonwebtoken`)
- bcrypt

## Installation

Clone the repository:

```bash
git https://github.com/jubayer50/event_hive.git
```

Go to the project directory:

```bash
cd event_hive
```

Install dependencies:

```bash
npm install
```

Create a `.env` file in the root directory:

```env
PORT=8000
DATABASE_URL=your_database_url
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=7d
```

Start the development server:

```bash
npm run dev
```

## API Endpoints

Base URL: `/api/v1`

### Authentication

| Method | Endpoint       | Access |
| ------ | -------------- | ------ |
| POST   | `/auth/signup` | Public |
| POST   | `/auth/login`  | Public |

### Events

| Method | Endpoint      | Access      |
| ------ | ------------- | ----------- |
| POST   | `/events`     | Organizer   |
| GET    | `/events`     | Public      |
| GET    | `/events/:id` | Public      |
| PATCH  | `/events/:id` | Event Owner |
| DELETE | `/events/:id` | Event Owner |

### Bookings

| Method | Endpoint               | Access             |
| ------ | ---------------------- | ------------------ |
| POST   | `/bookings`            | Authenticated User |
| GET    | `/bookings`            | Authenticated User |
| PATCH  | `/bookings/:id/cancel` | Booking Owner      |

## User Roles

- **Attendee:** Browse events, book tickets, view booking history, and cancel bookings.
- **Organizer:** Manage own events and use attendee features, except booking tickets for their own events.

## links

### Repository Link : https://github.com/jubayer50/event_hive.git

### Live Link : https://event-hive-hazel.vercel.app/

### Video Link : https://drive.google.com/file/d/1jyq1NoquV2EY_2DDf7JZUaiFnSkb7s4X/view?usp=sharing
