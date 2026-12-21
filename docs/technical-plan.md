# Career Opportunity Tracker 2.0
## Preliminary Technical Plan

**Status:** Proposed, not final.

## 1. Frontend

Proposed:
- Next.js
- TypeScript
- Tailwind CSS

Responsibilities:
- Display application pages.
- Handle forms and user interactions.
- Display dashboard information.
- Show validation and error messages.

## 2. Backend

Proposed:
- Next.js server-side functionality.

Responsibilities:
- Process application requests.
- Validate submitted data.
- Enforce user permissions.
- Handle opportunity operations.
- Communicate with the database.

## 3. Database

Proposed:
- PostgreSQL.

Initial entities:
- Users
- Opportunities

Each opportunity must be associated with its
owner through a user identifier.

## 4. Authentication

Use an established authentication solution
rather than building password security from scratch.

The implementation must protect private pages
and user-specific records.

## 5. Security Requirements

- Validate data on the server.
- Never expose database credentials.
- Never commit secrets to GitHub.
- Enforce record ownership on the server.
- Use secure authentication practices.
- Do not trust frontend-only permission checks.

## 6. Development Workflow

1. Finalise product requirements.
2. Review user stories and user flows.
3. Design the technical architecture.
4. Plan the database.
5. Set up the development environment.
6. Implement small features incrementally.
7. Test each feature.
8. Review AI-generated code.
9. Deploy the application.

## 7. Pending Decisions

- Final authentication provider.
- Database hosting provider.
- Database access approach.
- Deployment platform.
- Exact opportunity fields.
- Whether document attachments are needed.

These decisions must be reviewed before
implementation begins.