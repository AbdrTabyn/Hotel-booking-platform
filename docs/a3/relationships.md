# Step 2. Map Entities and Relationships

## 2.1. Main Entities

The Hotel Booking Platform consists of five main entities:
Hotels, Rooms, Guests, Bookings, and Reviews.

### Hotels
Stores general hotel information.

Attributes:
- hotelId (Primary Key)
- name
- city
- address
- description
- amenities

### Rooms
Stores information about individual hotel rooms.

Attributes:
- roomId (Primary Key)
- hotelId (Foreign Key)
- roomNumber
- type
- pricePerNight
- capacity
- amenities
- status

### Guests
Stores registered guest information.

Attributes:
- guestId (Primary Key)
- firstName
- lastName
- email
- phone
- createdAt

### Bookings
Stores guest reservations and booking details.

Attributes:
- bookingId (Primary Key)
- guestId (Foreign Key)
- roomId (Foreign Key)
- checkIn
- checkOut
- pricePerNight
- totalPrice
- currency
- status
- createdAt

### Reviews
Stores guest feedback after completed stays.

Attributes:
- reviewId (Primary Key)
- hotelId (Foreign Key)
- guestId (Foreign Key)
- bookingId (Foreign Key)
- rating
- comment
- createdAt

## 2.2. Relationships and Cardinality

| Relationship | Cardinality | Estimated Quantity |
|---|---|---|
| Hotel - Rooms | One-to-Many | 10-100 rooms per hotel |
| Room - Bookings | One-to-Many | Approximately 17 bookings per room per year |
| Guest - Bookings | One-to-Many | Approximately 4 bookings per guest per year |
| Hotel - Reviews | One-to-Many | 0 to thousands of reviews |
| Guest - Reviews | One-to-Many | 0-10 reviews per guest per year |
| Booking - Review | One-to-Zero-or-One | Maximum one review per booking |
| Guest - Hotel | Many-to-Many | Through bookings and rooms |

The many-to-many relationship between guests and hotels
is implemented through bookings and rooms.

A guest can book rooms in multiple hotels, while each
hotel can accommodate many different guests.

Booking and review histories grow continuously over time.
Therefore, their complete histories should not be stored
inside a single hotel, room, or guest document.

## 2.3. Embedding and Referencing Decisions

### Hotels - Rooms: Referencing

Hotel and room information is frequently accessed together.
However, rooms are also queried independently by price,
capacity, type, and availability. Room prices and statuses
change independently of hotel information.

Decision: Store rooms in a separate collection and reference
the hotel using hotelId.

### Rooms - Bookings: Referencing

Room and booking information is accessed together when
checking availability. Bookings are queried by room and date.
Booking statuses change independently, and booking history
grows continuously.

Decision: Store bookings separately and reference roomId.

### Guests - Bookings: Referencing

Guest and booking information is accessed together when
viewing reservation history. Bookings can be queried by guestId.
Guest profiles and booking statuses change independently.

Decision: Store bookings separately to avoid unbounded arrays.

### Hotels - Reviews: Hybrid Approach

Hotel information and recent reviews are frequently read
together. Reviews can also be queried by hotelId and rating.
New reviews are added independently of hotel information.

Decision: Store all reviews in a separate collection and embed
the five most recent reviews in each hotel document.

### Guests - Reviews: Referencing

Guest and review information is sometimes accessed together.
Reviews can be queried by guestId. Guest profiles and review
content may change independently.

Decision: Reference guestId in review documents.

### Bookings - Reviews: Referencing

Bookings and reviews are occasionally accessed together.
Reviews can be queried by bookingId. Booking status and review
content have different update patterns.

Decision: Reference bookingId and enforce a maximum of
one review per booking using a unique index.

### Guests - Hotels: Referencing

Guests can visit multiple hotels, and hotels receive many
different guests. These relationships are queried through
booking history. Guest and hotel information change
independently.

Decision: Implement the many-to-many relationship through
the bookings and rooms collections.

### Embedded Data

The following data is embedded because it is bounded
and frequently accessed with its parent document:

- Hotel address: embedded object.
- Hotel amenities: array, maximum 30 elements.
- Room amenities: array, maximum 20 elements.
- Recent hotel reviews: array, maximum 5 elements.
- Booking snapshot: hotel name, room number, and booked price.

This hybrid approach balances read performance,
data consistency, and scalability.
