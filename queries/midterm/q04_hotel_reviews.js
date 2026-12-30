// Q04 (Operation 4). Which five latest reviews of the selected hotel have a score above one and non-placeholder comments?
printjson(db.reviews.find({hotelId:ObjectId("010000000000000000000001"),
  rating:{$ne:1},comment:{$not:/^test/i}},
  {_id:0,rating:1,comment:1,createdAt:1}).sort({createdAt:-1,_id:-1}).skip(0).limit(5).toArray());
