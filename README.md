# Recruitment Management 360

A Next.js recruitment platform featuring dedicated **HR Recruiter** and **Candidate** workspaces.

## Architecture

[![Architecture diagram](https://gitdiagram.com/diagram-badge.svg)](https://gitdiagram.com/kailash727/recruitment-management-360?utm_source=readme&utm_medium=badge)

- [Interactive Mermaid Architecture Diagram](./ARCHITECTURE.md)

<img src="./public/architecture-diagram.jpg" alt="Recruitment Management 360 Architecture" width="100%" />

## Tech Stack

- **Framework:** Next.js 16 (App Router, Turbopack)
- **UI:** React 19, Tailwind CSS v4, Lucide React
- **State / Data:** TanStack React Query v5

## Prerequisites

- **Node.js** 20 or later
- **npm** (included with Node.js)

## Getting Started

1. **Clone the repository**

   ```bash
   git clone https://github.com/kailash727/Recruitment-Management-360.git
   cd Recruitment-Management-360
   ```

   *(If you are working from the parent workspace folder, `cd client` first.)*

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Run the development server**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000) in your browser. (If port `3000` is in use, Next.js will automatically use the next available port such as `3001`.)

## Production Build

For the smoothest performance without dev-mode compilation overhead:

```bash
npm run build
npm run start
```

Then open [http://localhost:3000](http://localhost:3000).

## Available Scripts

| Script | Description |
| :--- | :--- |
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Build the production bundle |
| `npm run start` | Run the compiled production server |
| `npm run lint` | Run ESLint |

## Workspaces

- `/` — Workspace selector
- `/hr` — HR Workspace (Overview, Jobs, Candidates, Interviews, Offers, Analytics, and AI Assistant)
- `/candidate` — Candidate Workspace (Dashboard, Browse Jobs, My Applications, Insights, Profile, and Settings)
