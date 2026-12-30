# TaskMaster – Smart Task Manager

A modern, responsive, full-featured To-Do List and productivity dashboard built with **React 18**, **Vite**, **HTML5**, **CSS3**, **JavaScript**, and persistent **LocalStorage**.

![React](https://img.shields.io/badge/React-18.3-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6.0-646CFF?logo=vite&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-Light%20%26%20Dark%20Mode-1572B6?logo=css3&logoColor=white)
![Storage](https://img.shields.io/badge/Storage-LocalStorage-10B981)

---

## Features

### Task Management
- **Create, edit, and delete** tasks with clean inline validation
- **Duplicate task protection** (case-insensitive normalized title check)
- **Complete & restore** tasks with instant live stats updates
- **Task descriptions**, **due dates & times**, and **3 priority levels** (`High`, `Medium`, `Low`)
- **5 organized categories**: `Personal`, `College`, `Work`, `Projects`, and `Other`
- **Confirmation dialogs** before deleting tasks, clearing completed items, or resetting data
- **Friendly toast notifications** for every action and validation feedback

### Smart Views & 6 Complete Pages
1. **Dashboard** – Live greeting, KPI cards (Total, Completed, Pending, Overdue), animated SVG completion progress ring, 7-day weekly schedule chart, category progress bars, priority distribution, and urgent Focus list
2. **My Tasks** – Full search (title & notes), filters (category, priority, status), sorting (due date, priority, title, newest), List/Grid layout switch, and Clear Completed button
3. **Today's Tasks** – Dedicated daily task view with interactive week-day selector strip, Prev/Today/Next day navigation, daily completion bar, and overdue spotlight with one-click *Reschedule to Today*
4. **Upcoming Tasks** – Interactive **7-day Weekly Board** and chronological **Agenda View** (`Tomorrow`, `Next 7 Days`, `Following Week`, `Later`) with week navigation and filters
5. **Completed Tasks** – Archive banner with total done, completion rate, and top category, plus restore, delete, and Clear All Completed actions
6. **Settings** – Light & Dark mode switcher, 4 brand gradient accent themes, custom display name, default category/priority/layout preferences, confirm-delete toggle, JSON backup **Export/Import**, sample task loader, and live LocalStorage usage display

### Design & Persistence
- Modern SaaS dashboard layout with gradient accents and smooth animations
- Responsive sidebar navigation (fixed on desktop, slide-over drawer on tablet & mobile)
- Automatic LocalStorage persistence — all tasks and settings stay saved after refreshing
- Accessible HTML5 markup with keyboard-friendly modals (`Escape` to close)

---

## Project Structure

```text
todoapplication/
├── index.html
├── package.json
├── vite.config.js
├── .gitignore
├── README.md
├── public/
│   └── favicon.svg
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── styles/
    │   ├── variables.css      # Light/dark theme tokens & accent gradients
    │   ├── global.css         # Typography, buttons, forms, animations
    │   └── layout.css         # Sidebar, header, dashboard, cards, responsive rules
    ├── utils/
    │   ├── constants.js       # Categories, priorities, accents, nav items
    │   ├── dateUtils.js       # Local timezone date helpers & formatting
    │   └── validators.js      # Form validation, duplicate detection & sanitizer
    ├── services/
    │   ├── storageService.js  # Safe LocalStorage read/write & JSON export
    │   └── sampleData.js      # Initial starter tasks dated relative to today
    ├── context/
    │   ├── TaskContext.jsx    # Task CRUD, import/export, live statistics
    │   ├── SettingsContext.jsx# Theme, accent, defaults & display name
    │   └── ToastContext.jsx   # Animated notification queue
    ├── components/
    │   ├── layout/
    │   │   ├── Sidebar.jsx
    │   │   └── Header.jsx
    │   ├── tasks/
    │   │   ├── TaskCard.jsx
    │   │   ├── TaskModal.jsx
    │   │   └── FilterBar.jsx
    │   ├── dashboard/
    │   │   ├── ProgressRing.jsx
    │   │   └── WeeklyChart.jsx
    │   └── common/
    │       ├── ConfirmModal.jsx
    │       ├── EmptyState.jsx
    │       └── ToastContainer.jsx
    └── pages/
        ├── DashboardPage.jsx
        ├── MyTasksPage.jsx
        ├── TodayTasksPage.jsx
        ├── UpcomingTasksPage.jsx
        ├── CompletedTasksPage.jsx
        └── SettingsPage.jsx
```

---

## Getting Started (Run Locally)

### Prerequisites
- [Node.js](https://nodejs.org/) v18 or higher
- `npm` (included with Node.js)

### Installation & Run
1. Clone this repository:
   ```bash
   git clone https://github.com/renukatalari484-cpu/To_Do_Application.git
   cd To_Do_Application
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
   > **Windows PowerShell tip:** If you see an execution policy error for `npm.ps1`, run `npm.cmd install` and `npm.cmd run dev` instead.
3. Start the development server:
   ```bash
   npm run dev
   ```
4. Open the local URL shown in your terminal (usually `http://localhost:5173`).

### Production Build
```bash
npm run build
npm run preview
```

---

## Extending with a Backend (Optional)
All persistence is cleanly isolated in `src/services/storageService.js`. If you later want to connect a **Node.js + Express.js + MySQL** REST API, you only need to replace the read/write functions in `storageService.js` and `TaskContext.jsx` with `fetch()` calls — no UI component changes required.

---

## Deployment & GitHub Guide
1. Stage all project files (`.gitignore` automatically excludes `node_modules/`, `dist/`, and `.env`):
   ```bash
   git status
   git add .
   ```
2. Commit your changes:
   ```bash
   git commit -m "Build TaskMaster - Smart Task Manager"
   ```
3. Push to GitHub:
   ```bash
   git push -u origin main
   ```

---

## License
This project is open source and available for personal and educational use.
