// Run against the intended empty database: mongosh ... --file schema/create_collections.js
const oid = { bsonType: "objectId" };
const date = { bsonType: "date" };
const str = (minLength = 1, maxLength = 500) => ({ bsonType: "string", minLength, maxLength });
const integer = (minimum, maximum) => ({ bsonType: "int", minimum, ...(maximum === undefined ? {} : { maximum }) });
const money = { bsonType: "decimal", minimum: NumberDecimal("0"), exclusiveMinimum: true };
const obj = (properties, required = Object.keys(properties)) => ({ bsonType: "object", required, properties, additionalProperties: false });
const array = (items, maxItems) => ({ bsonType: "array", items, maxItems });
const choice = (...values) => ({ enum: values });
const reviewPreview = obj({ reviewId: oid, rating: integer(1, 5), comment: { bsonType: "string", maxLength: 3000 }, createdAt: date }, ["reviewId", "rating", "createdAt"]);
const schemas = {
  hotels: obj({
    _id: oid, name: str(2, 120), city: str(), description: { bsonType: "string", maxLength: 2000 },
    address: obj({ street: str(), postalCode: str(), country: str() }),
    amenities: array(str(), 30), ratingAvg: { bsonType: "double", minimum: 0, maximum: 5 },
    ratingCount: integer(0), recentReviews: array(reviewPreview, 5)
  }, ["_id", "name", "city", "address", "ratingAvg", "ratingCount", "recentReviews"]),
  rooms: obj({
    _id: oid, hotelId: oid, roomNumber: str(), type: choice("standard", "deluxe", "suite", "family"),
    pricePerNight: money, capacity: integer(1), status: choice("active", "maintenance", "inactive"), amenities: array(str(), 20)
  }, ["_id", "hotelId", "roomNumber", "type", "pricePerNight", "capacity", "status"]),
  guests: obj({
    _id: oid, firstName: str(), lastName: str(),
    email: { bsonType: "string", pattern: "^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$" },
    phone: { bsonType: "string", pattern: "^\\+[1-9][0-9]{7,14}$" }, createdAt: date
  }),
  bookings: obj({
    _id: oid, guestId: oid, hotelId: oid, roomId: oid, checkIn: date, checkOut: date, totalPrice: money,
    currency: { bsonType: "string", pattern: "^[A-Z]{3}$" },
    status: choice("pending", "confirmed", "completed", "cancelled"), createdAt: date,
    snapshot: obj({ hotelName: str(2, 120), roomNumber: str(), pricePerNight: money })
  }),
  reviews: obj({
    _id: oid, hotelId: oid, guestId: oid, bookingId: oid, rating: integer(1, 5),
    comment: { bsonType: "string", maxLength: 3000 }, createdAt: date
  }, ["_id", "hotelId", "guestId", "bookingId", "rating", "createdAt"])
};
for (const [name, schema] of Object.entries(schemas)) {
  const validator = name === "bookings"
    ? { $and: [{ $jsonSchema: schema }, { $expr: { $lt: ["$checkIn", "$checkOut"] } }] }
    : { $jsonSchema: schema };
  if (db.getCollectionNames().includes(name)) {
    const result = db.runCommand({ collMod: name, validator, validationLevel: "strict", validationAction: "error" });
    if (!result.ok) throw new Error(tojson(result));
  } else {
    db.createCollection(name, { validator, validationLevel: "strict", validationAction: "error" });
  }
}
db.hotels.createIndex({ city: 1, ratingAvg: -1 });
db.rooms.createIndex({ hotelId: 1, status: 1 });
db.rooms.createIndex({ hotelId: 1, roomNumber: 1 }, { unique: true });
db.guests.createIndex({ email: 1 }, { unique: true });
db.bookings.createIndex({ hotelId: 1, status: 1, checkIn: 1, checkOut: 1, roomId: 1 });
db.bookings.createIndex({ guestId: 1, createdAt: -1 });
db.reviews.createIndex({ hotelId: 1, createdAt: -1 });
db.reviews.createIndex({ bookingId: 1 }, { unique: true });
print("Created/updated five collections with strict validators and A3 indexes.");
