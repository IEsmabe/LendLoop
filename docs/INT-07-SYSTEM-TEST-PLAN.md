# LendLoop INT-07 — System-wide Test Plan and Bug Log

## Purpose
Run end-to-end checks against the integrated LendLoop application. Record actual results in the Result column during local testing. Do not mark a test as Passed until it has been run in the agreed test environment.

## Test environment
- Frontend: React + Vite
- Backend: Node.js + Express
- Database: MongoDB
- Test accounts: at least two verified `@adnu.edu.ph` student accounts (Student A and Student B); an ADMIN account is needed for report review.
- Keep `.env` private. Never commit credentials, JWT secrets, or database connection strings.

## Startup checklist
1. Confirm the local working branch is `LL-INT-07`.
2. Pull the latest branch changes.
3. Confirm MongoDB Atlas/local MongoDB is reachable and the backend IP/network access is configured.
4. Start the backend and confirm the database connection succeeds.
5. Start the Vite frontend in a separate terminal.
6. Open the frontend URL and use the browser developer console/network panel when an action fails.

## End-to-end test cases

| ID | Area | Steps | Expected result | Result |
|---|---|---|---|---|
| T01 | Registration | Register a new `@adnu.edu.ph` account with valid details | Account is created and verification flow is shown | Not run |
| T02 | Domain validation | Try registering with a non-ADNU email | Registration is rejected with a clear message | Not run |
| T03 | Login/logout | Log in with a verified student account, then log out | Session is established and cleared correctly | Not run |
| T04 | Profile | Open Profile and Account screens | Signed-in user's details are displayed; navigation remains usable | Not run |
| T05 | Discover/search | Open item discovery, search for an item, open its details | Results and item details load from the API | Not run |
| T06 | Create listing | Create a listing with valid required fields | Listing is saved and appears in discovery | Not run |
| T07 | Borrow request | Student A requests Student B's available item using valid dates | Request is stored and visible to both relevant users | Not run |
| T08 | Borrow authorization | Student A attempts to approve their own request for Student B's item | API rejects the action; only the owner can approve/reject | Not run |
| T09 | Borrow status | Student B approves or rejects Student A's pending request | Status changes once; conflicting repeat actions are rejected | Not run |
| T10 | Borrowing limit | Attempt requests/approvals at and beyond the agreed active-loan limit | Backend enforces the agreed limit and returns a clear error | Not run |
| T11 | Chat | Student A starts a chat from Student B's item and sends a message | Conversation and message persist; sender and timestamp are correct | Not run |
| T12 | Chat privacy | Attempt to retrieve a conversation as a non-participant | API returns an authorization error | Not run |
| T13 | Notifications | Create a borrow request, then check the item owner's notifications | Owner receives a notification with correct title/message and unread state | Not run |
| T14 | Notification read state | Mark one notification read, then mark all read | Only the signed-in user's notifications are updated; unread count changes | Not run |
| T15 | Credit score | Open Credit & rewards while signed in as Student A, then Student B | Each account receives only its own score record | Not run |
| T16 | Rewards | Open reward history for both students | Each account sees only its own reward records and total | Not run |
| T17 | Submit report | Submit a report using a valid subject type, existing subject ID, category, and description | Report is stored and a confirmation is shown | Not run |
| T18 | Report validation | Submit with missing/invalid subject ID, category, or short description | API rejects invalid input with a clear error | Not run |
| T19 | Report privacy | Try retrieving/updating reports as a STUDENT | API denies report-management access | Not run |
| T20 | OSA referral | As ADMIN, update a report to `referred_to_osa` with notes | Referral status, timestamp, reviewer, and notes are stored | Not run |
| T21 | Regression | Repeat login, discover, borrow, chat, notifications, and reports after fixes | Previously working flows still work | Not run |

## API checks

- `GET /api/notifications` — authenticated user's notifications only
- `PATCH /api/notifications/:id/read` — mark one owned notification as read
- `PATCH /api/notifications/read-all` — mark all of the current user's notifications as read
- `GET /api/credit-score/me` — current user's credit score
- `GET /api/rewards/me` — current user's reward total and history
- `POST /api/reports` — submit a report
- `GET /api/reports` — ADMIN only
- `PATCH /api/reports/:id/status` — ADMIN only

## Known implementation notes to verify

1. Chat uses periodic polling (approximately every five seconds), not WebSocket-based instant delivery.
2. The credit-score endpoint creates a starting score record of 500 if the signed-in student has none. Scoring changes still depend on group-approved scoring rules.
3. The rewards endpoint returns recorded rewards. Reward-awarding events/point values must be confirmed by the group before being activated; do not present provisional values as approved policy.
4. OSA referral is represented by a report status and referral metadata. The prototype does not send a live email/message or integrate with an OSA system.
5. A successful API response does not replace testing the full UI flow with two student accounts and an ADMIN reviewer.

## Bug log

| Bug ID | Screen/API | Steps to reproduce | Actual result | Expected result | Severity | Assigned to | Status |
|---|---|---|---|---|---|---|---|
| B-001 |  |  |  |  |  |  | Open |

## Test summary

- Total test cases: 21
- Passed: 0 (update after running tests)
- Failed: 0 (update after running tests)
- Blocked: 0 (update after running tests)
- Remaining critical issues: To be completed after local testing

## Sign-off
Do not mark INT-07 complete until critical flows have been run, defects have been retested, and remaining known issues have been documented.
