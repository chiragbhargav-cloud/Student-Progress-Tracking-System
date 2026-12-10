# Campus Student Progress Tracker

College student progress dashboard built with React, Tailwind CSS, Express, and MongoDB.

## Requirements

- Node.js 20.19+ or 22.12+
- MongoDB running locally, or a MongoDB Atlas connection string

## Start the backend

In `backend`, copy `.env.example` to `.env` and set `MONGODB_URI` to your MongoDB connection string. Then run:

```powershell
npm --prefix backend install
npm --prefix backend run dev
```

The API starts at `http://localhost:5000`. Check `http://localhost:5000/api/health` to verify its database connection.

To load the sample students into an empty database, run this once in another terminal:

```powershell
npm --prefix backend run seed
```

The seed command skips if student records already exist.

## Start the frontend

```powershell
npm --prefix frontend install
npm --prefix frontend run dev
```

Open the Vite URL (usually `http://localhost:5173`). Vite proxies `/api` requests to the backend. For a separately hosted frontend, set `VITE_API_URL` to the backend API base URL and configure `CLIENT_URL` in the backend environment.

## API

- `GET /api/health` — API and database status
- `GET /api/students` — list student records
- `POST /api/students` — create a student
- `PUT /api/students/:id` — update a student's details or marks
- `DELETE /api/students/:id` — delete a student

Internal marks are validated as individual marks out of 30 plus team marks out of 10. Roll numbers are unique.
