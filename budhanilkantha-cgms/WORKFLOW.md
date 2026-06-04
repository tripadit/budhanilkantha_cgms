# Budhanilkantha Municipality CGMS: Workflow & Roles Guide

This document provides a detailed explanation of the operational flow and user responsibilities within the Citizen Grievance Management System (CGMS).

---

## 1. User Roles & Responsibilities

### **A. Citizen (Customer)**
*The primary beneficiary of the system.*
- **Responsibilities:**
  - Submit accurate and detailed grievances.
  - Track the status of their complaints using the tracking number.
  - Provide feedback and ratings upon resolution.
  - Reopen a grievance if the provided solution is unsatisfactory.
- **Key Actions:** `Register/Login (OTP)`, `Create Complaint`, `View My Complaints`, `Add Feedback`, `Reopen Complaint`.

### **B. Admin (Ward/Municipality Admin)**
*The gatekeeper and dispatcher.*
- **Responsibilities:**
  - Review incoming complaints for validity and completeness.
  - Reject spam or inappropriate submissions.
  - Assign complaints to the relevant Department or a specific Officer.
  - Monitor ward-level performance and SLA compliance.
- **Key Actions:** `Review Complaint`, `Assign Department`, `Assign Officer`, `Reject Complaint`, `View Ward Dashboard`.

### **C. Department Officer (Technical Resolver)**
*The person responsible for fixing the issue.*
- **Responsibilities:**
  - Update the progress of assigned complaints (e.g., "In Progress").
  - Create internal "Tickets" for technicians or field staff.
  - Upload evidence of resolution (photos/reports).
  - Mark the complaint as "Resolved" once the work is done.
- **Key Actions:** `Update Status`, `Create Ticket`, `Upload Attachments`, `Mark Resolved`.

### **D. Super Admin (System Overseer)**
*The technical and policy administrator.*
- **Responsibilities:**
  - Configure system settings (SLA timers, departments, categories).
  - Manage all user accounts and roles.
  - Access global analytics and audit logs.
  - Handle high-level escalations.
- **Key Actions:** `Manage Users`, `Configure SLAs`, `View Global Analytics`, `View Audit Logs`.

### **E. Support Agent (Helpdesk)**
*The user assistance provider.*
- **Responsibilities:**
  - Assist citizens with login issues or complaint filing.
  - Provide updates to citizens via phone/chat.
  - Manual entry of complaints received via offline channels.
- **Key Actions:** `Create Complaint (on behalf of citizen)`, `User Search`, `View Status`.

---

## 2. The Grievance Lifecycle (Step-by-Step Workflow)

### **Phase 1: Submission**
1. **Login:** Citizen logs in via Mobile Number + OTP.
2. **Drafting:** Citizen fills out the form (Category, Location, Description, Photos).
3. **Submission:** Complaint is saved, and a unique tracking number (e.g., `BNK-1716712345`) is generated.
4. **Notification:** Citizen receives a mock WhatsApp/SMS notification confirming the receipt.

### **Phase 2: Vetting & Assignment**
1. **Initial Review:** The Admin sees the new complaint in the "Submitted" queue.
2. **Categorization:** Admin verifies the ward and category.
3. **Assignment:** Admin assigns the complaint to the **Public Works** department.
4. **Status Change:** Status moves from `SUBMITTED` to `ASSIGNED`.

### **Phase 3: Execution**
1. **In-Progress:** The Department Officer receives the task and changes the status to `IN_PROGRESS`.
2. **Internal Ticketing:** If field work is needed, the Officer creates a "Ticket" for a technician.
3. **Resolution:** Once the pothole is filled or the garbage is collected, the Officer uploads a photo and marks the status as `RESOLVED`.

### **Phase 4: Feedback & Closure**
1. **Citizen Notification:** Citizen is notified that their issue is resolved.
2. **Review:** Citizen logs in to check the result.
3. **Option A (Satisfied):** Citizen provides a 5-star rating. Status moves to `CLOSED`.
4. **Option B (Unsatisfied):** Citizen clicks "Reopen" and adds a comment. Status moves to `REOPENED` and goes back to the Admin.

---

## 3. SLA & Escalation Logic

- **SLA (Service Level Agreement):** Each category has a "Resolution Time" (e.g., Road Repair = 72 hours).
- **Auto-Escalation:** If the status is not changed to `RESOLVED` within the SLA period:
  1. The system triggers an `ESCALATION` event.
  2. The status moves to `ESCALATED`.
  3. The Admin and Super Admin receive urgent notifications.
  4. The logic is handled by a background worker (BullMQ).

---

## 4. Audit & Transparency

Every single action in the system is recorded in the **Audit Log**:
- *Who* performed the action?
- *What* was the old value?
- *What* is the new value?
- *When* did it happen?
- *Where* (IP/User Agent)?

This ensures total accountability for municipality staff and builds trust with citizens.
