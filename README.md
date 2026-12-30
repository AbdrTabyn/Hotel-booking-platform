# Hotel Booking Platform — Midterm

**Course:** Advanced Databases (NoSQL), RBDNoSQL 2217  
**Topic 8:** Hotel Booking Platform  
**Group:** SE-2532  
**Team:** Yestaiuly Abdurrakhim and Orynbasar Zharkynbek

MongoDB database based on the Assignment 3 model. It supports hotel search, room availability, booking history, booking creation/cancellation, verified reviews, guest accounts and room management.

## Prerequisites

- MongoDB Community Server 8.x (local service running on port 27017)
- MongoDB Shell (mongosh 2.x)
- MongoDB Database Tools (100.x, includes mongoimport)
- Node.js 22+ and npm
- Git; VS Code is optional

On Windows PowerShell, verify:

```powershell
node -v
npm.cmd -v
mongosh --version
mongoimport --version
mongosh "mongodb://localhost:27017" --quiet --eval "db.runCommand({ping:1})"
```

Confirm the local MongoDB server reports a successful ping before proceeding. Commands are run from the repository root.

## 1. Install driver and configure the application

```powershell
npm.cmd install
Copy-Item .env.example .env
```

The included example targets local MongoDB; use your own connection string in .env if needed. Never commit .env. The commands below assume the local coursework database, not Atlas.

## 2. Rebuild a fresh database

On an empty instance:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/rebuild.ps1
```

To intentionally erase and rebuild **only** the local `hotel_booking` coursework database:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/rebuild.ps1 -Reset
```

The equivalent individual commands (for defense or troubleshooting):

```powershell
node data/generate_data.js
mongosh "mongodb://localhost:27017/hotel_booking" --quiet --file schema/create_collections.js
mongoimport --uri "mongodb://localhost:27017" --db hotel_booking --collection hotels --file data/generated/hotels.json --jsonArray --stopOnError
mongosh "mongodb://localhost:27017/hotel_booking" --quiet --file data/seed.js
mongosh "mongodb://localhost:27017/hotel_booking" --quiet --file data/check_references.js
mongosh "mongodb://localhost:27017/hotel_booking" --quiet --file schema/test_validation.js
```

The deterministic generator creates 30 hotels, 250 rooms, 150 guests, 500 bookings, and 200 reviews (1,130 documents). Hotels are imported with mongoimport; the other four collections use insertMany. All generated dates, ObjectIds, Int32, Double and Decimal128 values use Extended JSON. No real people are represented.

The consistency check looks for orphaned references and verifies booking-room correspondence, verified reviews, ratings, counts and the five most recent reviews. The validation test should show MongoDB error code 121 for a negative room price.

## 3. Run all queries and both Node.js driver operations

Run once on the fresh dataset, in numeric order (Q06 creates the booking used in Q07; Q08 inserts a review once):

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/demo.ps1
```

This saves actual console output under docs/midterm/evidence/ for the team to inspect and capture screenshots. Add `-PauseForScreenshots` to the command to pause after each result; save the actual screenshots in docs/midterm/screenshots/. Q01–Q10 each implement a workload operation. Replay the entire sequence only after restoring the initial dataset.

To run individual queries:

```powershell
mongosh "mongodb://localhost:27017/hotel_booking" --quiet --file queries/midterm/q01_search_hotels.js
mongosh "mongodb://localhost:27017/hotel_booking" --quiet --file queries/midterm/q03_available_rooms.js
npm.cmd run read
npm.cmd run write
```

| Query | Operation | Main feature |
| --- | --- | --- |
| Q01 | Search hotels | $gt, $and, $or, $nor, projection, sort/limit |
| Q02 | Hotel details | Embedding, computed and subset patterns |
| Q03 | Available rooms | $in, $lte, $nin, date overlap, reference lookup |
| Q04 | Paginated reviews | $ne, $not, skip, limit |
| Q05 | Booking history | Embedded snapshot filter |
| Q06 | Create booking | Reference checks, insertOne |
| Q07 | Cancel booking | Conditional $set |
| Q08 | Submit verified review | insertOne, $inc, $set, synchronized review preview |
| Q09 | Guest accounts | insertMany, lookup, guarded deleteOne |
| Q10 | Update room | $set, immutable historical price snapshot |

## 4. Model and consistency

The five collections and A3 document structure are preserved, including Decimal128 money, Int32 counts/ratings, bounded amenities, a five-review subset, and immutable booking snapshots. All five validators are strict/error; booking dates must be ordered. Planned A3 indexes are implemented, including unique email, hotel/room number and one review per booking.

Q09 extends A3 account registration/lookup with deletion of temporary, unreferenced accounts to demonstrate CRUD delete. Q06 checks availability before inserting. Q08 checks that the booking is completed and has no previous review; it calculates the exact average from canonical reviews and updates all mutable hotel summary fields together. The Q10 price update deliberately leaves historical snapshots unchanged, since they are contractual historical values, not a current-price cache.

This coursework demo runs on a single MongoDB server with sequential writers. The review insert and hotel update span two documents, so they are not an atomic multi-document transaction. If interrupted, inspect the database then repair the mutable summary with:
```powershell
mongosh "mongodb://localhost:27017/hotel_booking" --quiet --file data/repair_review_summaries.js
mongosh "mongodb://localhost:27017/hotel_booking" --quiet --file data/check_references.js
```
Production needs a replica-set transaction for the review workflow and concurrency control to guarantee no overlapping bookings even under simultaneous requests. JSON Schema cannot enforce cross-collection references; these are checked by queries and application workflows.

## Repository structure

- docs/a3/ — original ERD and CRD, Assignment 3 documentation.
- docs/midterm/ — final CRD, UML diagrams, defense/report materials.
- schema/ — collection definitions, indexes and rejected-insert test.
- data/ — original samples, deterministic generator, Extended JSON and data checks.
- queries/queries.js — original Assignment 3 queries retained for history.
- queries/midterm/ — ten executable Midterm queries.
- app/ — MongoDB Node.js driver, read and write.
- scripts/ — reproducible Windows PowerShell rebuild and demonstration.

## Defense

Run the rebuild and demo on the actual MongoDB server before submitting. Collect real screenshots of the validator error, each query result and driver results. Describe instructor feedback and verified changes in the final report. Do not submit predicted output as observed evidence.
