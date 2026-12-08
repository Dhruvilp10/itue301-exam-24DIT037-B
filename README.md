# SwiftParcel — ITUE301 Set A

**Student ID:** 24DIT037  
**Batch:** B  
**Planned public repository:** `itue301-exam-24DIT037-B`

SwiftParcel is a courier booking and tracking application for the ITUE301 practical examination. The solution uses React/Vite, Node.js/Express, JWT, bcrypt, MongoDB/Mongoose, `node-cache`, and a custom event emitter, as required by Set A.

## Project layout

```text
frontend/    React client (Vite)
backend/     Express REST API (Mongoose)
.env.example Environment variable template; do not put real credentials here
```

## Current checkpoint

Checkpoints 1–3 implementation is present: the React routes and auth state are connected to an Express/Mongoose API with validation, JWT authorization, ownership checks, and server-side pricing. The API has a 60-second in-memory hub cache with update invalidation and emits parcel booking notifications asynchronously. Runtime, Postman, Compass, and measured performance evidence must still be collected locally; do not treat implementation as test completion.

## Run the frontend

```powershell
cd frontend
npm install
npm run dev
```

Create a private root `.env` from `.env.example` and set a long random `JWT_SECRET` and a working `MONGO_URI`. Do not commit `.env`.

In another terminal:

```powershell
cd backend
npm install
npm start
```

In `frontend`, copy `.env.example` to `.env.local` if you need to change `VITE_API_URL`; the default is `http://localhost:5000/api/v1`. Seed at least three Hub documents in MongoDB Compass before booking.

## API endpoints

Base URL: `http://localhost:5000/api/v1`

| Method | Path | Access | Purpose |
|---|---|---|---|
| POST | `/auth/register` | Public | Create customer account (always role `customer`) |
| POST | `/auth/login` | Public | Verify credentials and issue a one-hour JWT |
| GET | `/hubs` | Public | List hubs |
| PATCH | `/hubs/:id` | Agent | Update `isOperational` |
| POST | `/parcels` | Customer | Book parcel; server validates hub and calculates charge |
| GET | `/parcels/my` | Customer | List own parcels, newest first |
| PATCH | `/parcels/:id/cancel` | Owner customer | Cancel a parcel still in `booked` status |
| PATCH | `/parcels/:id/status` | Agent | Advance parcel by exactly one status |

Protected requests require `Authorization: Bearer <JWT>`. Registration deliberately ignores any `role` sent by a client. Use Compass to promote a test customer to `agent` for agent-only tests.

All three Mongoose models use timestamps and the `customers`, `hubs`, and `parcels` collections. Backend validation/errors are returned as structured JSON; password hashes are excluded from responses.

## Examination evidence to collect manually

### Postman

Set `baseUrl` to `http://localhost:5000/api/v1`. Register a customer, log in, copy `data.token` into a `token` environment variable, and use `Authorization: Bearer {{token}}` on customer endpoints. Test booking, the customer's parcel list, cancelling one's own booked parcel, and the 401/403/400 cases. Cache timings are pending implementation in checkpoint 3. Create/use an agent token for hub updates and parcel status transitions.

### MongoDB Compass

Connect to the MongoDB URI in your local `.env`. Use the `swiftparcel` database. Verify the `customers`, `hubs`, and `parcels` collections. Insert at least three hub documents in `hubs`, including one with `isOperational: false`. To create an exam agent, update a test customer's `role` to `agent` in Compass; public registration must not grant that role.

### Screenshots / report

Save screenshots under `evidence/` and assemble them in `24DIT037_SetA_Report.pdf`:

- Postman: successful registration/login with secrets and tokens hidden; successful booking/list/cancel; expected authorization/validation failures; three cache MISS and three HIT runs with timings.
- MongoDB Compass: the three seeded hubs (including the inactive hub), customer role changed to `agent`, and saved parcel documents. Hide credentials and personal information.
- Build output: production Vite output showing the separate AgentPanel chunk.
- Chrome DevTools Network: Slow 3G enabled; show the AgentPanel chunk is absent before visiting `/agent` and downloaded after opening `/agent`.
- Terminal logs: request logger response appears before `[NOTIFY] done` for a parcel booking.

Keep actual measurements and screenshots as evidence; do not invent timings or claim a test passed without running it. The official submission also requires the public repository URL and final commit SHA plus the PDF, submitted through the faculty Google Form.

## Evidence tables (fill with actual measurements)

### Lazy-loading bundle sizes

| Build | Main JS bundle size |
|---|---:|
| Before lazy loading | Pending measurement |
| After lazy loading | Pending measurement |

### `GET /api/v1/hubs` response times

| Cache state | Run 1 | Run 2 | Run 3 | Average |
|---|---:|---:|---:|---:|
| MISS | Pending | Pending | Pending | Pending |
| HIT | Pending | Pending | Pending | Pending |

### Richardson Maturity Model

The API currently reaches Level 2: it uses resource-oriented URLs, HTTP methods for the intended actions, and meaningful HTTP status codes. It does not return hypermedia controls that guide clients to related actions, so it does not claim Level 3.

### Scaling analysis

With three instances, `node-cache` is process-local: each instance can return different/stale hub data, and an update only invalidates the cache on the instance that handled it; use a shared Redis cache with distributed invalidation. An in-process EventEmitter only reaches listeners in the instance that emitted it, so work can be lost on restart and consumers do not share the event; publish to a durable broker such as RabbitMQ or Azure Service Bus and process from independent workers. Keeping HTTP instances stateless lets any instance serve any request while shared state and durable messaging provide consistency and reliable background work.

## Requirement progress

| Task | Status |
|---|---|
| Task 1 — React components, routes, state | Implemented; runtime verification pending |
| Task 2 — API consumption, lazy loading, measurements | Implemented; build and network evidence pending |
| Task 3 — Express API, middleware, JWT | Implemented; Postman verification pending |
| Task 4 — MongoDB schemas and business rules | Implemented; Compass/API verification pending |
| Task 5 — Cache, events, scaling analysis | Implemented; response-time and event-log evidence pending |

## Manual checkpoint 2 walkthrough

### Postman

Use `baseUrl = http://localhost:5000/api/v1`. Send the following requests in sequence:

1. `POST {{baseUrl}}/auth/register` with `{"name":"Test Customer","email":"customer@example.com","password":"exam-pass-123"}`.
2. `POST {{baseUrl}}/auth/login` with that email/password. Save the returned `data.token` as `token` in the Postman environment.
3. `GET {{baseUrl}}/hubs`; select an operational hub `_id` from `data.hubs`.
4. `POST {{baseUrl}}/parcels` with the customer token and `{"originHubId":"<hub-id>","destinationCity":"Ahmedabad","weightKg":2,"serviceType":"express"}`. Confirm the returned charge is ₹135. Try submitting a different client `charge` and check that the server-calculated value is returned.
5. `GET {{baseUrl}}/parcels/my`, then `PATCH {{baseUrl}}/parcels/<parcel-id>/cancel` for a returned booked parcel. Confirm its status changes to `cancelled`.
6. Verify a protected route without a token returns 401, an agent route as a customer returns 403, and invalid parcel input returns 400.

For agent-only API checks, register a second test user, promote that account to `agent` in Compass, then log in and use its token to test hub updates and parcel status transitions.

To confirm caching, call `GET {{baseUrl}}/hubs` and inspect the response header `X-Cache`: the first request (or first after expiry/invalidation) should be `MISS`; repeat it for `HIT`. Record three response times for each state. Then change a hub with `PATCH {{baseUrl}}/hubs/<hub-id>` as an agent and verify the next GET is `MISS` and includes the changed hub.

For event evidence, book a parcel and observe the backend terminal. The `[POST] ... [201] [...] ms` request log should appear before the `[NOTIFY] done ...` log, which is delayed by two seconds. Capture that terminal output without exposing customer credentials.

### MongoDB Compass

Connect using the URI in the local `.env`, select `swiftparcel`, and start the backend once to initialize collections and indexes. Insert at least three documents in `hubs`, including one inactive hub:

```json
{"name":"Ahmedabad Central","city":"Ahmedabad","pincode":"380001","isOperational":true}
{"name":"Surat Hub","city":"Surat","pincode":"395003","isOperational":true}
{"name":"Vadodara Hub","city":"Vadodara","pincode":"390001","isOperational":false}
```

In the `customers` collection, change a separate test account's `role` from `customer` to `agent` for role-protected endpoint checks. Do not send `role: "agent"` to the public registration endpoint.
