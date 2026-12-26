// Operation 1: Search hotels by city

db.hotels.find({
    city: "Astana"
}).sort({
    ratingAvg: -1
});


// Operation 2: View hotel details

db.hotels.findOne({
    _id: ObjectId("507f1f77bcf86cd799439011")
});


// Operation 3: Check room availability

const hotelId = ObjectId("507f1f77bcf86cd799439011");

const checkIn = ISODate("2027-01-10T00:00:00Z");
const checkOut = ISODate("2027-01-15T00:00:00Z");

const bookedRoomIds = db.bookings.distinct("roomId", {
    hotelId: hotelId,
    status: "confirmed",
    checkIn: { $lt: checkOut },
    checkOut: { $gt: checkIn }
});

db.rooms.find({
    hotelId: hotelId,
    status: "active",
    _id: { $nin: bookedRoomIds }
});