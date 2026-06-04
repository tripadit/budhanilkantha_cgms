# Budhanilkantha Municipality CGMS Backend

Complete mock backend system for the Citizen Grievance Management System (CGMS).

## Tech Stack
- **NestJS** (v10)
- **Prisma ORM** (v6.4.1)
- **PostgreSQL**
- **Redis** (for OTP & Queues)
- **JWT** (Authentication)
- **Swagger** (API Docs)

## Setup Instructions (No Docker)

### 1. Prerequisites
Ensure you have the following installed on your machine:
- Node.js (v18+)
- PostgreSQL (Running on port 5432)
- Redis (Running on port 6379)

### 2. Environment Configuration
Verify the `.env` file in the root directory:
```env
DATABASE_URL="postgresql://user:password@localhost:5432/cgms_db?schema=public"
REDIS_HOST="localhost"
REDIS_PORT=6379
JWT_SECRET="super-secret-key-for-demo"
JWT_EXPIRES_IN="1d"
PORT=3000
```
*Note: Update `user`, `password`, and `cgms_db` to match your local PostgreSQL credentials.*

### 3. Install Dependencies
```bash
cd budhanilkantha-cgms
npm install
```

### 4. Database Initialization
Create the database in PostgreSQL named `cgms_db`, then run:
```bash
npx prisma migrate dev --name init
npx prisma db seed
```

### 5. Start the Server
```bash
npm run start:dev
```

## API Documentation
Once the server is running, visit:
[http://localhost:3000/api/docs](http://localhost:3000/api/docs)

## Mock OTP
- **Login:** Use any valid 10-digit phone number.
- **Verification OTP:** Use `123456` (Mocked for all logins).

## Module Overview
- **Auth:** Mobile + OTP (Mock) + JWT.
- **Complaints:** Full lifecycle tracking and timeline.
- **Users:** RBAC for Citizen, Admin, Officer, SuperAdmin.
- **Departments:** Municipality department management.
