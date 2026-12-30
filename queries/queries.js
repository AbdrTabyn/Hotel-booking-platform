// ============================================================================
// Hotel Booking Platform — MongoDB Queries (Assignment 3, Step 5)
// Unified Operation Numbering: Operations 1–10 (synced with documentation)
// Canonical Statuses:
//   rooms.status:    "active" | "maintenance" | "inactive"
//   bookings.status: "pending" | "confirmed" | "completed" | "cancelled"
// ============================================================================

// Operation 1: Search hotels by city 
db.hotels.find(
    { city: "Astana" },
    { name: 1, city: 1, address: 1, ratingAvg: 1, ratingCount: 1, amenities: 1 }
).sort({ ratingAvg: -1 }).limit(20);


// Operation 2: View hotel details 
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


// Operation 4: View paginated hotel reviews 
const page = 1;
const pageSize = 10;

db.reviews.find(
    { hotelId: ObjectId("507f1f77bcf86cd799439011") },
    { guestId: 1, rating: 1, comment: 1, createdAt: 1 }
).sort({ createdAt: -1 }).skip((page - 1) * pageSize).limit(pageSize);


// Operation 5: View guest booking history 
db.bookings.find(
    { guestId: ObjectId("507f1f77bcf86cd799439013") },
    {
        checkIn: 1,
        checkOut: 1,
        totalPrice: 1,
        currency: 1,
        status: 1,
        createdAt: 1,
        snapshot: 1
    }
).sort({ createdAt: -1 });


// Operation 6: Create a new booking 
db.bookings.insertOne({
    guestId: ObjectId("507f1f77bcf86cd799439013"),
    hotelId: ObjectId("507f1f77bcf86cd799439011"),
    roomId: ObjectId("507f1f77bcf86cd799439012"),
    checkIn: ISODate("2027-01-10T14:00:00Z"),
    checkOut: ISODate("2027-01-15T12:00:00Z"),
    totalPrice: NumberDecimal("125000.00"),
    currency: "KZT",
    status: "pending",
    createdAt: ISODate("2026-12-30T11:00:00Z"),
    snapshot: {
        hotelName: "Astana Grand Hotel",
        roomNumber: "205",
        pricePerNight: NumberDecimal("25000.00")
    }
});


// Operation 7: Cancel an active booking 
db.bookings.updateOne(
    {
        _id: ObjectId("507f1f77bcf86cd799439014"),
        guestId: ObjectId("507f1f77bcf86cd799439013"),
        status: { $in: ["pending", "confirmed"] }
    },
    {
        $set: { status: "cancelled" }
    }
);


// Operation 8: Submit a verified review 
const newReviewId = ObjectId("507f1f77bcf86cd799439099");
const newRating = 4;
const newComment = "Clean room and fast check-in.";
const reviewCreatedAt = ISODate("2026-12-30T12:00:00Z");

db.reviews.insertOne({
    _id: newReviewId,
    hotelId: ObjectId("507f1f77bcf86cd799439011"),
    guestId: ObjectId("507f1f77bcf86cd799439013"),
    bookingId: ObjectId("507f1f77bcf86cd799439014"),
    rating: newRating,
    comment: newComment,
    createdAt: reviewCreatedAt
});

db.hotels.updateOne(
    { _id: ObjectId("507f1f77bcf86cd799439011") },
    [
        {
            $set: {
                ratingAvg: {
                    $round: [
                        {
                            $divide: [
                                { $add: [{ $multiply: ["$ratingAvg", "$ratingCount"] }, newRating] },
                                { $add: ["$ratingCount", 1] }
                            ]
                        },
                        2
                    ]
                },
                ratingCount: { $add: ["$ratingCount", 1] },
                recentReviews: {
                    $slice: [
                        {
                            $concatArrays: [
                                [
                                    {
                                        reviewId: newReviewId,
                                        rating: newRating,
                                        comment: newComment,
                                        createdAt: reviewCreatedAt
                                    }
                                ],
                                "$recentReviews"
                            ]
                        },
                        5
                    ]
                }
            }
        }
    ]
);


// Operation 9: Look up guest profile by email
db.guests.findOne(
    { email: "aruzhan.saparova@example.com" },
    { firstName: 1, lastName: 1, email: 1, phone: 1, createdAt: 1 }
);


// Operation 10: Update room price or operational status
db.rooms.updateOne(
    {
        hotelId: ObjectId("507f1f77bcf86cd799439011"),
        roomNumber: "205"
    },
    {
        $set: {
            pricePerNight: NumberDecimal("28000.00"),
            status: "active"
        }
    }
);
