const db = require("../config/db");


const addRating = (req, res) => {
  const { store_id, rating } = req.body;
  const user_id = req.user.id;  

  console.log("Add Rating - User ID:", user_id, "Store ID:", store_id, "Rating:", rating);

  if (!store_id || !rating || rating < 1 || rating > 5) {
    return res.status(400).json({ message: "Invalid rating data" });
  }

  const checkSql = "SELECT * FROM ratings WHERE user_id=? AND store_id=?";

  db.query(checkSql, [user_id, store_id], (err, result) => {
    if (err) {
      console.error("Check error:", err);
      return res.status(500).json({ error: err.message });
    }

    if (result.length > 0) {
      
      const updateSql = "UPDATE ratings SET rating=? WHERE user_id=? AND store_id=?";

      db.query(updateSql, [rating, user_id, store_id], (err2) => {
        if (err2) {
          console.error("Update error:", err2);
          return res.status(500).json({ error: err2.message });
        }
        console.log("Rating Updated - User:", user_id, "Store:", store_id);
        return res.json({ message: "Rating Updated" });
      });
    } else {
      
      const insertSql = "INSERT INTO ratings (user_id, store_id, rating) VALUES (?,?,?)";

      db.query(insertSql, [user_id, store_id, rating], (err3) => {
        if (err3) {
          console.error("Insert error:", err3);
          return res.status(500).json({ error: err3.message });
        }
        console.log("Rating Added - User:", user_id, "Store:", store_id);
        return res.json({ message: "Rating Added" });
      });
    }
  });
};

module.exports = { addRating };