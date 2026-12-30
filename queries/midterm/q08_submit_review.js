// Q08 (Operation 8). Submit a verified review and update the hotel rating and the copied recent-review preview.
// Standalone demonstration: sequential writers only. On failure, compensate or rebuild summaries.
// A production system should make the review insert and hotel update one replica-set transaction.
const booking=db.bookings.findOne({_id:ObjectId("0400000000000000000000c9"),status:"completed"});
if(!booking)throw new Error("A completed booking is required.");
if(db.reviews.findOne({bookingId:booking._id}))throw new Error("Booking already reviewed; rebuild before repeating.");
const h=db.hotels.findOne({_id:booking.hotelId});
const oldCount=Number(h.ratingCount);
const review={_id:ObjectId("05000000000000000000ff01"),hotelId:booking.hotelId,guestId:booking.guestId,
  bookingId:booking._id,rating:NumberInt(5),comment:"Helpful staff and a very comfortable stay.",createdAt:ISODate("2026-12-30T12:30:00Z")};
const inserted=db.reviews.insertOne(review);
printjson(inserted);
let applied=false;
try{
  const full=db.reviews.find({hotelId:h._id}).sort({createdAt:-1,_id:-1}).toArray();
  if(full.length!==oldCount+1)throw new Error("Stale rating count; repair summaries.");
  const avg=full.reduce((sum,r)=>sum+Number(r.rating),0)/full.length;
  const asDouble=EJSON.parse(JSON.stringify({$numberDouble:String(avg)}),{relaxed:false});
  const recent=full.slice(0,5).map(r=>({reviewId:r._id,rating:NumberInt(Number(r.rating)),...(r.comment===undefined?{}:{comment:r.comment}),createdAt:r.createdAt}));
  const update=db.hotels.updateOne({_id:h._id,ratingCount:h.ratingCount},{$inc:{ratingCount:NumberInt(1)},$set:{ratingAvg:asDouble,recentReviews:recent}});
  if(update.modifiedCount!==1)throw new Error("Hotel summary update failed.");
  applied=true;
  printjson(update);
}catch(err){
  // Avoid compensation for an ambiguous network error: repair and inspect instead.
  if(!applied && err.message && /Stale rating count|Hotel summary update failed/.test(err.message)){
    db.reviews.deleteOne({_id:review._id});
  }
  throw err;
}
printjson(db.hotels.findOne({_id:h._id},{_id:0,name:1,ratingCount:1,ratingAvg:1,"recentReviews.reviewId":1}));
