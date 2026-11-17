# John Clarence H. Aguilar — LendLoop Implementation Progress

> Owner: **John Clarence H. Aguilar** (Frontend developer / tester)
> Repository: `https://github.com/IEsmabe/LendLoop.git`
> Trello export inspected: `../references/YsPaMnp0 - lendloop (1).json`
> Design reference inspected: `../references/design-reference/`

---

## 1. Assignment verification (source of truth: Trello JSON)

John Clarence H. Aguilar's Trello member id: `6ad08c31cce3d9b776ef47c3`.

### 1.1 Verified assigned tasks

| Task ID | Title | Role | Member list contains John? | Written assignment contains John? | Verified? |
|---|---|---|---|---|---|
| LL-FE-01 | Build registration and login screens | Frontend | Yes | Yes | ✅ Assigned |
| LL-FE-03 | Build item listing and search interface | Frontend | Yes | Yes | ✅ Assigned |
| LL-FE-04 | Build item details and listing creation screens | Frontend | Yes | Yes | ✅ Assigned |
| LL-FE-07 | Build notification interface | Frontend | Yes | Yes | ✅ Assigned |
| LL-FE-09 | Build item reporting interface | Frontend | Yes | Yes | ✅ Assigned |
| LL-INT-02 | Integrate registration and login | Frontend | Yes | Yes | ✅ Assigned |
| LL-INT-03 | Integrate item search and borrowing workflows | Frontend | No | Yes | ✅ Assigned by written responsibility; member-list discrepancy recorded in §3 |
| LL-INT-05 | Integrate notifications, credit scores, and rewards | Frontend | Yes | Yes | ✅ Assigned |
| LL-INT-06 | Integrate reporting and OSA referral | Frontend | Yes | Yes | ✅ Assigned |
| LL-INT-07 | Perform system-wide testing and bug fixing | Frontend / tester | Yes | Yes | ✅ Assigned |

### 1.2 Excluded tasks (not assigned to John Clarence H. Aguilar)

| Task ID | Title | Assigned to | Reason for exclusion |
|---|---|---|---|
| LL-INT-04 | Integrate chat and messaging | Ian Karl S. Esmabe (Integrator), Justin Mangubat (Frontend), Erice Matthew Isaiah Cama (Backend) | **Discrepancy** — see §3 |
| LL-FE-02 | Student profile and account screens | Justin Mangubat | Not assigned |
| LL-FE-05 | Borrowing request and loan management screens | Justin Mangubat | Not assigned |
| LL-FE-06 | Student chat interface | Justin Mangubat | Not assigned |
| LL-FE-08 | Credit score and rewards UI | Justin Mangubat | Not assigned (LL-INT-05 only covers *integrating* these values, not building the screen) |
| LL-BE-01…11 | All backend tasks | Jan Africa / Erice Matthew Isaiah Cama | Backend, not assigned |
| LL-INT-01 | Repository and initial project structure | Ian Karl S. Esmabe | Integrator, not assigned |
| LL-UI-01 | Figma mock screens | (unassigned) | Not assigned |

### 1.3 Scope boundaries

- For **LL-INT-05**, the credit-score/rewards *screen* belongs to LL-FE-08 (Justin Mangubat). John's responsibility is the **frontend integration** of those values with their backend endpoints, not building a competing screen.
- For **LL-INT-03**, the borrowing *management screens* belong to LL-FE-05 (Justin Mangubat). John's responsibility is the item search/details interface and connecting the **borrow action** to the existing borrowing endpoint.
- No backend route, model, controller, or business rule is implemented by John.

---

## 2. Reference inspection

### 2.1 Trello JSON

- File: `YsPaMnp0 - lendloop (1).json` (board “LendLoop”, 4 lists, 28 cards, 6 members, 225 actions).
- Only one card comment exists (Ian's repository link), so card descriptions are the authoritative assignment text.
- Full descriptions were read for all 28 cards before deciding scope.

### 2.2 Figma extracted source

- Folder: `design-reference/` (React + Vite + Tailwind Figma Make export).
- `src/App.tsx` contains the single-shell mock: sidebar, top bar, Home, Discover, item detail, My loans, Messages, Notifications, Profile, Reports.
- `src/index.css` contains the design tokens and component classes.
- **Relevant to John's tasks:** Discover + `ItemCard` (LL-FE-03), detail grid + request box (LL-FE-04), Notifications list (LL-FE-07), Reports form + OSA queue (LL-FE-09).
- **Not present in the mock:** registration/login screens. LL-FE-01 therefore reuses the design tokens/buttons/form language but has no dedicated mock frame. This is documented as a design gap.

---

## 3. Assignment discrepancies

| Task ID | Member list | Written assignment | Dispute | Decision |
|---|---|---|---|---|
| LL-INT-04 | Includes `6ad08c31…` (John) | “Ian Karl S. Esmabe (Integrator), Justin Mangubat (Frontend), Erice Matthew Isaiah Cama (Backend)” | John is in the member list but is **not** named in the written assignment; the frontend role is explicitly given to Justin Mangubat. | **Excluded.** Not implemented. Flagged for clarification. |

LL-INT-03's member list contains only Ian (`67bbd261…`), but the written assignment explicitly names “John Clarence H. Aguilar and Justin Mangubat (Frontend)”. Because the written assignment is the responsibility statement and matches the expected task list, LL-INT-03 is treated as assigned and the member-list omission is recorded here.

---

## 4. Repository reconnaissance

- `main` is a starter branch (`.gitignore`, `README.md`, `LL-FE-02` placeholder). All real work is on feature branches.
- The original starter code had no React/Vite scaffold. The current `LL-FE-04` branch contains the React/Vite frontend under `frontend/src/`; other developers' branches remain untouched.
- Remote branches verified during this audit: `LL-BE-02` through `LL-BE-07`, `LL-FE-02`, `LL-FE-04`, `LL-FE-05`, and `main`. No remote `LL-FE-01`, `LL-FE-03`, `LL-FE-07`, `LL-FE-09`, or `LL-INT-*` branches were found.
- Backend is Node/Express + Mongoose + JWT + bcrypt + nodemailer. Branches are divergent (`server/` vs `Backend/`), so the integrator must reconcile them.

### 4.1 Backend contracts inspected

| Feature | Verified method & path | Used by frontend | Source branch |
|---|---|---|---|
| Register | `POST /api/auth/register` `{fullName,email,password}` | Yes | LL-BE-04 |
| Login | `POST /api/auth/login` `{email,password}` → `{token,user}` | Yes | LL-BE-04 |
| Verify email | `POST /api/auth/verify-email` `{token}` | No | LL-BE-04 |
| Resend verification | `POST /api/auth/resend-verification` `{email}` | No | LL-BE-04 |
| Current user | `GET /api/auth/me` (Bearer) | No | LL-BE-04 |
| List items | `GET /api/items?page=&limit=` (Bearer) | Yes | LL-BE-04 |
| Search items | `GET /api/items/search?keyword=&category=&condition=` (Bearer) | Yes | LL-BE-04 |
| Item detail | `GET /api/items/:id` (Bearer) | Yes | LL-BE-04 |
| Create item | `POST /api/items` (Bearer) | Yes | LL-BE-04 |
| Update item | `PUT /api/items/:id` (Bearer) | Yes | LL-BE-04 |
| Delete item | `DELETE /api/items/:id` (Bearer) | No | LL-BE-04 |
| Borrow request | `POST /api/borrow-requests/request` | Yes | LL-BE-03 |
| Borrow decisions | `PUT /api/borrow-requests/:id/approval` | No | LL-BE-03 |

### 4.2 Missing backend (blockers)

- Notifications API (LL-BE-08, Jan) — **not implemented**.
- Credit score API (LL-BE-09, Erice) — **not implemented**.
- Rewards API (LL-BE-10, Jan) — **not implemented**.
- Reporting/OSA API (LL-BE-11, Erice) — **not implemented**.
- The chat router (`server/routes/chat.js`) exists on LL-BE-07 but is not mounted in `server.js` and belongs to LL-INT-04 (excluded).

---

## 5. Implementation plan

### 5.1 Architecture decision

The project is implemented as a **React + Vite application using JavaScript/JSX**, not standalone HTML pages. It has reusable components and a centralized API module. This differs from the current governance target of **TypeScript and React Router**: no TypeScript files or React Router dependency are present, and `App.jsx` uses custom History API routing. This deviation is recorded for alignment; no architecture migration was made during this audit.

```
frontend/
  index.html                # Vite host document
  src/
    App.jsx                 # lightweight client-side route handling
    api.js                  # API client and opt-in mock adapter
    components/ui.jsx       # shared shell, controls, item card, metrics
    index.css               # Tailwind import and page-specific styles
    pages/
      AuthPage.jsx          # LL-FE-01 / LL-INT-02
      DiscoverPage.jsx      # LL-FE-03 / LL-INT-03
      ItemDetailsPage.jsx   # LL-FE-04 / LL-INT-03
      ListingPage.jsx       # LL-FE-04
      NotificationsPage.jsx # LL-FE-07 / LL-INT-05
      ReportsPage.jsx       # LL-FE-09 / LL-INT-06
    utils.js                # shared date/format utilities
  assets/lendloop.css       # Figma-derived responsive visual system
```

Mock mode is opt-in (`?mock=1` or `localStorage.ll_mock = "1"`) for isolated frontend development. Live mode targets the existing auth/items/borrow contracts. The notification, credit/rewards, and report route strings in `frontend/src/api.js` are assumptions only; no matching routes were found in the inspected remote backend branches, so they are not verified live integrations.

### 5.2 Branch plan

The repository names task branches using their Trello IDs. Existing local branches include `LL-FE-01`, `LL-FE-03`, and the current `LL-FE-04`. The React migration puts shared routing, API, and UI components together with John's assigned screens on `LL-FE-04`; creating task branches that duplicate that complete app would not isolate ownership or reduce conflicts. The older `LL-FE-01` and `LL-FE-03` commits contain the superseded standalone-page versions and are not being pushed. No other member branch is modified.

### 5.3 Implementation order

1. LL-FE-01 and LL-INT-02 (registration/login).
2. LL-FE-03 and LL-INT-03 (discovery, details, borrowing request).
3. LL-FE-04 (listing details and create/edit).
4. LL-FE-07 and LL-INT-05 (notifications and student metrics integration).
5. LL-FE-09 and LL-INT-06 (student reporting interface/integration).
6. LL-INT-07 (frontend checks and documentation).

### 5.4 Testing strategy

- Production bundle: `cd frontend && npm run build`.
- API workflow test: `cd frontend && npm test` (Node's built-in test runner, opt-in mock adapter).
- Live backend contracts for auth, item search/listing, and borrowing were checked against the available `LL-BE-03`/`LL-BE-04` branches. No browser automation or live backend is available in this checkout, so no UI/browser or live end-to-end result is claimed.
- Audit rerun on 2026-11-17: `npm test` passed (1 test); `npm run build` passed. These checks cover the API mock flow and production compilation, not rendered UI or live service behavior.
- Do not claim live end-to-end integration without a reachable backend.

---

## 6. Progress log

| Task | Status | Branch | Notes |
|---|---|---|---|
| LL-FE-01 | IMPLEMENTED — NOT TESTED | `LL-FE-04` | Auth page and API mock covered; rendered form has not been browser-tested |
| LL-FE-03 | IMPLEMENTED — NOT TESTED | `LL-FE-04` | Discovery/search/filter/sort page exists; UI and live item APIs not exercised |
| LL-FE-04 | IMPLEMENTED — NOT TESTED | `LL-FE-04` | Details and create/edit forms exist; rendered UI not browser-tested |
| LL-FE-07 | IMPLEMENTED — NOT TESTED | `LL-FE-04` | Notification page and mock API paths exist; real notification service is unavailable |
| LL-FE-09 | IMPLEMENTED — NOT TESTED | `LL-FE-04` | Report form exists; rendered UI and private handling are not verified |
| LL-INT-02 | IN PROGRESS | `LL-FE-04` | Mock auth flow tested; logout does not clear App's in-memory session state (see §8) |
| LL-INT-03 | IMPLEMENTED — NOT TESTED | `LL-FE-04` | Mock API flow passes and available source contracts match; no live server/UI E2E |
| LL-INT-05 | BLOCKED BY DEPENDENCY | `LL-FE-04` | Notification/score/rewards paths are unverified assumptions; backend routes unavailable |
| LL-INT-06 | BLOCKED BY DEPENDENCY | `LL-FE-04` | `/api/reports` and OSA workflow are unverified; reporting backend unavailable |
| LL-INT-07 | IN PROGRESS | `LL-FE-04` | One mock API workflow test and build pass; full system acceptance/E2E not performed |

---

## 7. Git status

- Current branch: `LL-FE-04`.
- React/JavaScript migration, assigned frontend screens, and frontend tests are committed as `8a337d6` on this branch.
- `LL-FE-04` is pushed to `origin/LL-FE-04`. Earlier `LL-FE-01` and `LL-FE-03` HTML commits remain local and unpushed because the React migration supersedes those standalone pages.
- Worktree was clean before this documentation-only audit update. Only `LL-FE-04` is synchronized with a remote John task branch; `LL-FE-01` (`60f032d`) and `LL-FE-03` (`0356dd4`) are local-only historical branches. The FE-04 linearly contains those commits.
- No task branch is merged into `main`; no other member's branch was modified.
- Push status: `LL-FE-04` published; no PR or merge created.

---

## 8. Blockers

1. **LL-INT-05 / LL-INT-06 are blocked** — notification, credit-score, rewards, and reporting backend routes are not present in the inspected remote backend branches (which currently stop at LL-BE-07). The frontend currently contains assumed route strings; confirm contracts with the integrator/backend owners before claiming live integration.
2. **LL-INT-04 assignment discrepancy** — excluded pending clarification.
3. **Backend branches are divergent** (`server/` vs `Backend/`); the integrator must reconcile them before end-to-end tests can run against a single backend.
4. **Authentication logout state bug** — the shell clears local storage but not the `session` state owned by `App`, so navigation redirects the user back to the signed-in area. LL-INT-02 acceptance is not met until fixed.
5. **Unverified API/privacy assumptions** — notification/score/rewards/report paths have no matching routes in the inspected remote backend branches. The report page also claims report details are not shown to other students, which cannot be verified without the reporting backend.
6. **Presentation and architecture follow-ups** — real items without `imageUrl` receive unrelated stock photos; some component CSS is duplicated between `src/index.css` and `assets/lendloop.css`; current governance expects TypeScript/React Router, while this implementation is JavaScript with custom routing.
