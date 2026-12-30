const { MongoClient }=require("mongodb");
async function withDb(work) {
  if(!process.env.MONGODB_URI)throw new Error("Set MONGODB_URI in .env");
  const client=new MongoClient(process.env.MONGODB_URI);
  try { await client.connect(); return await work(client.db(process.env.DB_NAME||"hotel_booking")); }
  finally { await client.close(); }
}
module.exports={withDb};
