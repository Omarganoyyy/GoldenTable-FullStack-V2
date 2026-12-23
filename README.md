# GoldenTable

Full-stack restaurant booking app built around a floor-plan map: a restaurant's tables are placed on an image of the dining room, and guests pick a table from that map instead of a list.

- **Backend:** Node.js (ESM), Express 5, MongoDB via Mongoose, JWT auth, Joi validation, Nodemailer (Gmail) for email codes.
- **Frontend:** React 19, Vite 8, React Router 7, Axios.
- **Current state:** authentication, user accounts, the restaurant catalog API and the floor-plan table editor exist. The only feature that works end to end in the browser today is: sign up → confirm email → log in → manage a restaurant's tables. Reservations, availability, reviews and payments do not exist yet.

This README documents the API surface as it is in the code, and marks what is finished and what is not.

---

## Running locally

Requirements: Node.js, npm, a running MongoDB instance.

### Backend

```bash
cd backend
npm install
npm run dev        # node --watch src/index.js
```

The server reads its config from `backend/config/.env.dev`, and the path is hardcoded in `src/app.controller.js`, so that file must exist before the server starts. Keys it reads:

| Key | Used for |
|---|---|
| `PORT` | HTTP port (currently `3000`) |
| `DB_URI` | MongoDB connection string |
| `SALT` | password hashing rounds |
| `ENCRYPTION_SECRET` | AES encryption of the stored phone number |
| `ACCESS_USER_TOKEN_SIGNATURE` | access token signing key |
| `REFRESH_USER_TOKEN_SIGNATURE` | refresh token signing key |
| `ACCESS_TOKEN_EXPIRES_IN` | access token lifetime, in seconds (read through `Number()`) |
| `REFRESH_TOKEN_EXPIRES_IN` | refresh token lifetime, in seconds |
| `APP_EMAIL`, `APP_PASSWORD` | Gmail account and app password used to send verification and reset codes |
| `FRONTEND_ORIGIN` | optional, comma-separated CORS origins; defaults to `http://localhost:5173` |

Signup and forgot-password send real email, so `APP_EMAIL` / `APP_PASSWORD` must be valid or those two endpoints return 500.

### Frontend

```bash
cd frontend
npm install
npm run dev        # Vite dev server on http://localhost:5173
```

The API base URL is hardcoded in `frontend/src/api/client.js` as `http://localhost:3000`. It must match the backend `PORT`, and the backend's `FRONTEND_ORIGIN` must include the Vite origin, or every request fails CORS.

---

## Backend API

Routers are mounted without a version prefix (`src/app.controller.js`):

| Mount | Module |
|---|---|
| `/auth` | `src/modules/auth` |
| `/user` | `src/modules/user` |
| `/restaurant` | `src/modules/restaurant` |
| `/table` | `src/modules/table` |

Conventions that apply to the whole API:

- **Auth:** protected routes expect `Authorization: Bearer <accessToken>`. Refresh tokens are also sent in the `Authorization` header (`POST /auth/refresh-token`), not as a cookie.
- **Roles:** `customer`, `admin`, `restaurant`. Every new account is `customer`; nothing in the API can change a role.
- **Validation:** Joi runs before the controller. Failures return `400` with `{ success: false, error: { code, message }, validationError: [{ key, details: [{ message, path }] }] }`.
- **Errors:** the global handler returns `{ success: false, error: { code, message } }`. Handlers that answer directly return `{ message }` only, so success responses are not consistent: some include `success: true`, most do not.
- **Dates and times:** `date` is `DD-MM-YYYY`; `openingTime` / `closingTime` and time slots are full hours in 12-hour format, e.g. `07:00 PM`. Time-of-day logic uses `Africa/Cairo`.

Status labels used below: **done** (works as written), **not wired** (endpoint works but no frontend code calls it), **broken** (cannot be used as written), **missing** (does not exist).

### `/auth` — 7 routes

| Method | Path | Description | Status |
|---|---|---|---|
| POST | `/auth/signup` | Create a `customer` account: encrypts the phone number, hashes the password, emails a 6-digit code. Re-signing up a frozen account with its correct password restores it. | done |
| POST | `/auth/login` | Password login. Unverified email returns `403` with `code: EMAIL_NOT_VERIFIED` and `userId`; blocked accounts return `403`. Returns `{ accessToken, refreshToken }`. | done |
| POST | `/auth/confirm-email` | Verify the emailed code (10-minute TTL, 5 attempts), mark the email verified, return credentials. | done |
| POST | `/auth/resend-confirm-email` | Send a new code, 60-second cooldown. Needs `userId` in the body. | done |
| POST | `/auth/refresh-token` | Exchange a refresh token for a new token pair. | done |
| POST | `/auth/forgot-password` | Email a reset code. Returns `404` when the email has no account, which reveals whether an address is registered. | done (enumeration caveat) |
| POST | `/auth/reset-password` | Set a new password with the emailed code (5 attempts cap). | done |

There is no `POST /auth/logout`; logout lives in `/user`.

### `/user` — 10 routes

| Method | Path | Description | Status |
|---|---|---|---|
| GET | `/user/profile` | Current user; decrypts the phone number before returning it. | done |
| PATCH | `/user/profile` | Update first name, last name, phone. | done (see known issues: phone is stored unencrypted here, `profilePicture` is not accepted) |
| PATCH | `/user/change-password` | Change password with the current one; rejects reuse of previously stored passwords. | done |
| POST | `/user/logout` | Body `{ flag }`: `signoutFromAll` bumps `changeCredentialsTime`, otherwise the token's `jti` is revoked. | done |
| DELETE | `/user/freeze-account` | Customer freezes their own account (status → `blocked`). | done |
| DELETE | `/user/:userId/freeze-account-by-admin` | Admin blocks any user. | done |
| PATCH | `/user/:userId/restore-account` | Admin unblocks a user. | broken (invalid update document, see known issues) |
| DELETE | `/user/:userId/delete-account` | Admin hard-deletes a user that is already blocked. | done |
| PATCH | `/user/toggleFavourite/:restaurantId` | Add or remove a restaurant from the caller's favourites. Does not check that the restaurant exists. | done (validation gap) |
| PATCH | `/user/favourites` | List favourites with restaurant documents populated. Returns `404` when the list is empty. | not wired |

### `/restaurant` — 10 routes

| Method | Path | Description | Status |
|---|---|---|---|
| GET | `/restaurant` | Paged list (6 per page) with `name`, `description`, `location`, `vibe`, `rating` filters, `pageNumber`, and `sort` (`newest`, `oldest`, `rating`, `rating-low`). | not wired |
| GET | `/restaurant/featured` | Restaurants with `featured: true`, for the landing page. Nothing in the API can set that flag, so it is always empty. | not wired (always empty) |
| GET | `/restaurant/:slug` | One restaurant by slug. | not wired |
| POST | `/restaurant` | Create a restaurant; the slug is generated and de-duplicated. Roles: `admin`, `restaurant`. Does not record an owner. | done |
| PATCH | `/restaurant/:restaurantId` | Update name (re-slugs), description, location, vibe, opening and closing time. | done (no ownership check) |
| GET | `/restaurant/deleted` | Admin list of soft-deleted restaurants. | broken (route shadowed by `/:slug`, always 404) |
| PATCH | `/restaurant/:restaurantId/restore` | Admin un-deletes a restaurant. | done |
| DELETE | `/restaurant/:restaurantId` | Admin soft delete (`isDeleted`, `deletedAt`). | done |
| DELETE | `/restaurant/:restaurantId/permanent` | Admin hard delete, only for an already soft-deleted restaurant. | done |
| GET | `/restaurant/:slug/time-slot?date=DD-MM-YYYY` | Hourly slots between opening and closing time; past hours are dropped for today. | not wired |

All `GET /restaurant*` routes require a bearer token, so the catalog is not publicly readable.

### `/table` — 4 routes

| Method | Path | Description | Status |
|---|---|---|---|
| POST | `/table/restaurant/:restaurantId` | Create a table: `tableNumber`, `capacity` (1-12), `shape` (`circle`/`square`/`rectangle`), `position {x, y}`, `rotation` (0 or 90). Roles: `admin`, `restaurant`. | done (no ownership check) |
| PATCH | `/table/:tableId` | Update a table. | done (no ownership check) |
| GET | `/table/:restaurantId` | All tables of a restaurant, sorted by table number. Public, no token. | done |
| DELETE | `/table/:tableId` | Hard delete a table. | broken (no authentication or authorization at all) |

Table numbers are unique per restaurant (`{ restaurantId, tableNumber }`). Positions are pixel coordinates on a 1200×675 floor-plan image.

### Missing

| Method | Path | Why it matters |
|---|---|---|
| GET | `/health` | Server and DB liveness check; the frontend and any deploy target need it. |

---

## Frontend

### Routes (`src/App.jsx`)

| Path | Component | Notes |
|---|---|---|
| `/` | `HomePage` | Hero, featured restaurants, "why" section |
| `/login` | `LoginPage` | |
| `/signup` | `SignupPage` | |
| `/confirm-email` | `ConfirmEmailPage` | Reads `userId` from router state |
| `/table/:restaurantId` | `RestaurantMap` | Floor plan; editing controls appear for `admin` / `restaurant` roles |

There is no route for a profile page, favourites, reservations or settings, although the account menu (`src/components/Menu.jsx`) links to several of them.

### API layer

| File | Exposes |
|---|---|
| `src/api/client.js` | Axios instance with the access token attached, a single-flight refresh on `401`, `setTokens` / `clearTokens` / `refreshSession`, and `errorMessage()` which flattens backend validation errors into one string. The refresh token is kept in `localStorage` under `gt_refresh`. |
| `src/modules/table/table.api.js` | `getTables`, `addTable`, `updateTable`, `deleteTable` |
| `src/context/AuthContext.jsx` | `user`, `loading`, `login`, `logout`, `completeLogin`; restores the session on page load by refreshing the stored token and calling `/user/profile`. |

### Endpoints the frontend actually calls

| Endpoint | Called from |
|---|---|
| `POST /auth/signup` | `pages/SignupPage.jsx` |
| `POST /auth/confirm-email` | `pages/ConfirmEmail.jsx` |
| `POST /auth/resend-confirm-email` | `pages/ConfirmEmail.jsx` |
| `POST /auth/login` | `context/AuthContext.jsx` |
| `POST /auth/refresh-token` | `api/client.js` |
| `GET /user/profile` | `context/AuthContext.jsx` |
| `POST /user/logout` | `context/AuthContext.jsx` |
| `GET /table/:restaurantId` | `modules/table/useTables.js` |
| `POST /table/restaurant/:restaurantId` | `modules/table/useTables.js` |
| `PATCH /table/:tableId` | `modules/table/useTables.js` |
| `DELETE /table/:tableId` | `modules/table/useTables.js` |

Not called anywhere in the frontend: the restaurant catalog, featured, detail and time-slot endpoints, favourites, and password reset. `pages/FeaturedRestaurants.jsx` renders four hardcoded restaurant cards instead of calling the catalog.

---

## APIs that do not exist yet

Ordered by what blocks the product.

### Blocks booking

1. **`GET /restaurant/:slug/availability?date=&time=&guests=`** — return every table with a status (`available`, `reserved`, `too-small`) for that slot. Without it the floor map cannot show which tables are free. Depends on the reservation data model.
2. **Seat-level model, or an explicit table-level decision.** A table currently has `capacity: Number` and nothing else: no seats, no seat positions, no seat labels. The API can express "table 7 for four people", not "chair 3 at table 7". This decision changes the schema, so it has to be made before availability is built.
3. **Restaurant ownership.** `Restaurant` has no `ownerId`, and `authorization` only checks the role, so any `restaurant`-role account can edit or delete any restaurant and any table. Needed both to onboard real restaurants and to close the current hole.
4. **Role assignment.** No endpoint promotes a user to `restaurant` (owner) or `admin`. Signup always creates a `customer`, so an owner account can only be made by editing the database.
5. **Public catalog.** Every `GET /restaurant*` route requires a token, so a logged-out visitor cannot see any restaurant.
6. **Restaurant images.** No `images` field on the schema and no upload endpoint; the frontend cards expect an image URL.

### Produces incorrect bookings

7. **Closed days and date exceptions.** Only `openingTime` / `closingTime` exist, so `/time-slot` returns slots on days the restaurant is closed. Needs closed weekdays plus blackout dates, respected by the slot endpoint.
8. **Featured flag control.** Nothing can set `featured`, and `isAvailable` is never read or written.
9. **Table attributes.** No `features` (window, terrace, privacy), no minimum/maximum party size, and no `isActive` flag to take a table out of service without deleting it.

### After booking works

10. **Reviews and ratings.** No review model or endpoints; `Restaurant.rating` is a static number that nothing recalculates.
11. **Favourites, completed.** Backend exists but is unwired, and the empty list returns `404` instead of `[]`.
12. **Notifications.** No in-app notifications, and no transactional email except the OTP codes: no booking confirmation, cancellation or reminder.
13. **Contact form.** No endpoint.
14. **Admin surface.** No user listing, search or role change; the only admin abilities are freeze, restore and delete.
15. **Hardening.** No helmet and no rate limiting in `backend/package.json`, no tests, no pagination on `/table`.

---

## Known issues

- **`DELETE /table/:tableId` is unauthenticated.** The route has neither `authentication` nor `authorization` middleware, and it hard-deletes. Anyone who knows a table id can delete it.
- **`backend/config/.env.dev` is tracked in a public repository** and contains `APP_EMAIL`, `APP_PASSWORD` (a Gmail app password), `ENCRYPTION_SECRET` and both JWT signing secrets. Rotate the Gmail app password and the token/encryption secrets, move configuration to `.env` with a committed `.env.example`, and remove the file from git history.
- **`GET /restaurant/deleted` is unreachable.** It is registered after `GET /:slug`, which matches `deleted` as a slug and answers 404. Move it above the slug route.
- **`PATCH /user/:userId/restore-account` builds an invalid update document.** `restoredAt` and `restoredBy` are passed as plain fields next to `$set` / `$unset`; MongoDB rejects a non-atomic update, so the route fails.
- **`PATCH /user/profile` stores the phone number unencrypted**, while `POST /auth/signup` encrypts it. Reading the profile later decrypts a plaintext value.
- **No ownership checks on restaurant and table writes.** Any `restaurant`-role user can modify any restaurant's data.
- **`POST /auth/forgot-password` returns 404 for unknown emails**, revealing which addresses have accounts.
- **`PATCH /user/favourites` returns 404 when the list is empty**, which the frontend cannot tell apart from a failure.
- **Response shape is inconsistent.** Some handlers return `{ message, ... }`, others `{ success: true, data }`, and errors use `{ success: false, error: { code, message } }`.
- **`frontend/src/api/client.js` hardcodes `http://localhost:3000`.** It has to match the backend `PORT` and be changed for any deployed environment.
