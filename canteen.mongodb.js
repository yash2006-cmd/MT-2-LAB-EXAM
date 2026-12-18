// Run in mongosh or MongoDB Compass
use("canteenDB");

// ---------- Setup (run once) ----------
db.dishes.drop();
db.dishes.insertMany([
  { id: 1, name: "Veg Burger", cuisine: "Western", category: "Snacks", price: 90, quantityAvailable: 20 },
  { id: 2, name: "Paneer Wrap", cuisine: "Indian", category: "Snacks", price: 120, quantityAvailable: 0 },
  { id: 3, name: "Masala Dosa", cuisine: "South Indian", category: "Breakfast", price: 80, quantityAvailable: 15 },
  { id: 4, name: "Idli Sambar", cuisine: "South Indian", category: "Breakfast", price: 60, quantityAvailable: 10 },
  { id: 5, name: "Cold Coffee", cuisine: "Cafe", category: "Beverages", price: 70, quantityAvailable: 25 },
  { id: 6, name: "Chole Bhature", cuisine: "Indian", category: "Main Course", price: 110, quantityAvailable: 0 },
]);

// ---------- Q5: New menu item ----------
db.dishes.insertOne({
  id: 7, name: "Veg Sandwich", cuisine: "Western",
  category: "Snacks", price: 65, quantityAvailable: 30,
});
print("Q5: All Snacks dishes");
printjson(db.dishes.find({ category: "Snacks" }).toArray());

// ---------- Q6: Budget search (70 to 110 inclusive) ----------
print("Q6: Dishes priced 70-110");
printjson(
  db.dishes.find({ price: { $gte: 70, $lte: 110 } }, { _id: 0, name: 1, price: 1 }).toArray()
);

// ---------- Q7: Available morning items, sorted by price ascending ----------
print("Q7: Available Breakfast and Beverages");
printjson(
  db.dishes.find({
    category: { $in: ["Breakfast", "Beverages"] },
    quantityAvailable: { $gt: 0 },
  }).sort({ price: 1 }).toArray()
);

// ---------- Q8: Price revision ----------
db.dishes.updateMany({ category: "Snacks" }, { $inc: { price: 10 } });
db.dishes.updateOne({ id: 3 }, { $addToSet: { tags: "chef-special" } }); // no duplicate tags
print("Q8: Snacks after price increase, and dish 3");
printjson(db.dishes.find({ category: "Snacks" }).toArray());
printjson(db.dishes.findOne({ id: 3 }));

// ---------- Q9: End-of-day stock update (single ordered bulkWrite) ----------
const result = db.dishes.bulkWrite(
  [
    // 1. Insert dish 8
    { insertOne: { document: {
      id: 8, name: "Samosa", cuisine: "Indian", category: "Snacks", price: 20, quantityAvailable: 50,
    } } },
    // 2. Reduce quantityAvailable of dish 5 by 5
    { updateOne: { filter: { id: 5 }, update: { $inc: { quantityAvailable: -5 } } } },
    // 3. Set price of dish 15 to 99, create if missing
    { updateOne: { filter: { id: 15 }, update: { $set: { price: 99 } }, upsert: true } },
    // 4. Delete all dishes with zero quantityAvailable
    { deleteMany: { filter: { quantityAvailable: 0 } } },
  ],
  { ordered: true }
);
print("Q9: bulkWrite result");
printjson(result);
printjson(db.dishes.find().toArray());
