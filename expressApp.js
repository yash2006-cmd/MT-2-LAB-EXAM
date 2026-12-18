import express from "express";

const app = express();
const PORT = 5000;

// In-memory data store (Part A uses no database)
let dishes = [
  { id: 1, name: "Veg Burger", cuisine: "Western", category: "Snacks", price: 90, quantityAvailable: 20 },
  { id: 2, name: "Masala Dosa", cuisine: "South Indian", category: "Breakfast", price: 80, quantityAvailable: 15 },
  { id: 3, name: "Cold Coffee", cuisine: "Cafe", category: "Beverages", price: 70, quantityAvailable: 25 },
];

const REQUIRED_FIELDS = ["id", "name", "cuisine", "category", "price", "quantityAvailable"];

// ---------- Middleware ----------
// Logging middleware: prints method and URL for every request
app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
});

app.use(express.json());

// ---------- Q1: HTML responses ----------
app.get("/", (req, res) => {
  res.status(200).send("<h1>Welcome to the Campus Canteen</h1><p>Fresh food, served daily!</p>");
});

app.get("/timings", (req, res) => {
  res.status(200).send(
    "<h1>Campus Canteen</h1><p>Serving hours: 8:00 AM - 6:00 PM (Monday to Saturday)</p>"
  );
});

// ---------- Q2: JSON responses ----------
app.get("/dishes", (req, res) => {
  const { category } = req.query;
  if (category) {
    const filtered = dishes.filter(
      (dish) => dish.category.toLowerCase() === String(category).toLowerCase()
    );
    return res.status(200).json(filtered); // empty array if nothing matches
  }
  res.status(200).json(dishes);
});

app.get("/dishes/:id", (req, res) => {
  const dish = dishes.find((d) => d.id === Number(req.params.id));
  if (!dish) {
    return res.status(404).json({ message: "Dish not found" });
  }
  res.status(200).json(dish);
});

// ---------- Q3: Add, update, delete ----------
app.post("/dishes", (req, res) => {
  const body = req.body || {};

  const missing = REQUIRED_FIELDS.filter(
    (field) => body[field] === undefined || body[field] === null || body[field] === ""
  );
  if (missing.length > 0) {
    return res.status(400).json({ message: `Missing field(s): ${missing.join(", ")}` });
  }
  if (typeof body.price !== "number" || !(body.price > 0)) {
    return res.status(400).json({ message: "Price must be a positive number" });
  }
  if (dishes.some((d) => d.id === body.id)) {
    return res.status(409).json({ message: "Dish with this id already exists" });
  }

  const newDish = {
    id: body.id,
    name: body.name,
    cuisine: body.cuisine,
    category: body.category,
    price: body.price,
    quantityAvailable: body.quantityAvailable,
  };
  dishes.push(newDish);
  res.status(201).json({ message: "Dish added successfully", dish: newDish });
});

app.put("/dishes/:id", (req, res) => {
  const dish = dishes.find((d) => d.id === Number(req.params.id));
  if (!dish) {
    return res.status(404).json({ message: "Dish not found" });
  }

  const body = req.body || {};
  if (body.price !== undefined && (typeof body.price !== "number" || !(body.price > 0))) {
    return res.status(400).json({ message: "Price must be a positive number" });
  }

  // Update allowed fields only; id is never changed
  const updatableFields = ["name", "cuisine", "category", "price", "quantityAvailable"];
  updatableFields.forEach((field) => {
    if (body[field] !== undefined) dish[field] = body[field];
  });

  res.status(200).json({ message: "Dish updated successfully", dish });
});

app.delete("/dishes/:id", (req, res) => {
  const index = dishes.findIndex((d) => d.id === Number(req.params.id));
  if (index === -1) {
    return res.status(404).json({ message: "Dish not found" });
  }
  const [deletedDish] = dishes.splice(index, 1);
  res.status(200).json({ message: "Dish deleted successfully", dish: deletedDish });
});

// ---------- Q4: Error handling ----------
// Unknown routes
app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

// Error-handling middleware
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({ message: "Invalid JSON in request body" });
  }
  console.error(err);
  res.status(500).json({ message: "Internal server error" });
});

app.listen(PORT, () => {
  console.log(`Express Server running at http://localhost:${PORT}`);
});
