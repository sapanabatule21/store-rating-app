const db = require("../config/db");
const bcrypt = require("bcryptjs");

// Dashboard Stats
const getDashboardStats = (req, res) => {
  const queries = {
    users: "SELECT COUNT(*) as total FROM users",
    stores: "SELECT COUNT(*) as total FROM stores",
    ratings: "SELECT COUNT(*) as total FROM ratings"
  };
  
  Promise.all([
    new Promise((resolve, reject) => db.query(queries.users, (err, result) => err ? reject(err) : resolve(result[0].total))),
    new Promise((resolve, reject) => db.query(queries.stores, (err, result) => err ? reject(err) : resolve(result[0].total))),
    new Promise((resolve, reject) => db.query(queries.ratings, (err, result) => err ? reject(err) : resolve(result[0].total)))
  ]).then(([totalUsers, totalStores, totalRatings]) => {
    res.json({ totalUsers, totalStores, totalRatings });
  }).catch(err => res.status(500).json(err));
};

// Get All Users with Sorting & Filtering
const getAllUsers = (req, res) => {
  const { sortBy = 'id', sortOrder = 'DESC', search = '', role = '' } = req.query;
  
  const allowedColumns = ['id', 'name', 'email', 'address', 'role', 'created_at'];
  const allowedOrders = ['ASC', 'DESC'];
  
  const column = allowedColumns.includes(sortBy) ? sortBy : 'id';
  const order = allowedOrders.includes(sortOrder.toUpperCase()) ? sortOrder.toUpperCase() : 'DESC';
  
  let sql = `SELECT id, name, email, address, role, DATE_FORMAT(created_at, '%Y-%m-%d %H:%i:%s') as created_at FROM users WHERE 1=1`;
  const params = [];
  
  if (search) {
    sql += ` AND (name LIKE ? OR email LIKE ? OR address LIKE ?)`;
    const searchParam = `%${search}%`;
    params.push(searchParam, searchParam, searchParam);
  }
  
  if (role && role !== 'ALL') {
    sql += ` AND role = ?`;
    params.push(role);
  }
  
  sql += ` ORDER BY ${column} ${order}`;
  
  db.query(sql, params, (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true, data: results, total: results.length, sort: { column, order } });
  });
};

// Get All Stores with Sorting & Searching
// Get All Stores with Ratings
const getAllStores = (req, res) => {
  const { sortBy = 'id', sortOrder = 'DESC', search = '' } = req.query;
  
  console.log("getAllStores called with:", { sortBy, sortOrder, search });
  
  // Simple query first to check if stores exist
  const sql = `
    SELECT 
      s.id, 
      s.name, 
      s.email, 
      s.address, 
      s.owner_id,
      IFNULL((SELECT ROUND(AVG(rating), 1) FROM ratings WHERE store_id = s.id), 0) as avg_rating,
      IFNULL((SELECT COUNT(*) FROM ratings WHERE store_id = s.id), 0) as total_ratings,
      u.name as owner_name
    FROM stores s
    LEFT JOIN users u ON s.owner_id = u.id
  `;
  
  db.query(sql, (err, results) => {
    if (err) {
      console.error("getAllStores error:", err);
      return res.status(500).json({ error: err.message });
    }
    
    console.log(`Found ${results.length} stores`);
    
    // Apply search filter
    let filteredResults = results;
    if (search) {
      const searchLower = search.toLowerCase();
      filteredResults = results.filter(store => 
        store.name?.toLowerCase().includes(searchLower) ||
        store.email?.toLowerCase().includes(searchLower) ||
        store.address?.toLowerCase().includes(searchLower)
      );
    }
    
    // Apply sorting
    const order = sortOrder.toUpperCase() === 'ASC' ? 1 : -1;
    filteredResults.sort((a, b) => {
      let aVal = a[sortBy];
      let bVal = b[sortBy];
      if (typeof aVal === 'string') {
        aVal = aVal?.toLowerCase() || '';
        bVal = bVal?.toLowerCase() || '';
      }
      if (aVal < bVal) return -1 * order;
      if (aVal > bVal) return 1 * order;
      return 0;
    });
    
    res.json({
      success: true,
      data: filteredResults,
      total: filteredResults.length,
      sort: { column: sortBy, order: sortOrder }
    });
  });
};

// Add Store
const addStore = (req, res) => {
  const { name, email, address, owner_id } = req.body;
  
  if (!name || name.trim().length < 2) {
    return res.status(400).json({ message: "Store name must be at least 2 characters" });
  }
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ message: "Valid email is required" });
  }
  if (!address || address.trim().length < 5) {
    return res.status(400).json({ message: "Valid address is required" });
  }
  
  const sql = "INSERT INTO stores (name, email, address, owner_id) VALUES (?, ?, ?, ?)";
  
  db.query(sql, [name.trim(), email.trim(), address.trim(), owner_id || null], (err, result) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.status(201).json({ success: true, message: "Store added successfully", id: result.insertId });
  });
};


const updateStore = (req, res) => {
  const { id } = req.params;
  const { name, email, address, owner_id } = req.body;
  
  console.log("=== UPDATE STORE ===");
  console.log("Store ID:", id);
  console.log("Update data:", { name, email, address, owner_id });
  
 
  if (!name || name.trim().length < 2) {
    return res.status(400).json({ message: "Store name must be at least 2 characters" });
  }
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ message: "Valid email is required" });
  }
  if (!address || address.trim().length < 5) {
    return res.status(400).json({ message: "Valid address is required" });
  }
  
  const sql = "UPDATE stores SET name = ?, email = ?, address = ?, owner_id = ? WHERE id = ?";
  const values = [name.trim(), email.trim(), address.trim(), owner_id || null, id];
  
  console.log("SQL:", sql);
  console.log("Values:", values);
  
  db.query(sql, values, (err, result) => {
    if (err) {
      console.error("Update error:", err);
      return res.status(500).json({ error: err.message });
    }
    
    console.log("Update result:", result);
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Store not found" });
    }
    
    res.json({ success: true, message: "Store updated successfully" });
  });
};


const deleteStore = (req, res) => {
  const { id } = req.params;
  
  console.log("Deleting store:", id);
  
  db.query("DELETE FROM ratings WHERE store_id = ?", [id], (err) => {
    if (err) {
      console.log("Error deleting ratings:", err);
      return res.status(500).json({ error: err.message });
    }
    
   
    db.query("DELETE FROM stores WHERE id = ?", [id], (err, result) => {
      if (err) {
        console.log("Error deleting store:", err);
        return res.status(500).json({ error: err.message });
      }
      if (result.affectedRows === 0) {
        return res.status(404).json({ message: "Store not found" });
      }
      console.log("Store deleted successfully:", id);
      res.json({ success: true, message: "Store deleted successfully" });
    });
  });
};


const getStoreById = (req, res) => {
  const { id } = req.params;
  
  const sql = `
    SELECT s.*, u.name as owner_name, u.email as owner_email,
           COALESCE(AVG(r.rating), 0) as avg_rating
    FROM stores s
    LEFT JOIN ratings r ON s.id = r.store_id
    LEFT JOIN users u ON s.owner_id = u.id
    WHERE s.id = ?
    GROUP BY s.id
  `;
  
  db.query(sql, [id], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    if (result.length === 0) {
      return res.status(404).json({ message: "Store not found" });
    }
    res.json({ success: true, data: result[0] });
  });
};


const addUser = (req, res) => {
  const { name, email, password, address, role } = req.body;
  
  if (!name || !email || !password) {
    return res.status(400).json({ message: "Name, email and password are required" });
  }
  
  bcrypt.hash(password, 10, (err, hashedPassword) => {
    if (err) return res.status(500).json({ error: err.message });
    
    const sql = "INSERT INTO users (name, email, password, address, role) VALUES (?, ?, ?, ?, ?)";
    db.query(sql, [name, email, hashedPassword, address, role || 'USER'], (err, result) => {
      if (err) {
        if (err.code === 'ER_DUP_ENTRY') {
          return res.status(409).json({ message: "User with this email already exists" });
        }
        return res.status(500).json({ error: err.message });
      }
      res.status(201).json({ success: true, message: "User added successfully", id: result.insertId });
    });
  });
};


// Get User by ID (with store rating if owner)
const getUserById = (req, res) => {
  const { id } = req.params;
  
  const sql = `
    SELECT u.id, u.name, u.email, u.address, u.role, u.created_at,
           s.id as store_id, s.name as store_name, 
           COALESCE(AVG(r.rating), 0) as store_rating
    FROM users u
    LEFT JOIN stores s ON s.owner_id = u.id
    LEFT JOIN ratings r ON s.id = r.store_id
    WHERE u.id = ?
    GROUP BY u.id, s.id
  `;
  
  db.query(sql, [id], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    if (result.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }
    res.json({ success: true, data: result[0] });
  });
};

module.exports = {
  getDashboardStats,
  getAllUsers,
  getAllStores,
  addUser,
  getUserById,
  addStore,
  updateStore,
  deleteStore,
  getStoreById
};