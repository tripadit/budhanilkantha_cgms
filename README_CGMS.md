# Budhanilkantha Municipality Citizen Grievance Management System (CGMS)

## Overview
This is a high-fidelity mock frontend for the Budhanilkantha Municipality CGMS, designed for client presentation and workflow demonstration. It features a complete role-based dashboard system, mock authentication, and complex grievance lifecycles.

## Tech Stack
- **Framework:** Next.js 15 (App Router)
- **Language:** TypeScript
- **Styling:** TailwindCSS + shadcn/ui
- **State Management:** Zustand
- **Animations:** Framer Motion
- **Charts:** Recharts
- **Forms:** React Hook Form + Zod
- **Icons:** Lucide Icons

## Features Implemented
1. **Multi-Role Dashboards:**
   - **Citizen:** Complaint submission, tracking, and notifications.
   - **Admin:** Moderation, analytics, and department performance.
   - **Officer:** Task management, resolution updates.
   - **Super Admin:** System health, global configuration.
   - **Auditor:** Compliance monitoring and logs.
2. **Authentication:**
   - Mobile number login.
   - OTP simulation (Mock code: `123456`).
   - Role switching (Demo mode enabled in the dashboard header).
3. **Workflow Simulation:**
   - End-to-end complaint lifecycle.
   - SLA tracking and escalation indicators.
   - File upload simulation.
4. **Notification Center:**
   - SMS, WhatsApp, and In-App notification simulation.

## Getting Started

### Prerequisites
- Node.js 18.x or later
- npm or yarn

### Installation
1. Clone the repository
2. Install dependencies:
   ```bash
   npm install --legacy-peer-deps
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```
4. Open [http://localhost:3000](http://localhost:3000) in your browser.

### Demo Credentials
- **Mobile Number:** Any 10-digit number (e.g., `9841234567`)
- **OTP Code:** `123456`

### Switching Roles
Once logged in, use the **"Role: [Current Role]"** button in the top header to instantly switch between different views (Citizen, Admin, etc.) to demonstrate different permissions and workflows.

## Folder Structure
- `src/app`: Next.js App Router pages and layouts.
- `src/components`: Reusable UI and dashboard components.
- `src/features`: Logic and UI for core business features.
- `src/store`: Zustand state management (Auth, etc.).
- `src/lib`: Mock data and utilities.
- `src/types`: TypeScript interfaces and enums.

## Mock Data
Realistic data for Budhanilkantha Municipality including wards, departments, and sample grievances are located in `src/lib/mock-data.ts`.
