// Real rejected insert. Exit nonzero if the validator accepts it or any unrelated failure occurs.
try {
  db.rooms.insertOne({_id:ObjectId(),hotelId:ObjectId(),roomNumber:"INVALID",type:"standard",
    pricePerNight:NumberDecimal("-1"),capacity:NumberInt(2),status:"active"});
  throw new Error("FAIL: invalid document accepted");
} catch (err) {
  if (err.code !== 121) throw err;
  print("PASS: MongoDB error "+err.code+" — "+err.message);
  printjson(err.errInfo);
}
