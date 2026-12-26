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
| Room - Bookings | One-to-Many | 20-100 bookings per room per year |
| Guest - Bookings | One-to-Many | 1-10 bookings per guest per year |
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
