# Midterm report working notes (not the final submission)

Title page: Advanced Databases (NoSQL), Topic 8 Hotel Booking Platform; Yestaiuly Abdurrakhim and Orynbasar Zharkynbek, SE-2532.

## 1. Project framing
The proposed platform allows guests to compare hotels, search available rooms, book and cancel reservations, view past bookings and submit verified reviews. Hotel managers maintain room prices and operational availability. It is relevant because guests must see availability, price and reliable reviews together before booking.

The choice of MongoDB follows the Assignment 3 workload. Op 1 and Op 2 read city, facilities, rating and recent reviews together; embedding a bounded address, amenities and preview removes multiple joins. Op 5 reads historical booking details from an immutable snapshot, avoiding repeated joins and preserving the amount agreed at booking. Reviews and bookings can grow independently and are referenced rather than embedded in unbounded arrays. Op 3 performs a time-overlap query before selecting rooms. The trade-off is that application workflows must enforce reference integrity and update mutable copied values.

### Comparable products
Booking.com's public room listings display property names, locations, rating scores and review counts together. This suggests reading search-card attributes as one unit; our hotels collection combines these values, with a computed count and rating. Its home page asks for dates and occupancy, which motivates a separate availability query in our design. Agoda's help center explains that accommodation details and amenities are shown on property pages, room rates can show breakfast inclusions, booking details can show property/address information, and reviews are tied to verified bookers. These observable requirements align with embedded hotel amenities, separate room records, booking snapshots and a verified-review bookingId. Our system intentionally uses a 1–5 review scale and independently verifies a completed booking. We infer access patterns from public UI, not their actual database implementations.

Sources (accessed 30 December 2026):
- Booking.com homepage, https://www.booking.com/
- Booking.com rooms, https://www.booking.com/rooms/index.en-gb.html
- Agoda Help Center, https://www.agoda.com/info/contact.html

Insert use_case.png and sequence.png. The sequence diagram corresponds exactly to Q03: findOne hotel, distinct reserved room IDs, find available rooms.

## 2. Final CRD
Insert final_CRD.png. Five collections and BSON fields unchanged from final A3. Implemented strict schema validation, date-order checks, unique indexes, and the previously promised array limits. Op 9 extended to allow safe deletion of new unreferenced accounts. Op 6 checks references and availability before insert. Op 8 checks completed status / one review per booking and synchronizes mutable rating count, average and top-five preview. Price snapshots deliberately remain historical. Instructor feedback: confirm and document any actual feedback before submission; none supplied in the current materials.

## 3. Validators
List the five collections and their rules; cite schema/create_collections.js. Use actual validation screenshot from schema/test_validation.js. A room with a negative Decimal128 price must fail since pricePerNight is strictly positive. Do not present expected results as actual output.

## 4. Data
The deterministic generator uses synthetic IDs, names and reserved example.com email addresses. It produces 30 hotels, 250 rooms, 150 guests, 500 bookings and 200 reviews. Dates cover 2026–2027; popular rooms attract more bookings. Non-cancelled stays do not overlap at generation time. Hotels use mongoimport, other collections insertMany. Include the actual reference check and database counts from the demo output.

## 5. CRUD queries
For each Q01–Q10, include business question, code (compact excerpt if needed), and genuine screenshot from the run. Include the Node driver read and write evidence. Explain Q08 consistency: the standalone demo has sequential writers and a repair script; with production concurrent writers a replica-set transaction is needed. If the second write fails, the review may exist without the hotel summary being current; recompute from the review collection and validate. Q10 changes current room price while a booking's historical snapshot remains unchanged.

## 6. AI usage
ChatGPT assisted with implementation drafts, documentation and diagrams. Before submitting, the team must run all commands on its local MongoDB installation, independently inspect outputs, fix issues, and understand each query. Update this disclosure with the actual checks performed and any changes made.
