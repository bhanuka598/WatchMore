# Testing Guide

This document describes how to manually verify the Movie Watchlist application and which automated checks are currently available. It is a test plan, not a record that every test below has been executed.

## Test environment

1. Follow the setup instructions in [README.md](README.md).
2. Start the backend and frontend in separate terminals.
3. Confirm the API responds at `http://localhost:5000/api/health` and the app loads at `http://localhost:3000`.
4. Use a disposable movie record for create, edit, and delete checks. The backend stores data in `backend/data/movies.json`; back up that file before testing and do not use a real movie record for destructive checks.

For browser checks, verify the page at desktop and mobile widths. Use a modern browser with JavaScript enabled.

## Automated checks currently available

Run frontend checks from `frontend`:

```shell
npm run build
npm run lint
```

There are currently no frontend test scripts or test files. The backend's `npm test` script is a placeholder (`Error: no test specified`) and exits unsuccessfully; it is not an implemented test suite.

## Browser smoke tests

| ID | Test | Steps | Expected result |
| --- | --- | --- | --- |
| UI-01 | Dashboard | Open `/`. | Collection totals and recently added movies load. Empty collection, loading, and API error states are understandable. |
| UI-02 | Movie collection | Open **All Movies**. Search by part of a title, then try genre, year, status, and rating filters and each sort option. | Results and result count update correctly. Clear filters restores the full list. |
| UI-03 | Add a movie | Choose **Add Movie**. Submit with the title empty, then add a disposable movie with optional details. Try ratings below 1 and above 10. | Empty title and out-of-range rating are blocked by the form. A valid movie saves and appears in the collection. Poster preview and its broken-image fallback work. |
| UI-04 | Movie details | Click a movie card. | The selected movie's poster and details appear, including status, description, review, and optional values. Back navigation returns to the collection. |
| UI-05 | Edit a movie | Open a disposable movie's details and choose **Edit movie**. Change its title or another field and save. | The form is prefilled. Saving persists the change and returns to the updated details page. Cancel leaves the record unchanged. |
| UI-06 | Delete confirmation | Open a disposable movie's details and choose **Delete movie**. Cancel once; reopen the dialog and confirm deletion. | Cancel leaves the movie intact. Confirm removes it and returns to All Movies. Do not run this check against personal records. |
| UI-07 | Watchlist | Open **Watchlist**. Switch between All watchlist, Planned, and Watching now; search by title and change sorting. | Only planned and watching movies appear. Counts and search results match the selection. Legacy `PENDING` entries appear as Planned. |
| UI-08 | Watched history | Open **Watched**. Search and sort the completed movies. | Only watched movies appear. Watch dates, movie count, total runtime, and average rating reflect the loaded records. |
| UI-09 | Favorites | Open **Favorites**. Search, filter by status, and remove a disposable favorite. | Only favorite movies appear. Counts and average rating are correct; removing a favorite persists and removes it from this view. |
| UI-10 | Statistics | Open **Statistics**. | Collection totals, genre distribution, watch time, average rating, and monthly activity reflect the movie records. Empty data produces useful empty states. |
| UI-11 | Responsive layout | Repeat the collection, details, and form checks at a narrow mobile viewport and a desktop viewport. | Navigation, cards, forms, poster, filters, and action buttons remain usable without horizontal overflow. |
| UI-12 | API failure feedback | Stop the backend and reload a data page; restart it and use the retry action. | The page shows a clear error instead of appearing to load successfully; retry recovers once the API is available. |

### Disposable record checklist

- Use a clearly identifiable title such as `TEST - WatchMore disposable record`.
- Include a unique ID when creating the record directly through the API.
- Verify create, read, and edit behavior before testing deletion.
- Delete the disposable record after testing and verify it no longer appears in `GET /api/movies`.
- Do not restore an old data-file backup over newer movie changes. If you choose to restore a backup, first ensure no other testing or user activity has changed the data since that backup was made.

## API checks

Base URL: `http://localhost:5000`

Use Postman, `curl.exe`, or another HTTP client. For mutation checks, use a unique disposable movie and clean it up afterward.

| ID | Request | Expected result |
| --- | --- | --- |
| API-01 | `GET /api/health` | `200`; response indicates the API is healthy. |
| API-02 | `GET /api/movies` | `200`; response is a JSON array. |
| API-03 | `GET /api/movies/{existing-id}` | `200`; response contains that movie. |
| API-04 | `GET /api/movies/{unknown-id}` | `404`; response indicates the movie was not found. |
| API-05 | `POST /api/movies` with a valid disposable movie | `201`; created record is returned and appears in a subsequent list/read request. |
| API-06 | `POST /api/movies` with a missing or blank title | `400`; response indicates a title is required. |
| API-07 | `POST /api/movies` with an ID already in use | `409`; duplicate ID is rejected. |
| API-08 | `PUT /api/movies/{existing-id}` with a field update | `201`; updated record is returned and the change persists on read-back. |
| API-09 | `PUT /api/movies/{unknown-id}` | `404`; response indicates the movie was not found. |
| API-10 | `DELETE /api/movies/{disposable-id}` | `200`; subsequent read returns `404` and the record is absent from the list. |
| API-11 | `DELETE /api/movies/{unknown-id}` | `404`; response indicates the movie was not found. |
| API-12 | `GET /api/statistics` | `200`; response includes `totalMovies`, `totalWatchlistMovies`, `totalWatchedMovies`, and `totalFavoriteMovies`. |

Example request body for `POST /api/movies`:

```json
{
  "id": "replace-with-a-unique-test-id",
  "title": "TEST - WatchMore disposable record",
  "releaseYear": 2024,
  "genre": "Drama",
  "duration": 100,
  "director": "Test Director",
  "posterUrl": "",
  "description": "Temporary record for API testing.",
  "status": "PLANNED",
  "rating": "",
  "review": "",
  "isFavorite": false,
  "addedDate": "2026-01-01",
  "watchedDate": ""
}
```

The current backend checks for a movie title when creating a record, but does not enforce all of the frontend's field constraints at the API boundary. Do not treat frontend-only rating or date validation as backend validation.

## Recording results

Record each executed check as **Pass**, **Fail**, or **Not run**, with the date, environment/browser, and a short note or screenshot reference for failures. A test is a pass only when its expected behavior is observed; a successful page load alone does not verify persistence or mutation behavior.

