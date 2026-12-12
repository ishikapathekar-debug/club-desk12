# Club Desk

**Club Desk** is a modern, browser-based operations workspace built for college clubs, student societies, and campus organizations. It gives club secretaries, event leads, and team members a unified SaaS-style dashboard to coordinate events, assign deliverables, monitor deadlines, and surface blockers before they delay campus programs.

---

## Problem Statement

College clubs frequently coordinate events across scattered group chats, spreadsheets, and personal notes. As a result:

- Secretaries and team leads lack a single view of upcoming event readiness and overall task progress.
- Task ownership and deadlines get lost between meetings.
- Bottlenecks (such as pending venue approvals, budget sign-offs, or equipment requests) go unnoticed until the last minute.
- Handing over responsibilities or tracking workload across club members is manual and error-prone.

**Club Desk** solves this by consolidating event scheduling, task assignment, blocker tracking, and team workload visibility into one lightweight, zero-setup web application.

---

## Features

### 1. Executive Dashboard
- **Real-Time KPI Metrics**: Displays Total Events, Total Tasks, Completed Tasks, Pending Tasks, and Overall Completion Percentage.
- **Upcoming Events Snapshot**: Chronological view of upcoming club milestones with date badges, locations, and linked task completion counts.
- **Task Status Overview**: Visual segmented progress bar and per-status breakdown (`Completed`, `In Progress`, `Pending`, `Blocked`).
- **Active Blockers & Recent Activity**: Highlights unresolved blockers with one-click resolution and logs recent workspace updates.

### 2. Event Management
- Create, edit, and delete events with **Title**, **Date**, **Location**, and **Description**.
- Automatic classification into **Upcoming**, **Today**, and **Past** events.
- Dedicated filter tabs (`All Events`, `Upcoming`, `Past`) and linked task readiness indicators on every event card.

### 3. Task Management
- Create, edit, and delete tasks with **Title**, **Description**, **Assignee**, **Deadline**, **Connected Event**, and **Status** (`Pending`, `In Progress`, `Completed`, `Blocked`).
- Inline status dropdown for instant workflow updates, plus overdue deadline badges.
- Filter tasks by status pills and live keyword search across task titles, descriptions, assignees, and events.

### 4. Blocker Management
- Report blockers linked to a specific task and reporting team member.
- Option to automatically mark the linked task as `Blocked`.
- Filter between `Unresolved`, `Resolved`, and `All Blockers`.
- One-click **Mark Resolved** action that clears the blocker and restores the linked task to `In Progress` when no other unresolved blockers remain.

### 5. Team Management
- Add, edit, and remove club members with **Name** and **Role**.
- Live workload counters showing **Assigned**, **Active**, and **Completed** tasks per member.

### 6. Client-Side Persistence & Demo Reset
- All events, tasks, blockers, team members, and activity logs persist automatically in browser `localStorage` (`club_desk_workspace_v1`).
- Seeds realistic college club sample data on first launch (with dates relative to the current day).
- Includes a **Reset Demo Data** button in the sidebar with a confirmation dialog for clean live demonstrations.

### 7. Responsive SaaS UI & Validation
- Dark navy sidebar with light dashboard workspace, inline SVG icons, toast notifications, and empty states.
- Collapsible slide-over sidebar drawer and stacked responsive task cards for tablet and mobile viewports.
- Custom inline form validation on all required fields.

---

## Technologies Used

- **HTML5**: Semantic document structure and accessible dialog/tablist attributes.
- **CSS3**: Custom properties, CSS Grid & Flexbox layouts, responsive media queries, and micro-animations.
- **Vanilla JavaScript (ES6+)**: Modular IIFE architecture, event delegation, DOM rendering, and state management with zero external libraries or frameworks.
- **Browser `localStorage`**: Client-side JSON persistence across browser refreshes.

---

## Installation Instructions

No package manager, build step, backend server, or API keys are required.

1. Download or clone the project folder so the following files are in the same directory:
   - `index.html`
   - `style.css`
   - `script.js`
   - `README.md`
2. Ensure all files remain in the same root folder so relative stylesheet and script paths resolve properly.

---

## How to Run the Project

### Option 1: Open Directly in a Browser
1. Navigate to the project directory (`club desk`).
2. Double-click `index.html` (or right-click and choose **Open with** → Chrome, Edge, or Firefox).
3. The application loads immediately with pre-populated demo data.

### Option 2: Serve with a Local Static Server (Optional)
If you prefer serving over HTTP (for example, using VS Code's **Live Server** extension or any static file server):
1. Open the `club desk` folder in your editor.
2. Start Live Server on `index.html` and open the served URL in your browser.

---

## Limitations & Future Improvements

### Current Limitations
- **Single-Browser Storage**: Data is stored locally in `localStorage` on the current browser and device; it does not sync across devices or multiple simultaneous users.
- **No Authentication**: All team members share the same local workspace without user login or role-based permissions.
- **No File Attachments or Export**: Tasks and events do not currently support uploading files or exporting reports to CSV/PDF.

### Future Improvements
- **Backend Sync & Multi-User Collaboration**: Connect to a REST/WebSocket backend or cloud database so club officers can collaborate in real time.
- **Role-Based Access Control**: Add authentication with distinct permissions for Club Secretaries, Team Leads, and General Members.
- **Calendar & Export Integrations**: Add an interactive monthly calendar view, iCal (`.ics`) export for events, and CSV/JSON workspace backup/restore.
- **Deadline Reminders**: Add browser notifications or email digest reminders for upcoming event deadlines and unresolved blockers.
