# Career Opportunity Tracker 2.0
## User Flows

### 1. Registration Flow

1. User opens the application.
2. User selects Register.
3. User enters registration details.
4. Application validates the information.
5. Account is created.
6. User is directed to the dashboard.

Alternative paths:
- Invalid information produces an error.
- Existing email is rejected.
- Server failure produces an error message.

### 2. Login Flow

1. User opens the application.
2. User selects Login.
3. User enters email and password.
4. Application verifies credentials.
5. User is directed to their dashboard.

Alternative paths:
- Incorrect credentials produce an error.
- A logged-out user cannot access protected pages.

### 3. Add Opportunity Flow

1. User opens the dashboard.
2. User selects Add Opportunity.
3. User chooses Internship or Freelance.
4. User completes the relevant form.
5. Application validates the information.
6. Application saves the record.
7. The new record appears in the user's list.

Alternative paths:
- Missing required fields produce validation errors.
- Failed database operations produce an error.
- User cannot save a record to another user's account.

### 4. Edit Opportunity Flow

1. User opens their opportunity list.
2. User selects a record.
3. User chooses Edit.
4. User changes the relevant information.
5. Application validates the changes.
6. Application saves the updated record.
7. Updated information is displayed.

### 5. Delete Opportunity Flow

1. User opens their opportunity list.
2. User selects a record.
3. User chooses Delete.
4. Application requests confirmation.
5. User confirms deletion.
6. Application deletes the record.
7. The list is updated.

### 6. Privacy Flow

1. User logs in.
2. User requests their opportunities.
3. Server verifies the user's identity.
4. Server retrieves only records belonging to that user.
5. User sees their own opportunities.

If a user attempts to access another user's
record, the server must deny access.