const Database = require("better-sqlite3");
const fs = require("fs");
const path = require("path");

const dbPath = path.join(__dirname, "app.db");
const db = new Database(dbPath);
db.pragma("foreign_key = ON");

// garante o schema
const schema = fs.readFileSync(path.join(__dirname, "schema.sql"), "utf-8");
db.exec(schema);

//statements preparados
const stmts = {
  insertUser: db.prepare(`INSERT INTO users (name, email) VALUES (? ,?)`),
  getUserByEmail: db.prepare(`SELECT * FROM users WHERE email = ?`),
  insertOrder: db.prepare(
    `INSERT INTO orders (user_id, product, quantity, order_date) VALUES (?, ?, ?, COALESCE(?, datetime('now')))`
  ),
  listUserRaw: db.prepare(
    `SELECT u.id AS user_id, u.name, u.email, u.created_at, 
        o.id AS order_id, o.product, o.quantity, o.order_date 
        FROM users u 
        LEFT JOIN orders o ON o.user_id = u.id 
        ORDER BY u.id ASC, o.id`
  ),
  listOrdersByEmail: db.prepare(`
    SELECT o.* FROM orders o
    JOIN users u ON u.id = o.user_id
    WHERE u.email =?
    ORDER BY o.id ASC`),
};

function createUser(name, email) {
  try {
    const info = stmts.insertUser.run(name, email);
    return info.lastInsertRowid;
  } catch (err) {
    if (String(err).includes("UNIQUE")) throw new Error("email já cadastrado");
    throw err;
  }
}

function findUserByEmail(email) {
  return stmts.getUserByEmail.get(email) || null;
}

function createOrderByEmail(email, product, quantity, orderDate = null) {
  const user = findUserByEmail(email);
  if (!user) throw new Error("Usuario não encontrado para o email: " + email);
  const info = stmts.insertOrder.run(user.id, product, quantity, orderDate);
  return info.lastInsertRowid;
}

function listUsersWithOrders() {
  const rows = stmts.listUserRaw.all();
  const map = new Map();
  for (const r of rows) {
    if (!map.has(r.user_id)) {
      map.set(r.user_id, {
        id: r.user_id,
        name: r.name,
        email: r.email,
        created_at: r.created_at,
        orders: [],
      });
    }
    if (r.order_id) {
      map.get(r.user_id).orders.push({
        id: r.order_id,
        product: r.product,
        quantity: r.quantity,
        order_date: r.order_date,
      });
    }
  }
  return Array.from(map.values());
}

function getOrdersByEmail(email) {
  return stmts.listOrdersByEmail.all(email);
}

module.exports = {
  db,
  createUser,
  findUserByEmail,
  createOrderByEmail,
  listUsersWithOrders,
  getOrdersByEmail,
};
