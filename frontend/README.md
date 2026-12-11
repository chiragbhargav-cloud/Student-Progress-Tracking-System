# Campus — Student Progress Tracker

A React and Tailwind CSS dashboard for college faculty to filter students by branch and course, organize project teams, and record individual and team internal marks. Student records are served by the Express API and stored in MongoDB.

Internal assessment totals are calculated from individual marks (out of 30) and team marks (out of 10), for a total of 40. The dashboard includes CSE, IT, ECE, and ME branches; faculty can add students and choose their branch, course, team, and role. See the project root README for backend and database setup.

## Run locally

From the project root, run:

```bash
npm --prefix frontend install
npm --prefix frontend run dev
```

Open the URL Vite prints (usually `https://student-progress-tracking-system-1-apey.onrender.com`). Do not open `index.html` directly; Vite needs to serve the React entry point.

To create a production build from the project root, run `npm --prefix frontend run build`.
