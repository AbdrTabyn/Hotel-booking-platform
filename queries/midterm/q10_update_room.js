// Q10 (Operation 10). Update a room's current nightly price and demonstrate that historical booking snapshots remain unchanged.
const roomId=ObjectId("020000000000000000000001");
const before=db.bookings.find({roomId},{"snapshot.pricePerNight":1}).limit(2).toArray();
printjson(db.rooms.updateOne({_id:roomId},{$set:{pricePerNight:NumberDecimal("42000.00"),status:"active"}}));
printjson(db.rooms.findOne({_id:roomId},{roomNumber:1,pricePerNight:1,status:1}));
const after=db.bookings.find({_id:{$in:before.map(b=>b._id)}},{"snapshot.pricePerNight":1}).toArray();
print("Historical prices (before / after):");printjson({before,after});
