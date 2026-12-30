# Hotel Booking Platform (MongoDB Data Modeling)

**Course Assignment:** Assignment 3 — Data Modeling: How to Think in Documents  
**Topic:** #8 Hotel booking platform  
**Group:** SE-2532  
**Team Members:**
- Orynbasar Zharkynbek
- Yestaiuly Abdurrakhim

## Repository Structure

- `data/samples/` — Validated MongoDB Extended JSON sample documents for all 5 collections (`hotels.json`, `rooms.json`, `guests.json`, `bookings.json`, `reviews.json`).
- `docs/a3/` — Assignment 3 deliverables:
  - `Step3_Step4_Step5.md` — Finalized Steps 3, 4 & 5 (BSON schemas, inline sample documents, indexes, growth checks, Computed/Subset/Extended Reference with valid Before/After JSON, SQL vs. MongoDB evaluation, A Bit of Both justification).
  - `Assignment3_Unified_Report.md` — Combined master report structure integrating Steps 1–2 placeholders with Steps 3–5 for final PDF export.
  - `ERD.png`, `CRD.png`, `ERD.drawio`, `CRD.drawio` — Conceptual ERD and MongoDB CRD diagrams (included).
- `queries/queries.js` — MongoDB queries for Operations 1–10 (synced with documentation and canonical statuses).

## Canonical Status Enums

- **`rooms.status`:** `"active"` | `"maintenance"` | `"inactive"`
- **`rooms.type`:** `"standard"` | `"deluxe"` | `"suite"` | `"family"`
- **`bookings.status`:** `"pending"` | `"confirmed"` | `"completed"` | `"cancelled"`
  - Op 3 (availability check) blocks overlapping `"pending"` and `"confirmed"` bookings.
  - Op 7 (cancellation) allows cancelling only `"pending"` or `"confirmed"` bookings.
  - Op 8 (review submission) requires a `"completed"` booking.

## Operations Coverage (`queries/queries.js`)

1. **Op 1** — Search hotels by city (sorted by `ratingAvg` desc)
2. **Op 2** — View hotel details (computed rating + latest 5 reviews)
3. **Op 3** — Check room availability for date range
4. **Op 4** — View paginated hotel reviews (newest first)
5. **Op 5** — View guest booking history (no `$lookup`, uses `snapshot`)
6. **Op 6** — Create a new booking (`status: "pending"`, immutable `snapshot`)
7. **Op 7** — Cancel an active booking (atomic conditional update)
8. **Op 8** — Submit verified review & atomically update `hotels` aggregates + `recentReviews`
9. **Op 9** — Look up guest profile by unique `email`
10. **Op 10** — Update room price or operational `status`

## Team Contributions

- **Yestaiuly Abdurrakhim** — Step 1 (application workload, size estimates, ranked operations), Step 2 (entity relationships, conceptual ERD, MongoDB CRD), initial sample dataset structure.
- **Orynbasar Zharkynbek** — Step 3 (collection schemas, BSON types, constraints, indexes, growth checks), Step 4 (Computed, Subset, Extended Reference patterns with validated Before/After JSON), Step 5 (critical evaluation, SQL vs. MongoDB comparison, unified `queries.js` for Op 1–10), unified documentation, and repository packaging.
