// hotels is loaded separately using mongoimport. All other collections use insertMany.
const fs = require("fs");
if (db.hotels.countDocuments() !== 30) throw new Error("Import the 30 hotels first.");
for (const name of ["guests", "rooms", "bookings", "reviews"]) {
  if (db.getCollection(name).countDocuments()) throw new Error(name + " is not empty. Rebuild the coursework database first.");
}
for (const name of ["guests", "rooms", "bookings", "reviews"]) {
  const docs = EJSON.parse(fs.readFileSync("data/generated/" + name + ".json", "utf8"), { relaxed: false });
  const result = db.getCollection(name).insertMany(docs);
  print(name + ": " + Object.keys(result.insertedIds).length + " inserted");
}
