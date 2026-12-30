// Q06 (Operation 6). Can guest 1 book an active, available room for three nights?
const guest=db.guests.findOne({email:"guest1@example.com"});
const room=db.rooms.findOne({_id:ObjectId("020000000000000000000001"),status:"active"});
if(!guest||!room)throw new Error("Guest or active room not found");
const hotel=db.hotels.findOne({_id:room.hotelId});
const checkIn=ISODate("2027-08-10T00:00:00Z"),checkOut=ISODate("2027-08-13T00:00:00Z");
const bookingId=ObjectId("04000000000000000000ff01");
if(db.bookings.findOne({_id:bookingId}))throw new Error("Demo booking exists; rebuild before repeating Q06.");
if(db.bookings.findOne({roomId:room._id,status:{$in:["pending","confirmed"]},checkIn:{$lt:checkOut},checkOut:{$gt:checkIn}}))throw new Error("Room unavailable");
const total=NumberDecimal((Number(room.pricePerNight.toString())*3).toFixed(2));
printjson(db.bookings.insertOne({_id:bookingId,guestId:guest._id,hotelId:hotel._id,roomId:room._id,
  checkIn,checkOut,totalPrice:total,currency:"KZT",status:"pending",createdAt:ISODate("2026-12-30T12:00:00Z"),
  snapshot:{hotelName:hotel.name,roomNumber:room.roomNumber,pricePerNight:room.pricePerNight}}));
printjson(db.bookings.findOne({_id:bookingId},{status:1,totalPrice:1,snapshot:1}));
