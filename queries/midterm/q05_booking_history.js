// Q05 (Operation 5). What are guest 1's latest bookings with a historical nightly rate above KZT 10,000?
printjson(db.bookings.find({guestId:ObjectId("030000000000000000000001"),
  "snapshot.pricePerNight":{$gt:NumberDecimal("10000")}},
  {_id:0,checkIn:1,checkOut:1,totalPrice:1,status:1,snapshot:1}).sort({createdAt:-1}).limit(5).toArray());
