# Step 1. Evaluate the Application Workload

## 1.1. System Description

The Hotel Booking Platform allows guests to search for
hotels, browse rooms, check availability, make reservations,
and leave reviews after their stay.

Hotel managers can manage room information, prices,
and availability.

The most frequent operations are searching for hotels,
viewing hotel details, and checking room availability.

The main business requirements are fast search results,
accurate availability information, reliable booking
operations, and prevention of double bookings.

## 1.2. Data Volume Estimation

| Entity | Current Documents | After One Year | Average Document Size |
|---|---:|---:|---:|
| Hotels | 100 | 300 | 4 KB |
| Rooms | 2,000 | 6,000 | 1 KB |
| Guests | 5,000 | 20,000 | 0.8 KB |
| Bookings | 10,000 | 60,000 | 1.5 KB |
| Reviews | 2,000 | 12,000 | 0.8 KB |
| Total | 19,100 | 98,300 | |

### Estimation Reasoning

- Hotels: The platform starts with 100 hotels and is
  expected to reach 300 hotels within one year.

- Rooms: Each hotel has approximately 20 rooms.
  Therefore, the number of rooms grows from
  2,000 to 6,000.

- Guests: Approximately 15,000 new guests are expected
  to register during the year.

- Bookings: The platform receives approximately
  137 new bookings per day, resulting in around
  50,000 additional bookings per year.

- Reviews: Approximately 20% of new bookings result
  in a review, generating around 10,000 new reviews
  per year.

All values are estimated based on the expected
application workload rather than actual production data.

## 1.3. Ranked Workload Operations

| Rank | Operation | Type | Frequency | Requirement |
|---:|---|---|---|---|
| 1 | Search hotels by city | Read | 10,000/day | Under 100 ms |
| 2 | View hotel details | Read | 7,000/day | Under 100 ms |
| 3 | Check room availability | Read | 4,000/day | Fresh data, under 200 ms |
| 4 | View hotel reviews | Read | 2,000/day | Under 200 ms |
| 5 | Create booking | Write | 137/day | Durable, no double booking |
| 6 | View booking history | Read | 500/day | Under 200 ms |
| 7 | Cancel booking | Write | 15/day | Durable and consistent |
| 8 | Submit review | Write | 27/day | Durable |
| 9 | Update room price | Write | 20/day | Consistent data |
| 10 | Register guest | Write | 41/day | Unique email, durable |

### Workload Analysis

The platform has a read-heavy workload because guests
usually search and compare several hotels before making
a reservation.

Hotel search, hotel details, and room availability are
the three highest-priority read operations.

Booking creation is the most critical write operation
because incorrect availability information may lead
to double bookings.

The estimated response times are performance targets,
not measured results.
