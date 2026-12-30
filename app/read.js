// Node.js driver: same workload and filters as Q01 / Op 1.
const {withDb}=require("./db");
withDb(async db=>{
  const hotels=await db.collection("hotels").find({
    $and:[{city:"Astana"},{ratingAvg:{$gt:3}},{$or:[{amenities:"Wi-Fi"},{amenities:"Parking"}]},{$nor:[{ratingCount:0},{name:/closed/i}]}]
  },{projection:{_id:0,name:1,city:1,ratingAvg:1,ratingCount:1}}).sort({ratingAvg:-1,name:1}).limit(5).toArray();
  console.table(hotels);
}).catch(err=>{console.error(err);process.exitCode=1;});
