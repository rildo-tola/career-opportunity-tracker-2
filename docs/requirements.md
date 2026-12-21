# Career Opportunity Tracker 2.0
## Product Requirements Document

**Status:** Draft
**Version:** 0.1
**Prepared:** Day 41

## 1. Product Overview

Career Opportunity Tracker 2.0 is a full-stack web
application that helps students and early-career
professionals organise internship applications and
freelance opportunities.

Each registered user should have a private account
and a personal dashboard for managing their records.

## 2. Problem Statement

Students and early-career developers discover
opportunities across multiple websites and platforms.

Tracking deadlines, applications, contacts and
responses across these different sources can become
difficult.

The application will provide one central place to
organise and monitor these opportunities.

## 3. Target Users

- University students.
- Recent graduates.
- Early-career developers.
- Freelancers managing potential clients.

## 4. Core Features

- User registration and login.
- Personal dashboard.
- Create, view, edit and delete opportunities.
- Internship and freelance opportunity categories.
- Opportunity status tracking.
- Search and filtering.
- Persistent database storage.
- Private user-specific records.

## 5. Functional Requirements

| ID | Requirement | Priority |
|---|---|---|
| FR-01 | Users can register. | High |
| FR-02 | Users can log in and log out. | High |
| FR-03 | Users can add opportunities. | High |
| FR-04 | Users can view their opportunities. | High |
| FR-05 | Users can edit their opportunities. | High |
| FR-06 | Users can delete their opportunities. | High |
| FR-07 | Users can update opportunity statuses. | High |
| FR-08 | Users can search and filter records. | Medium |
| FR-09 | Users can view dashboard summaries. | Medium |
| FR-10 | Users can only access their own records. | High |

## 6. Non-Functional Requirements

- Responsive design.
- Secure authentication.
- Protected user data.
- Server-side access control.
- Input validation.
- Clear error messages.
- Database persistence.
- Maintainable project structure.

## 7. Out of Scope for the MVP

- Automatic job applications.
- Automatic job scraping.
- Payment processing.
- AI job matching.
- Direct messaging.
- Complex administration features.

## 8. Acceptance Criteria

Feature: Creating an opportunity
Given that a user is logged in.
When they submit an opportunity with all required fields.
Then the opportunity should be saved and appear
in their personal opportunities list.

Feature: Registering a new account
Given that a visitor is on the registration page.
When they submit valid registration details including a unique email and a valid password.
Then a new user account should be created and they should be directed to their dashboard or login screen.

Feature: Registering with a duplicate email
Given that a visitor is on the registration page.
When they submit an email address that is already registered.
Then the system should reject the registration and display an error message indicating the email is already in use.

Feature: Registration input validation
Given that a visitor is on the registration page.
When they submit the form with missing required fields or an invalid email/password format.
Then the account should not be created and validation errors should be displayed for the invalid fields.

Feature: Logging into an account
Given that a registered user is on the login page.
When they submit their valid email and password.
Then they should be authenticated and redirected to their personal opportunities dashboard.

Feature: Viewing personal opportunities list
Given that a user is logged in and has saved opportunities.
When they navigate to their opportunities list.
Then only the opportunities created by that user should be displayed with their key details.

Deleting an existing opportunity
Given that a user is logged in and viewing one of their saved opportunities.
When they select the delete option and confirm the deletion.
Then the opportunity should be permanently removed and no longer appear in their personal opportunities list.

## 9. Open Questions

Decisions that still need to be made:

- What fields should an opportunity contain? (i believe status, deadline, name of business/opportunity, location, type(remote, on-site, hybrid))
- Should internship and freelance statuses differ?(maybe but shouldnt differ by too much)
- What should appear on the dashboard?(internship tab/freelance tab, Hello "name", etc)
- Should document attachments be supported?
- What authentication and password recovery
  behaviour should be included?

## 10. Technical Decisions

**Status:** Not yet finalised.

The technology stack and architecture will be
selected after requirements have been reviewed.