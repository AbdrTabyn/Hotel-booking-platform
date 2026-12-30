// Deterministic, synthetic dataset; no real personal records and no external dependency.
const fs = require("node:fs");
const path = require("node:path");
let state = 2532;
function rand() { state = (Math.imul(state, 1664525) + 1013904223) >>> 0; return state / 4294967296; }
const pick = a => a[Math.floor(rand() * a.length)];
const id = (category, index) => ({ $oid: category.toString(16).padStart(2,"0") + index.toString(16).padStart(22,"0") });
const date = x => ({ $date: new Date(x).toISOString() });
const int = x => ({ $numberInt: String(x) });
const double = x => ({ $numberDouble: String(x) });
const money = x => ({ $numberDecimal: x.toFixed(2) });
const DAY = 86400000;
const cities = ["Astana","Almaty","Shymkent","Karaganda","Aktau","Turkistan"];
const types = ["standard","deluxe","suite","family"];
const names = ["Grand","Garden","Steppe","Skyline","Central","Harbor"];
const hotels = Array.from({length:30}, (_,i) => ({
  _id:id(1,i+1), name: cities[i%6]+" "+names[Math.floor(i/6)]+" Hotel", city:cities[i%6],
  description:"Synthetic hotel profile for the coursework dataset.",
  address:{street:(10+i)+" Example Street",postalCode:String(10000+i).padStart(6,"0"),country:"Kazakhstan"},
  amenities:i%3===0?["Wi-Fi","Parking","Pool","Restaurant"]:["Wi-Fi","Parking","Breakfast"],
  ratingAvg:double(0),ratingCount:int(0),recentReviews:[]
}));
const rooms = Array.from({length:250},(_,i)=>{
  const hotelIndex=i%30, type=types[Math.floor(i/30)%4];
  return {_id:id(2,i+1),hotelId:hotels[hotelIndex]._id,roomNumber:String(101+Math.floor(i/30)),
    type,pricePerNight:money((18000+Math.floor(rand()*22)*1000)+(type==="suite"?17000:0)),
    capacity:int(type==="family"?4:2),status:i<30?"active":i%19===0?"maintenance":i%31===0?"inactive":"active",
    amenities:["Wi-Fi","TV","Private Bathroom"]};
});
const guests=Array.from({length:150},(_,i)=>({
  _id:id(3,i+1),firstName:"DemoGuest"+String(i+1).padStart(3,"0"),lastName:"Example",
  email:"guest"+(i+1)+"@example.com",phone:"+999000"+String(i+1).padStart(6,"0"),
  createdAt:date(Date.UTC(2025,11,1)+Math.floor(rand()*20)*DAY)
}));
const activeRooms=rooms.filter(r=>r.status==="active");
const hotelMap=new Map(hotels.map(h=>[h._id.$oid,h]));
const roomMap=new Map(rooms.map(r=>[r._id.$oid,r]));
const occupied=new Map();
const bookings=[];
const reviews=[];
for(let i=0;i<500;i++){
  const status=i<330?"completed":i<400?"confirmed":i<470?"pending":"cancelled";
  let room,start,end,nights;
  do {
    // Power-law-like skew: more bookings at the first few hotels/rooms.
    room=activeRooms[Math.floor(Math.pow(rand(),2)*activeRooms.length)];
    const base=status==="completed"?Date.UTC(2026,0,1):Date.UTC(2027,0,1);
    start=base+Math.floor(rand()*(status==="completed"?350:175))*DAY;
    nights=1+Math.floor(rand()*6);end=start+nights*DAY;
  } while(status!=="cancelled" && (occupied.get(room._id.$oid)||[]).some(b=>b[0]<end&&b[1]>start));
  if(status!=="cancelled"){const list=occupied.get(room._id.$oid)||[];list.push([start,end]);occupied.set(room._id.$oid,list);}
  const hotel=hotelMap.get(room.hotelId.$oid),guest=i===0?guests[0]:pick(guests);
  const b={_id:id(4,i+1),guestId:guest._id,hotelId:hotel._id,roomId:room._id,
    checkIn:date(start),checkOut:date(end),totalPrice:money(Number(room.pricePerNight.$numberDecimal)*nights),
    currency:"KZT",status,createdAt:date(start-(1+Math.floor(rand()*20))*DAY),
    snapshot:{hotelName:hotel.name,roomNumber:room.roomNumber,pricePerNight:room.pricePerNight}};
  bookings.push(b);
  if(i<200){
    const rating=pick([2,3,4,4,5,5,5,5]);
    reviews.push({_id:id(5,i+1),hotelId:b.hotelId,guestId:b.guestId,bookingId:b._id,rating:int(rating),
      comment:pick(["Clean and comfortable room.","Friendly service.","Good location.","Convenient check-in.","Quiet stay."]),createdAt:date(end+DAY)});
  }
}
for(const h of hotels){
  const rs=reviews.filter(r=>r.hotelId.$oid===h._id.$oid).sort((a,b)=>b.createdAt.$date.localeCompare(a.createdAt.$date)||b._id.$oid.localeCompare(a._id.$oid));
  h.ratingCount=int(rs.length);
  h.ratingAvg=double(rs.length?rs.reduce((s,r)=>s+Number(r.rating.$numberInt),0)/rs.length:0);
  h.recentReviews=rs.slice(0,5).map(r=>({reviewId:r._id,rating:r.rating,comment:r.comment,createdAt:r.createdAt}));
}
const out=path.join(__dirname,"generated");fs.mkdirSync(out,{recursive:true});
for(const [name,docs] of Object.entries({hotels,rooms,guests,bookings,reviews})){
  fs.writeFileSync(path.join(out,name+".json"),JSON.stringify(docs,null,2)+"\n");
  console.log(name,docs.length);
}
