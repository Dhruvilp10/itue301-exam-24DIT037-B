# SwiftParcel — ITUE301 Set A

**Student ID:** 24DIT037  
**Batch:** B  
**Planned public repository:** `itue301-exam-24DIT037-B`

SwiftParcel is a courier booking and tracking application for the ITUE301 practical examination. The solution uses React/Vite, Node.js/Express, JWT, bcrypt, MongoDB/Mongoose, `node-cache`, and a custom event emitter, as required by Set A.

## Project layout

```text
frontend/    React client (Vite)
backend/     Express REST API (to be added in checkpoint 2)
.env.example Environment variable template; do not put real credentials here
```

## Current checkpoint

Checkpoint 1 establishes the frontend routes, shared authentication state, reusable parcel card, initial booking form, and lazy-loaded agent route. The backend and live API integration are planned for checkpoint 2; cache/event behavior and measured evidence are planned for checkpoint 3. Do not treat requirements as tested until the corresponding verification evidence has been recorded.

## Run the frontend

```powershell
cd frontend
npm install
npm run dev
```

The backend setup instructions will be completed after the Express API is implemented. Create a private local `.env` from `.env.example` for local development; never commit `.env`.

## Examination evidence to collect manually

### Postman

When the API is available, set `baseUrl` to `http://localhost:5000/api/v1`. Register a customer, log in, copy the returned JWT into a `token` environment variable, and use `Authorization: Bearer {{token}}` on customer endpoints. Test booking, the customer's parcel list, cancelling one's own booked parcel, and the 401/403/400 cases. Record three `GET /hubs` MISS timings and three HIT timings in the performance table once caching is implemented. Create/use an agent token for hub updates and parcel status transitions.

### MongoDB Compass

Connect to the MongoDB URI in your local `.env`. Use the `swiftparcel` database. After the backend is implemented, verify the `customers`, `hubs`, and `parcels` collections. Insert at least three hub documents in `hubs`, including one with `isOperational: false`. To create an exam agent, update a test customer's `role` to `agent` in Compass; public registration must not grant that role.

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

Pending API implementation. The final README will name the level and justify it against the implemented resource-oriented URLs, HTTP methods/status codes, and any hypermedia links actually returned.

### Scaling analysis

Pending implementation evidence. The final answer will explain why process-local cache and events are not shared across three backend instances, identify shared/distributed replacements, and relate this to stateless service design.

## Requirement progress

| Task | Status |
|---|---|
| Task 1 — React components, routes, state | In progress |
| Task 2 — API consumption, lazy loading, measurements | In progress |
| Task 3 — Express API, middleware, JWT | Not started |
| Task 4 — MongoDB schemas and business rules | Not started |
| Task 5 — Cache, events, scaling analysis | Not started |
