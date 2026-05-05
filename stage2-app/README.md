# Stage 2 Notification Frontend

This React application implements Stage 2 requirements for the notification frontend.

## Features
- `All Notifications` page with pagination, filters, and new/viewed status
- `Priority Inbox` page showing top `n` notifications by weight and recency
- Responsive Material UI layout for desktop and mobile
- API integration with fallback sample data if the evaluation API is unavailable
- Local storage persists viewed notification state

## Run locally
1. Open a terminal in `stage2-app`
2. Run `npm install`
3. Run `npm start`
4. Visit `http://localhost:3000`

## API configuration
If the evaluation environment requires an authorization token, set:

```bash
REACT_APP_NOTIFICATION_API_KEY=your_token_here
```

Then restart the app.
