// Run after import and again after CRUD demonstrations.
const links = [
  ["rooms","hotelId","hotels"], ["bookings","guestId","guests"], ["bookings","hotelId","hotels"],
  ["bookings","roomId","rooms"], ["reviews","hotelId","hotels"], ["reviews","guestId","guests"],
  ["reviews","bookingId","bookings"], ["hotels","recentReviews.reviewId","reviews"]
];
let errors=0;
for (const [source,field,target] of links) {
  const pipeline = field.includes(".")
    ? [{ $unwind:"$recentReviews" }, { $lookup:{from:target,localField:field,foreignField:"_id",as:"match"} }, { $match:{match:{$size:0}} }]
    : [{ $lookup:{from:target,localField:field,foreignField:"_id",as:"match"} }, { $match:{match:{$size:0}} }];
  const n=db.getCollection(source).aggregate([...pipeline,{$count:"n"}]).toArray()[0]?.n||0;
  print(source+"."+field+" -> "+target+": "+n+" orphan(s)"); errors+=n;
}
const inconsistentBookings=db.bookings.aggregate([
  {$lookup:{from:"rooms",localField:"roomId",foreignField:"_id",as:"room"}},{$unwind:"$room"},
  {$match:{$expr:{$ne:["$hotelId","$room.hotelId"]}}},{$count:"n"}
]).toArray()[0]?.n||0;
const inconsistentReviews=db.reviews.aggregate([
  {$lookup:{from:"bookings",localField:"bookingId",foreignField:"_id",as:"booking"}},{$unwind:"$booking"},
  {$match:{$expr:{$or:[{$ne:["$hotelId","$booking.hotelId"]},{$ne:["$guestId","$booking.guestId"]},{$ne:["$booking.status","completed"]}]}}},{$count:"n"}
]).toArray()[0]?.n||0;
print("Booking/room mismatches: "+inconsistentBookings);print("Unverified/mismatched reviews: "+inconsistentReviews);
errors+=inconsistentBookings+inconsistentReviews;
for(const h of db.hotels.find()){
  const rs=db.reviews.find({hotelId:h._id}).sort({createdAt:-1,_id:-1}).toArray();
  const avg=rs.length?rs.reduce((s,r)=>s+Number(r.rating),0)/rs.length:0;
  if(Number(h.ratingCount)!==rs.length || Math.abs(Number(h.ratingAvg)-avg)>1e-8 ||
     h.recentReviews.map(r=>String(r.reviewId)).join()!==rs.slice(0,5).map(r=>String(r._id)).join()){
    print("Review summary mismatch: "+h.name);errors++;
  }
}
printjson(Object.fromEntries(["hotels","rooms","guests","bookings","reviews"].map(n=>[n,db.getCollection(n).countDocuments()])));
if(errors)throw new Error(errors+" consistency error(s)");
print("PASS: all references, verified reviews and rating summaries are consistent.");
