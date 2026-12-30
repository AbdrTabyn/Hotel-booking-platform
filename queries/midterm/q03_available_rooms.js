// Q03 (Operation 3). Which active rooms at Astana Grand Hotel are available for 10–15 January 2027 within KZT 60,000 per night?
const hotel=db.hotels.findOne({name:"Astana Grand Hotel"},{_id:1});
if(!hotel) throw new Error("Hotel not found");
const checkIn=ISODate("2027-01-10T00:00:00Z"),checkOut=ISODate("2027-01-15T00:00:00Z");
const reserved=db.bookings.distinct("roomId",{hotelId:hotel._id,status:{$in:["pending","confirmed"]},checkIn:{$lt:checkOut},checkOut:{$gt:checkIn}});
printjson(db.rooms.find({hotelId:hotel._id,status:"active",_id:{$nin:reserved},pricePerNight:{$lte:NumberDecimal("60000")}},
  {_id:0,roomNumber:1,type:1,pricePerNight:1,capacity:1}).sort({pricePerNight:1}).limit(5).toArray());
