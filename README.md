`# Golden Table — API Plan by Phase`



`` Base URL: `/api/v1` ``

`Stack: React + Node/Express + MongoDB (Mongoose) + JWT + bcrypt + Helmet + rate limiting.`



`Each phase lists the backend endpoints, the frontend pieces that consume them,`

`and a "done when" check. Don't start a phase until the previous one passes`

`its check, because later phases depend on earlier data (you can't reserve a`

`table without users, restaurants and tables).`



`**Conventions for every phase (set these up once in Phase 0):**`

`` - Response shape: `{ success: true, data }` or `{ success: false, error: { code, message } }` ``

`` - Central error-handling middleware, `express.json()`, CORS, Helmet, `.env` ``

`- Validation middleware on every write endpoint (reject bad input with 400)`

`- Status codes: 200 / 201 / 400 / 401 / 403 / 404 / 409 / 500`

`- Folder structure: routes / controllers / services / models / middleware`



`---`



`## Phase 0 — Project Foundation (no features yet)`



`| Backend | Purpose |`

`|---|---|`

``| `GET /health` | Server + DB connectivity check |``



``Frontend: `api/` folder with one configured fetch/axios client (base URL,``

``JSON headers, token attach, global error handling), plus a `.env` for the API URL.``



``Done when: frontend can call `/health` through the shared client from a``

`different port without a CORS error.`



`---`



`## Phase 1 — Authentication & Accounts`



`| Method | Endpoint | Auth | Purpose |`

`|---|---|---|---|`

``| POST | `/auth/register` | public | Create account (name, email, password) |`` ✅

``| POST | `/auth/login` | public | Verify password, return access token (+ refresh cookie) |``✅

``| POST | `/auth/logout` | user | Clear refresh token/cookie |``✅

``| POST | `/auth/refresh` | cookie | Issue a new access token |``✅

``| GET | `/auth/me` | user | Current user from token |``✅

``| POST | `/auth/forgot-password` | public | Send reset link/code |``✅

``| POST | `/auth/reset-password` | public | Set new password with valid reset token |``✅

``| POST | `/auth/verify-email` | public | Confirm email (optional, can defer) |``✅

``| PATCH | `/users/me` | user | Update name, avatar, phone |``✅

``| PATCH | `/users/me/password` | user | Change password (requires current password) |``✅

``| DELETE | `/users/me` | user | Delete account |``✅



``Backend extras: bcrypt hashing, JWT sign/verify, `protect` middleware,``

`` `restrictTo(...roles)` middleware (roles: `customer`, `owner`, `admin`), ``

`rate limit on login/register/forgot-password.`



`Frontend: Sign up page, Login page, Forgot/Reset password pages,`

`` `AuthContext` (user, login, logout, loading), `ProtectedRoute`, ``

`automatic token attach + refresh on 401, NavBar user state (login vs avatar),`

``profile page (your `UserProfile`) reading from `/auth/me`, edit-profile form.``



`Done when: you can register, log in, refresh the page and stay logged in,`

`hit a protected route logged out and get redirected, and an expired token`

`refreshes silently instead of kicking you out.`



`---`



`## Phase 2 — Restaurant Catalog`



`| Method | Endpoint | Auth | Purpose |`

`|---|---|---|---|`

``| GET | `/restaurants` | public | List with `?search=&location=&vibe=&minRating=&page=&limit=&sort=` |``

``| GET | `/restaurants/featured` | public | Featured subset for the landing page |``

``| GET | `/restaurants/:slug` | public | Full details (description, hours, price range, features, images) |``

``| GET | `/restaurants/suggest?q=` | public | Lightweight autocomplete for the search overlay |``



``Model: Restaurant `{ name, slug (unique), location, vibe, description, priceRange,``

`openingHour, closingHour (24h integers), images[], features[], ratingAvg,`

``ratingCount, isFeatured, ownerId }`.``



`Frontend: replace the mock arrays (single source of truth), Featured section,`

`Restaurants page with filters + pagination, search overlay calling the server`

`instead of filtering locally, Restaurant Details page via slug, loading /`

`error / empty states on every list.`



`Done when: no mock restaurant data is left in the frontend, and search by`

`name AND location works from the server.`



`---`



`## Phase 3 — Favorites`



`| Method | Endpoint | Auth | Purpose |`

`|---|---|---|---|`

``| GET | `/users/me/favorites` | user | List favorite restaurants |``

``| POST | `/users/me/favorites/:restaurantId` | user | Add favorite |``

``| DELETE | `/users/me/favorites/:restaurantId` | user | Remove favorite |``



``Frontend: heart button on `RestaurantCard` becomes server-backed (optimistic``

`update, rollback on failure), logged-out click redirects to login, favorites`

`section on the profile page.`



`Done when: favorites survive a refresh and a logout/login.`



`---`



`## Phase 4 — Floor Map, Tables & Availability (your differentiator)`



`| Method | Endpoint | Auth | Purpose |`

`|---|---|---|---|`

``| GET | `/restaurants/:slug/map` | public | Map image/layout metadata |``

``| GET | `/restaurants/:slug/tables` | public | All tables: `id, seats, x, y, features[]` |``

``| GET | `/restaurants/:slug/slots?date=YYYY-MM-DD` | public | Valid time slots generated from opening/closing hours |``

``| GET | `/restaurants/:slug/availability?date=&time=&guests=` | public | Each table marked `available` / `reserved` / `too-small` for that slot |``



``Model: Table `{ restaurantId, label, seats, x, y, features[], isActive }`.``

`Keep x/y as percentages of the map so the layout scales on any screen.`



``Frontend: `MapPage` date buttons, slot buttons (generated server-side now,``

`which retires the 7→8, 8→9 loop you were stuck on), guest selector,`

`floor map with table icons positioned absolutely, table colors by status,`

`table detail popover (seats, window view, privacy).`



`Done when: changing date, time or guest count visibly changes which tables`

`are selectable, with all data coming from the API.`



`---`



`## Phase 5 — Reservations (the hardest phase, spend the most time here)`



`| Method | Endpoint | Auth | Purpose |`

`|---|---|---|---|`

``| POST | `/reservations/holds` | user | Temporarily lock a table for ~5 min while the user confirms |``

``| POST | `/reservations` | user | Create reservation `{ restaurantId, tableId, date, startTime, guests, notes }` |``

``| GET | `/reservations/me` | user | My reservations (`?status=upcoming|past|cancelled`) |``

``| GET | `/reservations/:id` | user | One reservation (owner of it only) |``

``| PATCH | `/reservations/:id` | user | Change time/guests/table |``

``| PATCH | `/reservations/:id/cancel` | user | Cancel (set status, don't delete) |``



``Model: Reservation `{ userId, restaurantId, tableId, date, startTime, endTime,``

``guests, status: held|confirmed|cancelled|completed|no-show, createdAt }`.``



`Critical backend rule: prevent double booking at the database level with a`

``unique partial index on `(tableId, date, startTime)` for active statuses,``

`and handle the duplicate-key error by returning 409. Checking availability`

`and then inserting in two steps is a race condition and two people will`

`eventually book the same table.`



`Frontend: choose table -> confirmation summary -> success page, profile`

``"Upcoming" and "History" sections (your `UserProfile`) from real data,``

`cancel button with a confirm dialog, friendly handling of a 409`

`("that table was just taken, pick another").`



`Done when: two browsers racing for the same table result in exactly one`

`success and one clear error.`



`---`



`## Phase 6 — Reviews & Ratings`



`| Method | Endpoint | Auth | Purpose |`

`|---|---|---|---|`

``| GET | `/restaurants/:slug/reviews` | public | Paginated reviews |``

``| POST | `/restaurants/:slug/reviews` | user | Create review (only after a `completed` reservation there) |``

``| PATCH | `/reviews/:id` | user | Edit own review |``

``| DELETE | `/reviews/:id` | user | Delete own review |``



`` Backend: one review per reservation, recompute `ratingAvg` / `ratingCount` ``

`on the restaurant when reviews change.`



`Frontend: reviews list + star input on the details page, "Review this visit"`

`button in reservation history.`



`---`



`## Phase 7 — Contact & Notifications`



`| Method | Endpoint | Auth | Purpose |`

`|---|---|---|---|`

``| POST | `/contact` | public | Your Contact Us form (name, email, message), rate limited |``

``| GET | `/notifications` | user | In-app notifications |``

``| PATCH | `/notifications/:id/read` | user | Mark read |``



`Backend: transactional emails for reservation confirmed / cancelled / reminder`

``(a nodemailer or Resend-style service behind one `sendEmail()` function).``



``Frontend: wire the `AboutComponent` form with the controlled-state``

`` `handleChange` pattern, success/error feedback, optional notification bell. ``



`---`



`## Phase 8 — Restaurant Owner Dashboard (this is what you sell)`



``All endpoints require role `owner` and ownership of that restaurant.``



`| Method | Endpoint | Purpose |`

`|---|---|---|`

``| POST/PATCH/DELETE | `/owner/restaurants` and `/owner/restaurants/:id` | Manage their restaurant profile |``

``| POST/PATCH/DELETE | `/owner/restaurants/:id/tables` | Add / move / edit / remove tables |``

``| PUT | `/owner/restaurants/:id/layout` | Save a whole floor layout from the editor |``

``| GET | `/owner/restaurants/:id/reservations?date=` | Day view of bookings |``

``| PATCH | `/owner/reservations/:id/status` | Confirm / complete / mark no-show |``

``| POST | `/owner/restaurants/:id/blocks` | Block a table or time (private events) |``

``| GET | `/owner/restaurants/:id/analytics` | Bookings per day, busiest tables, no-show rate |``

``| POST | `/owner/restaurants/:id/images` | Upload photos |``



`Frontend: owner login/role routing, dashboard layout, drag-and-drop floor-map`

`editor, reservations calendar/table, analytics cards.`



``Admin endpoints (`/admin/restaurants`, `/admin/users`) can wait until you have``

`real owners to approve.`



`---`



`## Phase 9 — Deposits / Payments (only if you decide to sell the no-show feature)`



`| Method | Endpoint | Purpose |`

`|---|---|---|`

``| POST | `/payments/intent` | Create deposit payment for a reservation |``

``| POST | `/payments/webhook` | Provider confirms payment (verify signature) |``

``| POST | `/payments/:reservationId/refund` | Refund on valid cancellation |``



`Decide the provider early. Stripe's support for Egypt-based accounts is`

`limited, so check availability for where the money will actually land before`

`building this phase.`



`---`



`## Phase 10 — Hardening & Launch`



`- Tests (Jest + Supertest) for: register/login, double-booking prevention,`

`  authorization (user A cannot read user B's reservation), owner-only routes`

`- Helmet, rate limits on all public write routes, input sanitization (XSS / NoSQL injection)`

``- Pagination everywhere, MongoDB indexes (slug, `(tableId,date,startTime)`, userId)``

`- Logging + error tracking`

`- Docker, GitHub Actions (test on push), deploy API and frontend with real env vars`



`---`



`## Suggested order of the whole thing`



`0 Foundation -> 1 Auth -> 2 Catalog -> 3 Favorites -> 4 Map & availability`

`-> 5 Reservations -> 6 Reviews -> 7 Contact & notifications`

`-> 8 Owner dashboard -> 9 Payments (optional) -> 10 Hardening & launch`



`Phases 1-5 are the complete customer product. If you are selling this to`

`restaurants, you need Phase 8 as well, because owners will not use a booking`

`system they cannot manage themselves.`
