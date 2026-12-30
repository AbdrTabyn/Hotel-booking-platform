// Node.js driver: Q10 / Op 10. Update today's room price; keep historical snapshots intact.
const {withDb}=require("./db");
const {ObjectId,Decimal128}=require("mongodb");
withDb(async db=>{
  const _id=new ObjectId("020000000000000000000001");
  const result=await db.collection("rooms").updateOne({_id},{$set:{pricePerNight:Decimal128.fromString("43000.00"),status:"active"}});
  if(result.matchedCount!==1)throw new Error("Room not found");
  const room=await db.collection("rooms").findOne({_id},{projection:{roomNumber:1,pricePerNight:1,status:1}});
  console.log({matched:result.matchedCount,modified:result.modifiedCount,room:room.roomNumber,price:room.pricePerNight.toString(),status:room.status});
}).catch(err=>{console.error(err);process.exitCode=1;});
