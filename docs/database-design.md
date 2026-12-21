# Career Opportunity Tracker 2.0
## Preliminary Database Design

**Status:** Draft
**Version:** 0.1

## 1. Database Technology

Proposed database: PostgreSQL

The application will use a relational database
to store users and their opportunities.

## 2. Database Tables

### Users

Purpose:
Stores registered user profile information.

Columns:
- id (UUID, Primary Key)
- email (TEXT, Unique, Not Null)
- full_name (TEXT, Not Null)
- auth_provider_id (TEXT, Unique)
- created_at (TIMESTAMPTZ)

Note:
Authentication credentials will be managed
by an established authentication provider.
Plaintext passwords will not be stored here.

### Opportunities

Purpose:
Stores internship applications and freelance leads.

Columns:
- id (UUID, Primary Key)
- user_id (UUID, Foreign Key)
- type (TEXT)
- organization_name (TEXT)
- title (TEXT)
- description (TEXT)
- location (TEXT)
- work_arrangement (TEXT)
- source_url (TEXT)
- contact_name (TEXT)
- contact_email (TEXT)
- deadline (DATE)
- status (TEXT)
- notes (TEXT)
- created_at (TIMESTAMPTZ)
- updated_at (TIMESTAMPTZ)

## 3. Relationships

One user can own multiple opportunities.

Each opportunity must belong to one user.

Relationship:
Users (1) -> Opportunities (Many)

## 4. Proposed Opportunity Types

- Internship
- Freelance

## 5. Proposed Internship Statuses

- Saved
- Preparing
- Applied
- Assessment
- Interview
- Offer
- Rejected
- Withdrawn

## 6. Proposed Freelance Statuses

- Saved
- Contacted
- Replied
- Meeting
- Proposal Sent
- Won
- Lost
- Not Pursuing

## 7. Security Considerations

- Each opportunity must have an owner.
- Users must only access their own records.
- Server-side authorization is required.
- Database credentials must remain secret.
- Authentication should use an established solution.

## 8. Open Decisions

- Final authentication provider.
- Final database hosting provider.
- Exact required and optional opportunity fields.
- Account deletion policy.
- Whether opportunity status history is required.
- Whether document attachments are required.