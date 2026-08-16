# Kiray Backend

This is the backend for the Kiray application, a platform for listing and booking accommodations. It's built with NestJS, Prisma, and PostgreSQL.

## Features

- User Authentication (Registration, Login with JWT)
- Role-based Access Control (RENTER, OWNER, MANAGER)
- Listing Management (CRUD operations for rooms and buildings)
- Booking Management (Create, View, Update Status, Cancel)
- Review System (Users can review listings they've booked)
- Real-time Messaging (User-to-user via WebSockets)
- Real-time Notifications (Booking updates, new messages, new reviews via WebSockets)

## Prerequisites

- Node.js (v18+ recommended)
- npm or yarn
- PostgreSQL server running
- A `.env` file configured (see `.env.example`)

## Setup

1.  **Clone the repository (if applicable):**
    ```bash
    # git clone <repository-url>
    cd kiray/backend
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    # or
    yarn install
    ```

3.  **Set up environment variables:**
    Create a `.env` file in the `backend` directory by copying `.env.example`:
    ```bash
    cp .env.example .env
    ```
    Update the `.env` file with your actual database connection string, JWT secret, and other configurations:
    ```env
    DATABASE_URL="postgresql://USER:PASSWORD@HOST:PORT/DATABASE_NAME?schema=public"
    JWT_SECRET="yourVerySecretKey"
    PORT=3000
    # Add other environment variables as needed
    ```

4.  **Set up Prisma:**
    Generate Prisma Client:
    ```bash
    npx prisma generate
    ```
    Run database migrations to create the schema:
    ```bash
    npx prisma migrate dev --name init
    ```
    (Optional) Seed the database with initial data if you have a seed script:
    ```bash
    # npx prisma db seed
    ```

5.  **Start the development server:**
    ```bash
    npm run start:dev
    # or
    yarn start:dev
    ```
    The server will typically start on `http://localhost:3000` (or the port specified in your `.env` file).

## Project Structure

```
src/
├── app.controller.ts
├── app.module.ts
├── app.service.ts
├── auth/                 # Authentication (login, register, JWT, guards)
│   ├── dto/
│   ├── jwt.strategy.ts
│   ├── roles.decorator.ts
│   ├── roles.guard.ts
│   └── ws-jwt-auth.guard.ts
├── bookings/             # Booking management
│   └── dto/
├── listings/             # Listing management (rooms, buildings)
│   └── dto/
├── messages/             # Real-time messaging
│   ├── dto/
│   └── messages.gateway.ts
├── notifications/        # Real-time notifications
│   └── notifications.gateway.ts
├── prisma/               # Prisma client and schema management
│   └── prisma.service.ts
├── reviews/              # Review management
│   └── dto/
└── main.ts               # Application entry point
prisma/
├── migrations/
└── schema.prisma         # Prisma database schema
.env.example
README.md
...
```

## API Endpoints

All API routes are served under the `/api` prefix (for example, `http://localhost:3000/api/listings`).

### Auth

-   `POST /auth/register` - Register a new user.
-   `POST /auth/login` - Login an existing user, returns JWT.
-   `GET /auth/profile` - (Protected) Get current user's profile.
-   `GET /auth/admin-only` - (Protected, ADMIN role) Example admin route.
-   `GET /auth/manager-only` - (Protected, MANAGER role) Example manager route.

### Listings

-   `POST /listings` - Create a new listing (MANAGER only).
-   `GET /listings` - Get all listings (public).
-   `GET /listings/search` - Search listings by query params (e.g., type, location).
-   `GET /listings/:id` - Get a specific listing by ID (public).
-   `PATCH /listings/:id` - Update a listing (Owner or MANAGER only).
-   `DELETE /listings/:id` - Delete a listing (Owner or MANAGER only).
-   `GET /listings/:id/availability` - Check availability for a listing.

### Bookings

-   `POST /bookings` - Create a new booking (Authenticated users).
-   `GET /bookings` - Get all bookings for the current user.
-   `GET /bookings/listing/:listingId` - Get all bookings for a specific listing (Owner or MANAGER only).
-   `GET /bookings/:id` - Get a specific booking by ID (User who booked, Owner, or MANAGER).
-   `PATCH /bookings/:id/status` - Update booking status (Owner or MANAGER only).
-   `POST /bookings/:id/cancel` - Cancel a booking (User who booked).

### Reviews

-   `POST /reviews` - Create a new review for a booked listing (Authenticated users).
-   `GET /reviews/listing/:listingId` - Get all reviews for a specific listing.
-   `GET /reviews/:id` - Get a specific review by ID.
-   `PATCH /reviews/:id` - Update a review (User who wrote it).
-   `DELETE /reviews/:id` - Delete a review (User who wrote it or MANAGER).

### Messages (Real-time via WebSocket)

-   Connect to WebSocket endpoint (e.g., `ws://localhost:3000` or as configured).
-   `POST /messages` - Send a message (persists and emits via WebSocket).
-   `GET /messages` - Get all messages/conversations for the current user.
-   `GET /messages/conversation/:otherUserId` - Get conversation with another user.
-   `PATCH /messages/:id/read` - Mark a message as read.
-   WebSocket events:
    -   `sendMessage` (client to server)
    -   `receiveMessage` (server to client)

### Notifications (Real-time via WebSocket)

-   Connect to WebSocket endpoint (e.g., `ws://localhost:3000/notifications`).
-   `GET /notifications` - Get all notifications for the current user.
-   `GET /notifications?unreadOnly=true` - Get unread notifications.
-   `PATCH /notifications/:id/read` - Mark a notification as read.
-   `PATCH /notifications/read-all` - Mark all notifications as read.
-   WebSocket events:
    -   `newNotification` (server to client)

## Environment Variables

-   `DATABASE_URL`: PostgreSQL connection string.
-   `JWT_SECRET`: Secret key for signing JWTs.
-   `PORT`: Port the server will listen on (defaults to 3000).

## Contributing

Pull requests are welcome. For major changes, please open an issue first to discuss what you would like to change.

## License

All rights reserved.