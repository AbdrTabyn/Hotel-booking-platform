// Q02 (Operation 2). What are the address, facilities, computed rating and most recent reviews of Astana Grand Hotel?
printjson(db.hotels.findOne({ _id:ObjectId("010000000000000000000001") },
  {name:1,city:1,address:1,amenities:1,ratingAvg:1,ratingCount:1,recentReviews:1}));
