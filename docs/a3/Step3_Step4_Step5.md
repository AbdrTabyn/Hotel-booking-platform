# Hotel Booking Platform — Steps 3, 4 & 5

**Course Assignment:** Assignment 3 — Data Modeling: How to Think in Documents  
**Topic:** #8 Hotel booking platform  
**Group:** SE-2532  
**Team Members:** Orynbasar Zharkynbek, Yestaiuly Abdurrakhim

---

## Unified Reference: Status Enums & Operations (Synced with `queries/queries.js`)

### Canonical Status Enums
- **`rooms.status`:** `"active"` | `"maintenance"` | `"inactive"`
- **`rooms.type`:** `"standard"` | `"deluxe"` | `"suite"` | `"family"`
- **`bookings.status`:** `"pending"` | `"confirmed"` | `"completed"` | `"cancelled"`
  - Lifecycle: `pending` → `confirmed` → `completed` (after `checkOut`).
  - Cancellation (**Op 7**): allowed only when `status` is `"pending"` or `"confirmed"`.
  - Availability blocking (**Op 3**): excludes rooms with overlapping `"pending"` or `"confirmed"` bookings (prevents double-booking of holds).
  - Verified reviews (**Op 8**): allowed only for `"completed"` bookings.

### Unified Operations Mapping (Operations 1–10)
| Op # | Operation | Type | Target Collection(s) |
| :--- | :--- | :--- | :--- |
| **Op 1** | Search hotels by city (sorted by `ratingAvg` desc) | Read | `hotels` |
| **Op 2** | View hotel details (computed rating + latest 5 reviews) | Read | `hotels` |
| **Op 3** | Check room availability for date range (`pending` & `confirmed` blocked) | Read | `bookings`, `rooms` |
| **Op 4** | View paginated hotel reviews (newest first) | Read | `reviews` |
| **Op 5** | View guest booking history (newest first, via `snapshot`) | Read | `bookings` |
| **Op 6** | Create a new booking (`status: "pending"`, immutable `snapshot`) | Write | `bookings` |
| **Op 7** | Cancel an active booking (`pending`/`confirmed` → `cancelled`) | Write | `bookings` |
| **Op 8** | Submit verified review (`completed` booking) & update `hotels` aggregates | Write | `reviews`, `bookings`, `hotels` |
| **Op 9** | Register or look up guest account by unique `email` | Read/Write | `guests` |
| **Op 10** | Update room pricing, details, or operational `status` | Write | `rooms` |

---

## Step 3. Finalize Each Collection

### 1. Collection: `hotels`

| Field | BSON Type | Required | Constraints / Allowed Values |
| :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Yes | Unique hotel identifier |
| `name` | `String` | Yes | Non-empty string, 2–120 characters |
| `city` | `String` | Yes | Non-empty string (e.g., `"Astana"`) |
| `description` | `String` | No | Max 2000 characters |
| `address` | `Object` | Yes | Embedded address subdocument |
| `address.street` | `String` | Yes | Non-empty string |
| `address.postalCode` | `String` | Yes | Postal code string |
| `address.country` | `String` | Yes | Country name |
| `amenities` | `Array<String>` | No | Hotel amenities list (up to 30 items) |
| `ratingAvg` | `Double` | Yes | Range `0.0` – `5.0`, default `0.0` |
| `ratingCount` | `Int32` | Yes | Integer `>= 0`, default `0` |
| `recentReviews` | `Array<Object>` | Yes | Capped at 5 latest reviews (Subset Pattern) |
| `recentReviews[].reviewId` | `ObjectId` | Yes | Reference to `reviews._id` |
| `recentReviews[].rating` | `Int32` | Yes | Integer `1` – `5` |
| `recentReviews[].comment` | `String` | No | Review text (max 3000 characters) |
| `recentReviews[].createdAt` | `Date` | Yes | UTC timestamp |

**Sample Document (`data/samples/hotels.json`):**
```json
{
  "_id": {
    "$oid": "507f1f77bcf86cd799439011"
  },
  "name": "Astana Grand Hotel",
  "city": "Astana",
  "description": "Modern hotel located in the city center.",
  "address": {
    "street": "25 Dostyk Street",
    "postalCode": "010000",
    "country": "Kazakhstan"
  },
  "amenities": [
    "Wi-Fi",
    "Parking",
    "Restaurant",
    "Swimming Pool",
    "Gym"
  ],
  "ratingAvg": {
    "$numberDouble": "5.0"
  },
  "ratingCount": 1,
  "recentReviews": [
    {
      "reviewId": {
        "$oid": "507f1f77bcf86cd799439015"
      },
      "rating": 5,
      "comment": "Excellent service and comfortable room.",
      "createdAt": {
        "$date": "2026-12-24T10:00:00Z"
      }
    }
  ]
}
```

- **Supported Operations:** **Op 1** (search hotels by city sorted by `ratingAvg`), **Op 2** (view hotel details with `recentReviews`), and **Op 8** (atomic update of `ratingAvg`, `ratingCount`, and `recentReviews` on review submission).
- **Planned Indexes:**
  - `{ city: 1, ratingAvg: -1 }` — compound index supporting **Op 1** (eliminates in-memory sort).
- **Growth Check:** `recentReviews` is strictly capped at **5 elements** via `$slice: 5` (see **Op 8**). All older reviews live in `reviews`. `amenities` is static and bounded (typically 5–30 short strings). Even with 5 long reviews, a hotel document stays around 4–6 KB — less than 0.04% of MongoDB's 16 MB limit.

---

### 2. Collection: `rooms`

| Field | BSON Type | Required | Constraints / Allowed Values |
| :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Yes | Unique room identifier |
| `hotelId` | `ObjectId` | Yes | Reference to `hotels._id` |
| `roomNumber` | `String` | Yes | Unique within a given `hotelId` (e.g., `"205"`) |
| `type` | `String` | Yes | Enum: `"standard"`, `"deluxe"`, `"suite"`, `"family"` |
| `pricePerNight` | `Decimal128` | Yes | Strictly `> 0.00` (exact monetary precision) |
| `capacity` | `Int32` | Yes | Integer `>= 1` |
| `status` | `String` | Yes | Enum: `"active"`, `"maintenance"`, `"inactive"` |
| `amenities` | `Array<String>` | No | Room amenities list (up to 20 items) |

**Sample Document (`data/samples/rooms.json`):**
```json
{
  "_id": {
    "$oid": "507f1f77bcf86cd799439012"
  },
  "hotelId": {
    "$oid": "507f1f77bcf86cd799439011"
  },
  "roomNumber": "205",
  "type": "deluxe",
  "pricePerNight": {
    "$numberDecimal": "25000.00"
  },
  "capacity": 2,
  "status": "active",
  "amenities": [
    "Wi-Fi",
    "Air Conditioning",
    "TV",
    "Private Bathroom",
    "Mini Bar"
  ]
}
```

- **Supported Operations:** **Op 3** (filter `active` rooms excluding booked IDs), **Op 6** (validate room price/status when building `snapshot`), and **Op 10** (update room price, details, or operational `status`).
- **Planned Indexes:**
  - `{ hotelId: 1, status: 1 }` — supports **Op 3** active-room lookup.
  - `{ hotelId: 1, roomNumber: 1 }` (`unique: true`) — prevents duplicate room numbers per hotel and supports **Op 10**.
- **Growth Check:** Fixed-size document (~400–600 bytes). `amenities` is static and bounded; no growing arrays exist. Scaling occurs horizontally via additional documents, never document expansion.

---

### 3. Collection: `guests`

| Field | BSON Type | Required | Constraints / Allowed Values |
| :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Yes | Unique guest identifier |
| `firstName` | `String` | Yes | Non-empty string |
| `lastName` | `String` | Yes | Non-empty string |
| `email` | `String` | Yes | Valid unique email format |
| `phone` | `String` | Yes | E.164 phone format (e.g., `"+77000000001"`) |
| `createdAt` | `Date` | Yes | UTC registration timestamp |

**Sample Document (`data/samples/guests.json`):**
```json
{
  "_id": {
    "$oid": "507f1f77bcf86cd799439013"
  },
  "firstName": "Aruzhan",
  "lastName": "Saparova",
  "email": "aruzhan.saparova@example.com",
  "phone": "+77000000001",
  "createdAt": {
    "$date": "2026-12-01T09:00:00Z"
  }
}
```

- **Supported Operations:** **Op 9** (account registration and lookup by `email`), plus identity referencing from **Op 5**, **Op 6**, **Op 7**, and **Op 8**.
- **Planned Indexes:**
  - `{ email: 1 }` (`unique: true`) — supports **Op 9** fast login/lookup and prevents duplicate accounts.
- **Growth Check:** Contains zero embedded arrays. Bookings and reviews reside in separate collections, keeping every guest document constant in size (~250–350 bytes).

---

### 4. Collection: `bookings`

| Field | BSON Type | Required | Constraints / Allowed Values |
| :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Yes | Unique booking identifier |
| `guestId` | `ObjectId` | Yes | Reference to `guests._id` |
| `hotelId` | `ObjectId` | Yes | Reference to `hotels._id` |
| `roomId` | `ObjectId` | Yes | Reference to `rooms._id` |
| `checkIn` | `Date` | Yes | UTC timestamp, strictly `< checkOut` |
| `checkOut` | `Date` | Yes | UTC timestamp, strictly `> checkIn` |
| `totalPrice` | `Decimal128` | Yes | Strictly `> 0.00` |
| `currency` | `String` | Yes | ISO 4217 code (e.g., `"KZT"`, `"USD"`, `"EUR"`) |
| `status` | `String` | Yes | Enum: `"pending"`, `"confirmed"`, `"completed"`, `"cancelled"` |
| `createdAt` | `Date` | Yes | UTC booking creation timestamp |
| `snapshot` | `Object` | Yes | Extended Reference Pattern |
| `snapshot.hotelName` | `String` | Yes | Hotel name at booking time |
| `snapshot.roomNumber` | `String` | Yes | Room number at booking time |
| `snapshot.pricePerNight` | `Decimal128` | Yes | Nightly rate at booking time |

**Sample Document (`data/samples/bookings.json`):**
```json
{
  "_id": {
    "$oid": "507f1f77bcf86cd799439014"
  },
  "guestId": {
    "$oid": "507f1f77bcf86cd799439013"
  },
  "hotelId": {
    "$oid": "507f1f77bcf86cd799439011"
  },
  "roomId": {
    "$oid": "507f1f77bcf86cd799439012"
  },
  "checkIn": {
    "$date": "2026-12-18T14:00:00Z"
  },
  "checkOut": {
    "$date": "2026-12-23T12:00:00Z"
  },
  "totalPrice": {
    "$numberDecimal": "125000.00"
  },
  "currency": "KZT",
  "status": "completed",
  "createdAt": {
    "$date": "2026-12-05T10:30:00Z"
  },
  "snapshot": {
    "hotelName": "Astana Grand Hotel",
    "roomNumber": "205",
    "pricePerNight": {
      "$numberDecimal": "25000.00"
    }
  }
}
```

- **Supported Operations:** **Op 3** (find conflicting `roomId`s where `status` is `"pending"` or `"confirmed"`), **Op 5** (guest booking history sorted newest first using `snapshot`), **Op 6** (create booking with initial `status: "pending"`), **Op 7** (cancel `"pending"`/`"confirmed"` booking atomically), and **Op 8** (verify booking is `"completed"` before accepting a review).
- **Planned Indexes:**
  - `{ hotelId: 1, status: 1, checkIn: 1, checkOut: 1, roomId: 1 }` — covering index for **Op 3** (`distinct("roomId", ...)`) and **Op 6** overlap verification.
  - `{ guestId: 1, createdAt: -1 }` — supports **Op 5** booking history.
- **Growth Check:** The `bookings` collection grows unboundedly over time, but each individual document stays fixed in size (~750 bytes) with zero growing arrays. Historical `"completed"` and `"cancelled"` records older than 3–5 years can be archived to a cold collection (`bookings_archive`) to keep working-set indexes compact.

---

### 5. Collection: `reviews`

| Field | BSON Type | Required | Constraints / Allowed Values |
| :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Yes | Unique review identifier |
| `hotelId` | `ObjectId` | Yes | Reference to `hotels._id` |
| `guestId` | `ObjectId` | Yes | Reference to `guests._id` |
| `bookingId` | `ObjectId` | Yes | Reference to `bookings._id` (must be `"completed"`) |
| `rating` | `Int32` | Yes | Integer `1` – `5` |
| `comment` | `String` | No | Max 3000 characters |
| `createdAt` | `Date` | Yes | UTC publication timestamp |

**Sample Document (`data/samples/reviews.json`):**
```json
{
  "_id": {
    "$oid": "507f1f77bcf86cd799439015"
  },
  "hotelId": {
    "$oid": "507f1f77bcf86cd799439011"
  },
  "guestId": {
    "$oid": "507f1f77bcf86cd799439013"
  },
  "bookingId": {
    "$oid": "507f1f77bcf86cd799439014"
  },
  "rating": 5,
  "comment": "Excellent service and comfortable room.",
  "createdAt": {
    "$date": "2026-12-24T10:00:00Z"
  }
}
```

- **Supported Operations:** **Op 4** (paginated hotel reviews, newest first) and **Op 8** (submit verified review linked to a `"completed"` booking).
- **Planned Indexes:**
  - `{ hotelId: 1, createdAt: -1 }` — supports **Op 4** pagination.
  - `{ bookingId: 1 }` (`unique: true`) — enforces at most one review per booking in **Op 8**.
- **Growth Check:** Each document is compact (~400 bytes) with no embedded arrays. Keeping full review history outside `hotels` eliminates document-growth risk even for hotels receiving tens of thousands of reviews.

---

## Step 4. Apply Design Patterns

All JSON examples below are **strictly valid MongoDB Extended JSON (v2)** with no comments.

### 1. Computed Pattern (`ratingAvg`, `ratingCount` in `hotels`)
- **Problem & Improved Operations:** **Op 1** (search hotels sorted by rating) and **Op 2** (hotel details) require each hotel's average rating and total review count. Computing these on demand would force `$lookup` + `$group` across all `reviews` on every read.
- **JSON Before:**
```json
{
  "_id": {
    "$oid": "507f1f77bcf86cd799439011"
  },
  "name": "Astana Grand Hotel",
  "city": "Astana",
  "description": "Modern hotel located in the city center.",
  "address": {
    "street": "25 Dostyk Street",
    "postalCode": "010000",
    "country": "Kazakhstan"
  },
  "amenities": [
    "Wi-Fi",
    "Parking",
    "Restaurant",
    "Swimming Pool",
    "Gym"
  ]
}
```
- **JSON After:**
```json
{
  "_id": {
    "$oid": "507f1f77bcf86cd799439011"
  },
  "name": "Astana Grand Hotel",
  "city": "Astana",
  "description": "Modern hotel located in the city center.",
  "address": {
    "street": "25 Dostyk Street",
    "postalCode": "010000",
    "country": "Kazakhstan"
  },
  "amenities": [
    "Wi-Fi",
    "Parking",
    "Restaurant",
    "Swimming Pool",
    "Gym"
  ],
  "ratingAvg": {
    "$numberDouble": "5.0"
  },
  "ratingCount": 1
}
```
- **Advantages:** **Op 1** and **Op 2** run as single-collection indexed reads with zero aggregation overhead.
- **Trade-offs (Cost):** **Op 8** must atomically recompute `ratingAvg` and increment `ratingCount` whenever a review is inserted (and adjust them on edits/deletions). Because reads outnumber review writes by orders of magnitude, the trade-off strongly favors pre-computation.

---

### 2. Subset Pattern (`recentReviews` in `hotels`)
- **Problem & Improved Operation:** **Op 2** (hotel details page) displays only the 5 latest reviews, whereas popular hotels accumulate thousands over time. Embedding every review inside `hotels` causes unbounded document growth toward the 16 MB limit and adds payload overhead to every read.
- **JSON Before** *(illustrative excerpt — in production, this embedded `reviews` array would grow to hundreds or thousands of objects)*:
```json
{
  "_id": {
    "$oid": "507f1f77bcf86cd799439011"
  },
  "name": "Astana Grand Hotel",
  "city": "Astana",
  "reviews": [
    {
      "reviewId": {
        "$oid": "507f1f77bcf86cd799439015"
      },
      "guestId": {
        "$oid": "507f1f77bcf86cd799439013"
      },
      "bookingId": {
        "$oid": "507f1f77bcf86cd799439014"
      },
      "rating": 5,
      "comment": "Excellent service and comfortable room.",
      "createdAt": {
        "$date": "2026-12-24T10:00:00Z"
      }
    },
    {
      "reviewId": {
        "$oid": "507f1f77bcf86cd799439016"
      },
      "guestId": {
        "$oid": "507f1f77bcf86cd799439020"
      },
      "bookingId": {
        "$oid": "507f1f77bcf86cd799439021"
      },
      "rating": 4,
      "comment": "Great location near Baiterek, breakfast could be wider.",
      "createdAt": {
        "$date": "2026-12-20T15:40:00Z"
      }
    },
    {
      "reviewId": {
        "$oid": "507f1f77bcf86cd799439017"
      },
      "guestId": {
        "$oid": "507f1f77bcf86cd799439022"
      },
      "bookingId": {
        "$oid": "507f1f77bcf86cd799439023"
      },
      "rating": 5,
      "comment": "Spotless deluxe room and quiet floor at night.",
      "createdAt": {
        "$date": "2026-12-12T08:15:00Z"
      }
    }
  ]
}
```
- **JSON After** *(strictly capped at 5 latest reviews; full history remains in `reviews` for **Op 4**)*:
```json
{
  "_id": {
    "$oid": "507f1f77bcf86cd799439011"
  },
  "name": "Astana Grand Hotel",
  "city": "Astana",
  "ratingAvg": {
    "$numberDouble": "5.0"
  },
  "ratingCount": 1,
  "recentReviews": [
    {
      "reviewId": {
        "$oid": "507f1f77bcf86cd799439015"
      },
      "rating": 5,
      "comment": "Excellent service and comfortable room.",
      "createdAt": {
        "$date": "2026-12-24T10:00:00Z"
      }
    }
  ]
}
```
- **Advantages:** **Op 2** renders the hotel page in a single `findOne()` read, while document size stays bounded regardless of how many reviews accumulate in `reviews`.
- **Trade-offs (Cost):** Controlled duplication of up to 5 recent reviews. **Op 8** must insert into `reviews` and update `hotels.recentReviews` using `$slice: 5`; editing or deleting a recent review requires updating both locations.

---

### 3. Extended Reference Pattern (`snapshot` in `bookings`)
- **Problem & Improved Operation:** **Op 5** (guest booking history) must display the hotel name, room number, and booked nightly price. Referencing only IDs would require two `$lookup` joins (`hotels` and `rooms`) and would overwrite historical receipt prices whenever **Op 10** updates `rooms.pricePerNight`.
- **JSON Before:**
```json
{
  "_id": {
    "$oid": "507f1f77bcf86cd799439014"
  },
  "guestId": {
    "$oid": "507f1f77bcf86cd799439013"
  },
  "hotelId": {
    "$oid": "507f1f77bcf86cd799439011"
  },
  "roomId": {
    "$oid": "507f1f77bcf86cd799439012"
  },
  "checkIn": {
    "$date": "2026-12-18T14:00:00Z"
  },
  "checkOut": {
    "$date": "2026-12-23T12:00:00Z"
  },
  "totalPrice": {
    "$numberDecimal": "125000.00"
  },
  "currency": "KZT",
  "status": "completed",
  "createdAt": {
    "$date": "2026-12-05T10:30:00Z"
  }
}
```
- **JSON After:**
```json
{
  "_id": {
    "$oid": "507f1f77bcf86cd799439014"
  },
  "guestId": {
    "$oid": "507f1f77bcf86cd799439013"
  },
  "hotelId": {
    "$oid": "507f1f77bcf86cd799439011"
  },
  "roomId": {
    "$oid": "507f1f77bcf86cd799439012"
  },
  "checkIn": {
    "$date": "2026-12-18T14:00:00Z"
  },
  "checkOut": {
    "$date": "2026-12-23T12:00:00Z"
  },
  "totalPrice": {
    "$numberDecimal": "125000.00"
  },
  "currency": "KZT",
  "status": "completed",
  "createdAt": {
    "$date": "2026-12-05T10:30:00Z"
  },
  "snapshot": {
    "hotelName": "Astana Grand Hotel",
    "roomNumber": "205",
    "pricePerNight": {
      "$numberDecimal": "25000.00"
    }
  }
}
```
- **Advantages:** **Op 5** executes as a single indexed query with zero `$lookup` joins, and historical prices remain immutable even after **Op 10** price changes.
- **Trade-offs (Cost):** Modest per-document storage overhead (~100 bytes for `snapshot`). **Op 6** must copy the three snapshot fields at booking time, and intentional immutability means subsequent hotel renames do not retroactively alter past bookings (desirable for financial receipts).

---

## Step 5. Evaluate the Model

### 1. Top 3 Operations Verified Against the Model
All three queries below match `queries/queries.js` and the sample JSON documents verbatim:

```javascript
// Operation 1: Search hotels by city (sorted by average rating descending)
db.hotels.find(
    { city: "Astana" },
    { name: 1, city: 1, address: 1, ratingAvg: 1, ratingCount: 1, amenities: 1 }
).sort({ ratingAvg: -1 }).limit(20);

// Operation 2: View hotel details (including computed rating & latest 5 reviews)
db.hotels.findOne(
    { _id: ObjectId("507f1f77bcf86cd799439011") },
    {
        name: 1,
        city: 1,
        description: 1,
        address: 1,
        amenities: 1,
        ratingAvg: 1,
        ratingCount: 1,
        recentReviews: 1
    }
);

// Operation 3: Check room availability for a specific hotel and date range
const targetHotelId = ObjectId("507f1f77bcf86cd799439011");
const requestedCheckIn = ISODate("2027-01-10T14:00:00Z");
const requestedCheckOut = ISODate("2027-01-15T12:00:00Z");

const bookedRoomIds = db.bookings.distinct("roomId", {
    hotelId: targetHotelId,
    status: { $in: ["pending", "confirmed"] },
    checkIn: { $lt: requestedCheckOut },
    checkOut: { $gt: requestedCheckIn }
});

db.rooms.find(
    {
        hotelId: targetHotelId,
        status: "active",
        _id: { $nin: bookedRoomIds }
    },
    { roomNumber: 1, type: 1, pricePerNight: 1, capacity: 1, amenities: 1 }
).sort({ pricePerNight: 1 });
```

Additional operations **Op 4–Op 10** (review pagination, guest booking history, booking creation, booking cancellation, verified review submission with atomic hotel update, guest email lookup, and room update) are implemented in full in `queries/queries.js`.

### 2. Critical Evaluation: Relational (SQL) vs. MongoDB

| Dimension | Relational Database (SQL / 3NF) | Our MongoDB Model (CRD) |
| :--- | :--- | :--- |
| **Modeling Principle** | Normalize entities first, design queries afterwards | Start from application workload (queries), then shape documents |
| **Schema Layout** | Separate tables: `hotels`, `addresses`, `hotel_amenities`, `rooms`, `room_amenities`, `guests`, `bookings`, `reviews` | 5 collections; tightly coupled/bounded data (`address`, `amenities`, `recentReviews`, `snapshot`) embedded |
| **Hotel Details Read (Op 2)** | Multiple `JOIN`s + `AVG(rating)` aggregation | Single `findOne()` on `hotels` |
| **Booking History Read (Op 5)** | `JOIN bookings` + `rooms` + `hotels` (plus separate price-history table) | Single indexed `find()` on `bookings` via `snapshot` |
| **Data Duplication** | Minimal (foreign keys) | Controlled (`ratingAvg`, `ratingCount`, `recentReviews`, `snapshot`) |
| **Consistency Guarantees** | DB-enforced foreign keys & ACID by default | Single-document atomicity; multi-document transactions needed for **Op 8** |
| **Document Growth Risk** | Not applicable (normalized rows) | Controlled by referencing unbounded entities and capping `recentReviews` at 5 |

**Why ERD Entities Became CRD Collections:**
- `hotels`, `rooms`, `guests`, `bookings`, and `reviews` remain distinct collections because they are queried independently, evolve on different lifecycles, or grow without bound (`bookings`, `reviews`).
- Small, tightly bound attributes (`address`, `amenities`, `snapshot`) and a strictly bounded preview (`recentReviews`) are embedded inside their parent documents because they are read together with the parent on the hottest paths.

### 3. Advantages Gained vs. Costs Accepted
- **Advantages Gained:**
  - Single-document/single-collection reads on the hottest user paths (**Op 1**, **Op 2**, **Op 4**, **Op 5**).
  - Atomic conditional updates on individual documents (**Op 7** cancellation; **Op 8** `hotels` pipeline update).
  - Predictable document sizes far below the 16 MB ceiling.
  - Immutable historical billing/receipt accuracy via `bookings.snapshot`.
- **Costs Accepted:**
  - Controlled duplication (`ratingAvg`, `ratingCount`, `recentReviews`, `snapshot`) increases write-path complexity.
  - Cross-collection operations (**Op 6** overlap check + insert; **Op 8** `reviews` insert + `hotels` update) require application logic or multi-document transactions for strict ACID consistency.
  - Availability search (**Op 3**) requires two sequential indexed queries (`bookings.distinct` → `rooms.find`).

### 4. Choice of Modeling Approach: "A Bit of Both"
Following the MongoDB schema design methodology (*the simpler model*, *a bit of both*, *the most performant model*), we chose **"A Bit of Both"**:
- It avoids naive over-embedding (which would bloat `hotels` or `guests` with unbounded `reviews`/`bookings` arrays).
- It avoids strict 3NF over-normalization (which would force multi-table joins on **Op 1**, **Op 2**, and **Op 5**).
- Targeted patterns (**Computed**, **Subset**, **Extended Reference**) optimize only the high-frequency reads while keeping code maintainability reasonable for our project's scale.

---

## AI Usage
Google Gemini was used to align operation numbering (**Op 1–10**) and status lifecycles across documentation and `queries/queries.js`, fix invalid JSON comments in the Step 4 Before/After examples, format the BSON schema tables and SQL vs. MongoDB evaluation in English, and package the updated repository archive. All sample JSON files, original diagram sources (`ERD.drawio` / `CRD.drawio`), and final architectural decisions should be reviewed and verified by both team members prior to LMS submission and individual defense.
