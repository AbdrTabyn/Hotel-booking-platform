// Q01 (Operation 1). Which well-rated Astana hotels provide Wi-Fi or parking, excluding empty-rating or demo-closed hotels?
printjson(db.hotels.find({
  $and:[{city:"Astana"},{ratingAvg:{$gt:3}},
    {$or:[{amenities:"Wi-Fi"},{amenities:"Parking"}]},
    {$nor:[{ratingCount:0},{name:/closed/i}]}]
},{_id:0,name:1,city:1,ratingAvg:1,ratingCount:1}).sort({ratingAvg:-1,name:1}).limit(5).toArray());
