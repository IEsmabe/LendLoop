# John Clarence H. Aguilar — LendLoop Implementation Progress

## Assignment scope

Trello is the assignment source. John's verified tasks are LL-FE-01, LL-FE-03, LL-FE-04, LL-FE-07, LL-FE-09, LL-INT-02, LL-INT-03, LL-INT-05, LL-INT-06, and LL-INT-07. LL-INT-03's member list omits John, but its written assignment names him for frontend work; LL-INT-04 remains excluded because its member list and written responsibility conflict.

Excluded work: LL-FE-02, LL-FE-05, LL-FE-06, LL-FE-08 (Justin Mangubat); LL-INT-01 (Ian Karl S. Esmabe); LL-BE-01 through LL-BE-11 (backend owners); LL-UI-01 (unassigned); and LL-INT-04 pending clarification. LL-INT-05 does not authorize building LL-FE-08, and LL-INT-03 does not authorize building LL-FE-05.

## Branch organization

The rebuilt work is being staged as a dependency stack so each task branch introduces one task's changes:

`LL-FE-01 → LL-INT-02 → LL-FE-03 → LL-FE-04 → LL-INT-03 → LL-FE-07 → LL-INT-05 → LL-FE-09 → LL-INT-06 → LL-INT-07`

Each task branch is based on the previous prerequisite branch. The current temporary local names use the `redo/` prefix while the published `origin/LL-FE-04` name is occupied by the earlier combined implementation. GitHub issue #4 requests that the integrator rename/archive that branch; no force-push, deletion, or merge will be performed. Task branches will be published under their exact Trello IDs after that conflict is resolved.

All new commits use John Clarence H. Aguilar (`johaguilar@adnu.edu.ph`) as author and omit a Copilot co-author trailer at John's request. Existing published commits retain their original attribution.

## Architecture

The frontend is React + Vite + JavaScript/JSX with a centralized API module and reusable UI components. The current routing remains a small History API implementation. This preserves the requested JavaScript stack; TypeScript and React Router migration is not part of this branch-history rebuild.

Mock behavior is opt-in through `?mock=1` or `localStorage.ll_mock = "1"`. Mock data is isolated from live API requests. No backend code or another member's branch is modified.

## Progress

| Task | Status | Evidence / remaining work |
|---|---|---|
| LL-FE-01 | IMPLEMENTED — NOT TESTED | Registration/login screens and app foundation are on the rebuilt branch; production build passed. Browser verification remains. |
| LL-INT-02 | IMPLEMENTED — NOT TESTED | Auth API calls use the verified register/login contracts; mock auth test and build passed. Live backend and browser verification remain. |
| LL-FE-03 | IMPLEMENTED — NOT TESTED | Search, category/condition filters, sort, item cards, and empty/error/loading states are implemented; build passed. |
| LL-FE-04 | IN PROGRESS | Item details and listing forms are implemented. The listing form validates but cannot save until its authorized integration scope is confirmed; UI/browser verification remains. |
| LL-INT-03 | TESTED — AWAITING BACKEND | Verified item list/search/detail and borrow endpoints are integrated with Bearer auth; mock tests pass. No live backend is available. |
| LL-FE-07 | IMPLEMENTED — NOT TESTED | Notification interface and empty/loading/error states are implemented. No real notification data is shown. |
| LL-INT-05 | BLOCKED BY DEPENDENCY | No verified notification, credit-score, or rewards backend routes are available in inspected backend branches through LL-BE-07. No routes are invented. |
| LL-FE-09 | NOT STARTED | Reporting interface remains to be rebuilt. |
| LL-INT-06 | BLOCKED BY DEPENDENCY | Reporting and OSA referral contracts are unavailable in inspected backend branches. No route or privacy behavior is assumed. |
| LL-INT-07 | IN PROGRESS | Auth and item mock tests pass; builds pass through LL-FE-07. Full browser and live system testing remain. |

## Verified backend contracts

| Flow | Contract | Source / status |
|---|---|---|
| Registration | `POST /api/auth/register` with `{fullName,email,password}` | Verified in LL-BE-04 |
| Login | `POST /api/auth/login` with `{email,password}` | Verified in LL-BE-04 |
| Item list/search/detail | `GET /api/items`, `GET /api/items/search`, `GET /api/items/:id` with Bearer auth | Verified in LL-BE-04 |
| Borrow request | `POST /api/borrow-requests/request` with `{userId,itemId,borrowDate,returnDate}` | Verified in LL-BE-03 |
| Notifications / score / rewards | No verified routes | Blocked; backend contracts required |
| Reporting / OSA referral | No verified route or workflow | Blocked; backend contract required |

## Testing

- LL-FE-01: `npm run build` passed.
- LL-INT-02: `npm test` passed (1 mock auth test); `npm run build` passed.
- LL-FE-03 and LL-FE-04: `npm test` passed; `npm run build` passed.
- LL-INT-03: `npm test` passed (2 mock tests); `npm run build` passed.
- LL-FE-07: `npm test` passed; `npm run build` passed.
- No live backend or browser-level verification is claimed for the rebuilt branches yet.

## Git and immediate work

- Original working tree remains on `LL-FE-04` with uncommitted fixes preserved; it has not been rewritten.
- Rebuild work is isolated in `LendLoopRebuild` on temporary task branches. Completed commits so far are `b803201` (LL-FE-01), `8670d09` (LL-INT-02), `cbb9f77` (LL-FE-03), `664b2b2` (LL-FE-04), and `d3869ab` (LL-INT-03), `cf315fd` (LL-FE-07).
- All rebuild commits are local and unmerged. GitHub issue #4 requests the old LL-FE-04 rename before exact-name task branches can be pushed.
- Next: implement/document the LL-INT-05 dependency blocker, rebuild LL-FE-09, record the LL-INT-06 blocker, add LL-INT-07 tests, verify the complete mock UI in a browser, then publish the task branches without merging.
