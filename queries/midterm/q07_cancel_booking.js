// Q07 (Operation 7). Can guest 1 cancel the pending booking created in Q06?
const id=ObjectId("04000000000000000000ff01");
const result=db.bookings.updateOne({_id:id,guestId:ObjectId("030000000000000000000001"),status:{$in:["pending","confirmed"]}},{$set:{status:"cancelled"}});
printjson(result);
if(result.modifiedCount!==1)throw new Error("Expected one active booking; run Q06 first on a clean dataset.");
printjson(db.bookings.findOne({_id:id},{status:1,snapshot:1}));
