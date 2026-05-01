# Meeting Scheduler (Frontend + Webhook + Free Hosting)

This is a deployable Next.js meeting scheduler built for free hosting on Vercel.

## What it includes
- Frontend UI
- Server-side webhook/API route at `/api/schedule`
- Attendee management
- Ranked meeting slot suggestions
- Ready-to-deploy Next.js structure

## Run locally
```bash
npm install
npm run dev
```

## Deploy free on Vercel
1. Push this folder to GitHub.
2. Go to Vercel.
3. Import the GitHub repo.
4. Deploy.

## Webhook
POST to:
```bash
/api/schedule
```

Sample JSON:
```json
{
  "title": "Project Planning Sync",
  "date": "2026-05-05",
  "durationMinutes": 60,
  "location": "Google Meet",
  "timezone": "America/New_York",
  "preferredWindow": "afternoon",
  "description": "Discuss milestones and blockers.",
  "attendees": [
    { "name": "Alex Rivera", "email": "alex@example.com", "timezone": "America/New_York" }
  ]
}
```
