// Q09 (Operation 9, extended). Register two synthetic guest accounts, find one by email, then delete the unused accounts safely.
const accounts=[1,2].map(n=>({_id:ObjectId(),firstName:"Temporary"+n,lastName:"Example",
  email:"midterm-temp"+n+"@example.com",phone:"+99900000000"+n,createdAt:ISODate("2026-12-30T12:00:00Z")}));
printjson(db.guests.insertMany(accounts));
printjson(db.guests.findOne({email:accounts[0].email},{_id:0,firstName:1,lastName:1,email:1}));
for(const account of accounts){
  if(db.bookings.countDocuments({guestId:account._id})||db.reviews.countDocuments({guestId:account._id}))throw new Error("Account is referenced");
  printjson(db.guests.deleteOne({_id:account._id}));
}
