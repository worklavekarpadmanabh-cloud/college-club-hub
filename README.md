# College Club, Event & Recruitment Hub

A full-stack MERN (MongoDB, Express.js, React.js, Node.js) web application built to centralize campus club announcements, event RSVPs, and recruitment interview slot bookings. Students can browse, filter, and search opportunities or track their application statuses, while club admins can create their club profile, publish events or recruitment drives, and manage applicant statuses from a single console.

## Features and Functionality

- **Role-Based Authentication & Session Hydration:** JWT-based registration and login for `student` and `club_admin` roles, with `/api/auth/me` session verification on page reload.
- **Unified Events & Recruitment Feed:** Filter published posts by type (`event` vs. `recruitment`), club, and keyword search, with deadline and capacity details displayed on each card.
- **Duplicate-Safe Registration Flow:** Enforces one registration per student per post via a compound unique MongoDB index (`{ postId: 1, studentId: 1 }`), supporting event RSVPs, recruitment interview slot bookings, and registration cancellation.
- **Student Dashboard (`My Registrations`):** Displays registered events and interview slots, live statuses (`registered`, `shortlisted`, `selected`, `rejected`, `cancelled`), and cancellation controls.
- **Club Admin Console:** Supports club creation (with refreshed JWT containing `clubId`), dynamic event/recruitment publishing, applicant review, and status updates.

## Technologies Used

- **Frontend:** React.js (Vite), React Router DOM, Context API, CSS (`index.css`), ESLint
- **Backend:** Node.js, Express.js, Mongoose (MongoDB ODM), JSON Web Tokens (JWT)
- **Database:** MongoDB
- **Tooling & Environment:** PowerShell, Git / GitHub, VS Code with Code0

## Application Architecture

- `client/` — Vite + React frontend (`api/client.js`, `components/Navbar.jsx`, `context/AuthContext.jsx`, and `pages/AuthPage.jsx`, `FeedPage.jsx`, `MyRegistrationsPage.jsx`, `AdminConsolePage.jsx`)
- `server/` — Express + Mongoose REST API (`config/`, `controllers/`, `middleware/`, `models/` for `User`, `Club`, `Post`, `Registration`, and `routes/` for `/api/auth`, `/api/clubs`, `/api/posts`, `/api/registrations`)
- `docs/screenshots/` — App screenshots referenced in this README

Key data-modeling choices:
- **Mongoose 8 synchronous `pre('validate')` hooks** on `Post` to validate event vs. recruitment fields consistently.
- **Compound unique index** `{ postId: 1, studentId: 1 }` on `Registration` to prevent duplicate RSVPs or slot bookings at the database level.

## Setup and Installation Instructions

1. Clone the repository: `git clone [https://github.com/worklavekarpadmanabh-cloud/college-club-hub.git](https://github.com/worklavekarpadmanabh-cloud/college-club-hub.git)` and `cd college-club-hub`
2. Install backend dependencies in `server/` (`npm install`) and create `server/.env` from `server/.env.example` with `MONGO_URI`, `JWT_SECRET`, and `PORT` (default `5000`).
3. Install frontend dependencies in `client/` (`npm install`) and optionally set `VITE_API_URL=http://localhost:5000/api` in `client/.env`.

## Instructions to Run the Application

1. Start MongoDB locally (or ensure your MongoDB Atlas URI is reachable).
2. In Terminal 1 (`D:\college-club-hub\server`), run `node server.js`.
3. In Terminal 2 (`D:\college-club-hub\client`), run `npm run dev`.
4. Open the Vite URL shown in the terminal (typically `http://localhost:5173`).

## Screenshots

### Club Admin Console
Shows `Aarav Mehta · club_admin` managing posts via the **Publish Event / Recruitment** form and reviewing applicant `Riya Kulkarni (riya@college.edu)` (`AI & ML · Year 3`) under `[event] Intro to YOLO & Computer Vision Workshop` with a live status dropdown (`registered`)[cite: 5].

![Club Admin Console](docs/screenshots/admin-console.png)

### Events & Recruitment Feed
Shows the unified feed with type, club, and keyword search filters displaying the **Intro to YOLO & Computer Vision Workshop** event hosted by **AIML Innovators Club** (Seminar Hall B, 60 seats, deadline 12/27/2026)[cite: 6].

![Events & Recruitment Feed](docs/screenshots/events-feed.png)

## AI Development Experience (Code0)

Code0 was used as an interactive pair-programming and architectural guide rather than a one-shot code dump. The workflow focused on small, verifiable increments—building and testing backend routes and Mongoose constraints first, wiring the React client next, inspecting browser and terminal errors directly, and keeping existing schemas and modules intact while extending features.

## Specific Tasks Where Code0 Was Used

1. **Frontend API & Auth Wiring:** Structured `client/src/api/client.js` and `AuthContext.jsx` so token storage, `/api/auth/me` hydration, and `clubId` session refreshes stayed centralized.
2. **Role-Based Pages & Routing:** Built `Navbar`, `AuthPage`, `FeedPage`, `MyRegistrationsPage`, and `AdminConsolePage` with protected routes for `student` and `club_admin`.
3. **UI Layout & CSS Styling:** Replaced Vite's default stylesheet in `client/src/index.css` to fix overlapping unstyled controls and create the clean two-column Admin Console and Feed card layouts[cite: 3, 5, 6].
4. **End-to-End Verification Planning:** Outlined manual test cases for duplicate registration blocking, deadline checks, filtering, and applicant status updates.
5. **Git & Release Hygiene:** Configured root `.gitignore` to exclude `node_modules/` and `.env` secrets before committing and pushing to `main`.
