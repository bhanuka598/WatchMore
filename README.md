# Movie Watchlist

A personal movie collection and watch-history app. Add movies manually, organize them by viewing status, rate and review titles, and explore your collection through search, filters, and statistics.

## Features

- Dashboard with collection totals and recently added movies
- Movie collection with title search, filters, and sorting
- Watchlist views for planned and currently watching movies
- Watched history with watched dates, watch time, and average rating
- Favorites view with status filters and persistent remove-from-favorites action
- Movie details, including poster, description, rating, and personal review
- Add, edit, and delete movie records
- Responsive dark-themed interface

## Technology

- Frontend: React, Vite, Tailwind CSS, React Router, Axios, and Lucide
- Backend: Node.js and Express
- Storage: local JSON file (`backend/data/movies.json`)

There is no database, authentication, streaming integration, or external movie-data API.

## Requirements

- Node.js and npm

## Setup

The frontend and backend run separately. Open a terminal for each service.

### 1. Set up the backend

```shell
cd backend
npm install
```

Create `backend/.env` with:

```dotenv
PORT=5000
```

The backend reads movie records from `backend/data/movies.json`. If the file does not exist yet, create the `backend/data` directory and initialize the file with an empty JSON array:

```json
[]
```

Start the backend:

```shell
npm run dev
```

The API will be available at `http://localhost:5000`.

### 2. Set up the frontend

In a second terminal, from the project root:

```shell
cd frontend
npm install
npm run dev
```

Open `http://localhost:3000` in your browser. The frontend is configured to call the API at `http://localhost:5000/api`.

## Useful commands

Run these from the `frontend` directory:

```shell
npm run dev
npm run build
npm run lint
```

Run these from the `backend` directory:

```shell
npm run dev
npm start
```

## API

| Method | Route | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Check that the API is running |
| `GET` | `/api/movies` | List movie records |
| `GET` | `/api/movies/:id` | Get a movie by ID |
| `POST` | `/api/movies` | Create a movie |
| `PUT` | `/api/movies/:id` | Update a movie |
| `DELETE` | `/api/movies/:id` | Delete a movie |
| `GET` | `/api/statistics` | Get collection totals |

Movie records use these fields:

```json
{
  "id": "unique-id",
  "title": "Movie title",
  "releaseYear": 2024,
  "genre": "Drama",
  "duration": 120,
  "director": "Director name",
  "posterUrl": "https://example.com/poster.jpg",
  "description": "Movie summary",
  "status": "PLANNED",
  "rating": 8,
  "review": "Personal review",
  "isFavorite": false,
  "addedDate": "2024-01-01",
  "watchedDate": ""
}
```

Supported movie statuses in the frontend are `PLANNED`, `WATCHING`, and `WATCHED`. The `rating` is optional and uses a scale from 1 to 10.

## Data and privacy

Movie data is stored locally by the backend in `backend/data/movies.json`. The repository ignores this file and `.env`; keep backups of your movie data if you need to preserve it. Do not commit credentials or private data.
