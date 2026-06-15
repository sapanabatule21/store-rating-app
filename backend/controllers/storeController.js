const db = require("../config/db");

// Add Store
const addStore = (req, res) => {
  const { name, email, address, owner_id } = req.body;

  const sql =
    "INSERT INTO stores (name, email, address, owner_id) VALUES (?,?,?,?)";

  db.query(sql, [name, email, address, owner_id], (err, result) => {
    if (err) return res.status(500).json(err);

    res.json({
      message: "Store Added Successfully",
    });
  });
};


const getStores = (req, res) => {
  const sql = "SELECT * FROM stores";

  db.query(sql, (err, result) => {
    if (err) return res.status(500).json(err);

    res.json(result);
  });
};



const getStoresWithRating = (req, res) => {
  
  console.log("req.user:", req.user);
  
  if (!req.user || !req.user.id) {
    return res.status(401).json({ message: "User not authenticated" });
  }
  
  const userId = req.user.id;
  console.log("User ID:", userId);
  
  const sql = `
    SELECT 
      s.id, 
      s.name, 
      s.address, 
      s.email as store_email,
      COALESCE(AVG(r.rating), 0) as average_rating,
      (
        SELECT rating 
        FROM ratings 
        WHERE store_id = s.id AND user_id = ?
      ) as user_rating
    FROM stores s
    LEFT JOIN ratings r ON s.id = r.store_id
    GROUP BY s.id, s.name, s.address, s.email
    ORDER BY s.id
  `;
  
  db.query(sql, [userId], (err, results) => {
    if (err) {
      console.error("Database error:", err);
      return res.status(500).json({ error: err.message });
    }
    res.json(results);
  });
};

module.exports = {
  addStore,
  getStores,
  getStoresWithRating
};