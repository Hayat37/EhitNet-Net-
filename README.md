Sara, [05.12.2026 16:06]
```
# EhitNet (እህትNet)

### University Safety, Academic Accountability, Mentorship & Wellness Portal

**EhitNet (እህትNet)**, meaning _SisterNet_, is a university-focused digital platform designed to improve student safety, academic accountability, peer communication, mentorship, and access to support services.

The platform brings essential university support services into one centralized system, providing students with a secure environment to communicate, discover communities, access academic resources, report concerns, and receive appropriate assistance.

---

## 1. Project Overview

University students may face challenges involving academic disputes, harassment, limited access to mentorship, social isolation, and difficulty finding reliable support services.

EhitNet addresses these challenges through an integrated digital platform that connects students with university support structures while maintaining appropriate privacy and role-based access controls.

### Main Objectives

- Improve communication between students and university administrators.
- Provide safe and accessible student communities.
- Support academic transparency and accountability.
- Enable confidential safeguarding reports.
- Connect junior students with experienced student mentors.
- Provide accessible academic guidance and resources.
- Improve access to psychological and professional support.

---

## 2. Core System Modules

EhitNet consists of four integrated modules.

### Module 1: Student Community & Communication

**Student Dashboard**

Provides students with a centralized workspace for communication, community engagement, and accessing university support services.

**Functionalities:**

- Student registration and login.
- Student profile management.
- Student dashboard.
- Direct messaging with administrators.
- Community search and discovery.
- Join and leave communities.
- Create community posts.
- Comment and interact with posts.
- Community moderation and reporting.
- Notifications.

**Community Examples:**

- Freshman Women Welcome Circle.
- IS & Computing Sisters.
- STEM Women Study Hub.
- Campus Safety Network.

### Module 2: Academic Accountability & Safeguarding

**Student Support and University Administration**

Provides structured processes for academic complaints, grade disputes, and confidential safeguarding reports.

**Student Functionalities:**

- Academic grade review requests.
- Missing or incorrectly calculated grade reporting.
- Confidential safeguarding reports.
- Anonymous or named reporting where supported.
- Case reference tracking.
- Case status monitoring.
- Access to student support resources.

**Administrator Functionalities:**

- Academic case management.
- Safeguarding case management.
- Case status updates.
- Administrative dashboards.
- Audit logs and case monitoring.
- Role-based access restrictions.

### Module 3: SisterLink Mentorship & Freshman Academic Support

**Peer Mentorship and Academic Guidance**

Connects incoming students with experienced senior students and provides useful university academic resources.

**Mentorship Functionalities:**

- Mentor discovery.
- Mentor profiles.
- Mentorship requests.
- Mentor application and verification workflows.
- Mentor-student communication.
- Mentorship progress and feedback.

**Freshman Hub:**

- Course registration guidance.
- ECTS grading information.
- Academic calendar resources.
- Department selection guidance.
- Campus facilities information.
- Student rights and responsibilities.
- GPA and CGPA estimation.

### Module 4: Psychological Support & Counseling

**Professional Counseling Workspace**

Provides a dedicated environment for psychological support and professional counseling services.

**Functionalities:**

- Counseling request management.
- Appointment coordination.
- Appointment confirmations.
- Follow-up tracking.
- Private clinical session documentation.
- Restricted professional access.

The counseling workspace is designed to maintain separation between clinical information and administrative case management.

---

Sara, [05.12.2026 16:06]
## 3. Role-Based Access Control

EhitNet uses role-based access control to organize users and restrict access to appropriate system areas.

| Role                        | Main Responsibilities                                                |
| --------------------------- | -------------------------------------------------------------------- |
| Student                     | Communities, messaging, academic resources, reporting and mentorship |
| Academic Admin              | Academic complaints and grade dispute management                     |
| Safeguarding Officer        | Confidential safeguarding case management                            |
| Mentor                      | Peer mentorship and student guidance                                 |
| Psychiatrist / Professional | Counseling and professional support                                  |

Access to sensitive information should be restricted according to each user's assigned role and authorization.

---

## 4. Technology Stack

### Frontend

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS

### Backend

- Node.js
- Express.js
- REST API
- JWT-based authentication

### Database

- PostgreSQL

### Development Tools

- Visual Studio Code
- Git and GitHub
- pnpm
- npm
- Postman

---

## 5. System Architecture

EhitNet follows a client-server architecture.

              STUDENT / ADMIN / PROFESSIONAL
                           |
                           v
                 NEXT.JS FRONTEND
                           |
                           v
                  EXPRESS REST API
                           |
          +----------------+----------------+
          |                |                |
          v                v                v
     AUTHENTICATION    BUSINESS LOGIC    VALIDATION
          |                |                |
          +----------------+----------------+
                           |
                           v
                     POSTGRESQL
                           |
          +----------------+----------------+
          |                |                |
          v                v                v
       STUDENTS          CASES          COMMUNITIES
          |                |                |
          v                v                v
       MESSAGES        AUDIT LOGS       NOTIFICATIONS

The frontend communicates with the backend through REST API endpoints. The backend handles authentication, validation, business logic, and database operations.

---

## 6. Database Structure

The PostgreSQL database is named ehitnet.

The system uses relational tables to organize user information, academic cases, community interactions, mentorship, and notifications.

### Main Database Tables

| Table               | Description                            |
| ------------------- | -------------------------------------- |
| users               | Stores user accounts and roles         |
| cases               | Stores academic and safeguarding cases |
| audit_logs          | Records administrative activities      |
| mentors             | Stores mentor information              |
| mentorship_requests | Stores mentorship requests             |
| mentor_messages     | Stores mentorship conversations        |
| freshman_resources  | Stores academic guidance resources     |
| communities         | Stores student communities             |
| community_members   | Stores community membership            |
| community_posts     | Stores community posts                 |
| community_comments  | Stores post comments                   |
| direct_messages     | Stores direct conversations            |
| notifications       | Stores user notifications              |

**Note:** The final database structure should be verified against the actual PostgreSQL schema and migrations.

---

## 7. API Overview

The backend exposes REST API endpoints for communication between the frontend and database.

### Authentication

Sara, [05.12.2026 16:06]
| Method | Endpoint             | Description         |
| ------ | -------------------- | ------------------- |
| POST   | /api/auth/register | Register a user     |
| POST   | /api/auth/login    | Authenticate a user |

### Student Management

| Method | Endpoint            | Description                  |
| ------ | ------------------- | ---------------------------- |
| GET    | /api/students     | Retrieve student information |
| GET    | /api/students/:id | Retrieve a student profile   |
| PUT    | /api/students/:id | Update student information   |

### Communities

| Method | Endpoint                         | Description               |
| ------ | -------------------------------- | ------------------------- |
| GET    | /api/community                 | Retrieve communities      |
| POST   | /api/community/:id/toggle-join | Join or leave a community |
| GET    | /api/community/posts           | Retrieve community posts  |
| POST   | /api/community/posts           | Create a community post   |

### Messaging

| Method | Endpoint                  | Description       |
| ------ | ------------------------- | ----------------- |
| GET    | /api/community/messages | Retrieve messages |
| POST   | /api/community/messages | Send a message    |

### Academic and Safeguarding Cases

| Method | Endpoint                | Description               |
| ------ | ----------------------- | ------------------------- |
| GET    | /api/cases            | Retrieve authorized cases |
| POST   | /api/cases            | Submit a case             |
| PATCH  | /api/cases/:id/status | Update case status        |

### SisterLink

| Method | Endpoint                             | Description                  |
| ------ | ------------------------------------ | ---------------------------- |
| GET    | /api/sisterlink/mentors            | Retrieve mentors             |
| POST   | /api/sisterlink/mentors            | Submit mentor information    |
| PATCH  | /api/sisterlink/mentors/:id/verify | Verify a mentor              |
| GET    | /api/sisterlink/requests           | Retrieve mentorship requests |
| POST   | /api/sisterlink/requests           | Submit a mentorship request  |

### Psychological Support

| Method | Endpoint                            | Description          |
| ------ | ----------------------------------- | -------------------- |
| GET    | /api/psychological-support/health | Check service health |

**Important:** These endpoints describe the intended API structure. Confirm that each endpoint is implemented and registered in the running backend before relying on it.

---

## 8. Installation and Setup

### Prerequisites

Install the following:

- Node.js 20 or later.
- PostgreSQL 15 or later.
- pnpm.
- Git.

### Step 1: Clone the Repository

git clone https://github.com/Hayat37/EhitNet-Net-.git

Navigate into the project:

cd EhitNet-Net-

### Step 2: Install Frontend Dependencies

pnpm install

### Step 3: Configure PostgreSQL

Create a PostgreSQL database named:

CREATE DATABASE ehitnet;

Configure the database connection using the backend environment variables.

### Step 4: Configure Backend Environment

Navigate to the backend directory:

cd backend

Create a .env file.

Example:

PORT=5000
DATABASE_URL=postgresql://ehitnet_app:YOUR_PASSWORD@localhost:5432/ehitnet
JWT_SECRET=YOUR_SECURE_RANDOM_SECRET

Replace YOUR_PASSWORD and YOUR_SECURE_RANDOM_SECRET with your actual local configuration.

Install backend dependencies:

npm install

### Step 5: Start the Backend

From the backend directory:

npm run dev

The backend should be available at:

http://localhost:5000

### Step 6: Start the Frontend

Open another terminal at the project root:

pnpm dev

The frontend should be available at:

http://localhost:3000

---

## 9. Environment Variables

The backend requires environment variables to connect to PostgreSQL and support authentication.

Sara, [05.12.2026 16:06]
| Variable     | Description                                  |
| ------------ | -------------------------------------------- |
| PORT         | Backend server port                          |
| DATABASE_URL | PostgreSQL connection string                 |
| JWT_SECRET   | Secret used for JWT signing and verification |

Never commit your actual .env file or authentication secrets to GitHub.

---

## 10. Running the Application

Once the frontend and backend are running:

1. Open http://localhost:3000.
2. Navigate to the login or registration page.
3. Register or sign in using an available account.
4. Access the workspace authorized for your role.
5. Explore the available modules and functionalities.

Demo accounts should only be documented here after their credentials and functionality have been verified.

---

## 11. Security and Privacy

EhitNet is designed around the following security principles:

- Role-based access control.
- Protected application routes.
- Secure password handling.
- JWT-based authentication.
- Restricted access to sensitive case information.
- Confidential safeguarding workflows.
- Separation of professional counseling information from administrative records.
- Environment-based secret management.

---

## 12. Project Contributors

EhitNet is developed collaboratively by a student project team.

| Team Member | Responsibility                                    |
| ----------- | ------------------------------------------------- |
| Member 1    | Student Community & Communication                 |
| Member 2    | Academic Accountability & Safeguarding            |
| Member 3    | SisterLink Mentorship & Freshman Academic Support |
| Member 4    | Psychological Support & Counseling                |

---

## 13. Project Vision

EhitNet aims to create a safer, more connected, and more supportive university environment by making academic guidance, peer communication, mentorship, and professional support easier to access.

**EhitNet — Connecting Sisters, Protecting Students, Empowering Futures.**

---

## 14. Repository

GitHub Repository:

https://github.com/Hayat37/EhitNet-Net-


```
