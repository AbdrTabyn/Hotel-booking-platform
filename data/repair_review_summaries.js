// Recovery after an interrupted review write: recompute mutable copies from canonical reviews.
for(const h of db.hotels.find()){
 const rs=db.reviews.find({hotelId:h._id}).sort({createdAt:-1,_id:-1}).toArray();
 const avg=rs.length?rs.reduce((s,r)=>s+Number(r.rating),0)/rs.length:0;
 const ratingAvg=EJSON.parse(JSON.stringify({$numberDouble:String(avg)}),{relaxed:false});
 const recentReviews=rs.slice(0,5).map(r=>({reviewId:r._id,rating:NumberInt(Number(r.rating)),...(r.comment===undefined?{}:{comment:r.comment}),createdAt:r.createdAt}));
 db.hotels.updateOne({_id:h._id},{$set:{ratingAvg,ratingCount:NumberInt(rs.length),recentReviews}});
}
print("Review summaries rebuilt from canonical reviews.");
