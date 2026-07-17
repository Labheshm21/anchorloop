# AnchorLoop

AnchorLoop is a campus early-support MVP for students whose coursework, jobs,
sleep, money pressure, and isolation are starting to stack up.

The system is not a suicide predictor, diagnostic tool, or surveillance system.
It uses structured academic and check-in signals to help route students toward
human support earlier.

## Demo Flow

1. Student sees a weekly calendar with courses, deadlines, work shifts, and a
   biweekly check-in.
2. Student can add schedule items and update check-in answers.
3. Academic progress items can be marked as submitted, late, or missing.
4. AI-style analysis summarizes repeated concern patterns.
5. Tasks are triaged as high, normal, or can be scheduled later.
6. Student reviews and approves the exact support summary.
7. The Center for Well-Being receives the approved request.
8. Advisors and administrators see only role-appropriate information.

## Safety Boundaries

- Do not claim to predict suicide.
- Do not diagnose students.
- Do not monitor private messages.
- Do not expose individual stress scores to faculty.
- Use verified campus resources only.
- Keep crisis and emergency wording professionally reviewed.
- Human counselors and staff make support decisions.

## Local Development

Requirements:

- Node.js `>=22.13.0`

Commands:

```bash
npm install
npm run dev
npm run build
```

The main app is in `app/page.tsx`, with styling in `app/globals.css`.
Verified campus resources live in `data/campus-resources.json`.
