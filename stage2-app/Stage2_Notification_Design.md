# Stage 2 Notification Frontend Design

## Goals
- Build a responsive React application using Material UI.
- Provide two separate pages: `All Notifications` and `Priority Inbox`.
- Allow filtering by notification type and control the displayed page/limit.
- Distinguish new and viewed notifications in the UI.
- Handle API errors gracefully and provide a fallback dataset.

## Architecture
- `stage2-app/src/App.js`
  - Uses `react-router-dom` for navigation between pages.
  - Displays an app bar with two tabs and a mobile-friendly layout.
- `stage2-app/src/NotificationsPage.js`
  - Fetches paginated notifications from the API.
  - Supports type filters, limit selection, and pagination.
  - Shows new/viewed badges and allows marking notifications as viewed.
- `stage2-app/src/PriorityPage.js`
  - Fetches top priority notifications using a front-end priority scoring model.
  - Supports a top-N selector and notification type filtering.
  - Displays the highest-priority notifications first.
- `stage2-app/src/NotificationService.js`
  - Wraps API access and normalizes responses.
  - Computes priority scores using type weights and recency.
  - Persists viewed state in `localStorage`.
  - Includes fallback mock data when the API is not reachable.

## Notification priority model
- `placement`: highest weight
- `result`: medium weight
- `event`: lower weight
- Recency is combined with category weight to compute an effective priority score.

## Running
- Install dependencies: `cd stage2-app && npm install`
- Start dev server: `npm start`
- Open: `http://localhost:3000`

## Notes
- The app uses Material UI for all main styling and layout.
- The fallback path keeps the UI functional even when the evaluation API returns authorization or network errors.
