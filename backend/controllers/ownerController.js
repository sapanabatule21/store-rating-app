const db = require("../config/db");

const getOwnerDashboard = (req, res) => {
  const ownerId = req.user.id;

  const storeQuery = `
    SELECT * FROM stores WHERE owner_id = ?
  `;

  db.query(storeQuery, [ownerId], (err, storeResult) => {
    if (err) return res.status(500).json(err);

    if (storeResult.length === 0) {
      return res.json({ message: "No store found" });
    }

    const storeId = storeResult[0].id;

    const ratingQuery = `
      SELECT u.name, r.rating
      FROM ratings r
      JOIN users u ON u.id = r.user_id
      WHERE r.store_id = ?
    `;

    db.query(ratingQuery, [storeId], (err, ratingResult) => {
      if (err) return res.status(500).json(err);

      const avgQuery = `
        SELECT AVG(rating) AS average
        FROM ratings
        WHERE store_id = ?
      `;

      db.query(avgQuery, [storeId], (err, avgResult) => {
        if (err) return res.status(500).json(err);

        res.json({
          store: storeResult[0],
          ratings: ratingResult,
          averageRating: avgResult[0].average || 0,
        });
      });
    });
  });
};

module.exports = { getOwnerDashboard };