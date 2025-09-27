const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const db = require('./db');

const app = express();
app.use(cors());
app.use(bodyParser.json());

// Test
app.get('/', (req, res) => res.send('Servidor backend funcionando '));

// ---------- AUTH ----------
app.post('/api/register', (req, res) => {
  const { name, email, password, address } = req.body;
  const sql = 'INSERT INTO users (name, email, password, address) VALUES (?, ?, ?, ?)';
  db.query(sql, [name, email, password, address], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'Usuario registrado correctamente ', id: result.insertId });
  });
});

app.post('/api/login', (req, res) => {
  const { email, password } = req.body;
  const sql = 'SELECT id, name, email, address FROM users WHERE email = ? AND password = ?';
  db.query(sql, [email, password], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    if (results.length > 0) {
      return res.json({ message: 'Login exitoso ', user: results[0] });
    } else {
      return res.status(401).json({ message: 'Credenciales inválidas ' });
    }
  });
});

// ---------- PRODUCTS ----------
app.get('/api/products', (req, res) => {
  db.query('SELECT * FROM products ORDER BY created_at DESC', (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

app.get('/api/products/:id', (req, res) => {
  db.query('SELECT * FROM products WHERE id = ?', [req.params.id], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(result[0] || null);
  });
});

// ---------- CART ----------
app.get('/api/cart/:userId', (req, res) => {
  const sql = `
    SELECT c.id, c.quantity, p.id as product_id, p.name, p.price, p.image_url
    FROM cart c
    JOIN products p ON p.id = c.product_id
    WHERE c.user_id = ?
  `;
  db.query(sql, [req.params.userId], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

app.post('/api/cart', (req, res) => {
  const { user_id, product_id, quantity } = req.body;
  const sql = `
    INSERT INTO cart (user_id, product_id, quantity)
    VALUES (?, ?, ?)
    ON DUPLICATE KEY UPDATE quantity = quantity + VALUES(quantity)
  `;
  db.query(sql, [user_id, product_id, quantity], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'Producto agregado al carrito ', id: result.insertId });
  });
});

app.delete('/api/cart/:id', (req, res) => {
  db.query('DELETE FROM cart WHERE id = ?', [req.params.id], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'Elemento del carrito eliminado' });
  });
});

app.put('/api/cart/:cartId', (req, res) => {
  const cartId = req.params.cartId;
  const { quantity } = req.body;
  const sql = 'UPDATE cart SET quantity = ? WHERE id = ?';
  db.query(sql, [quantity, cartId], (err) => {
    if (err) return res.status(500).send(err);
    res.json({ message: 'Cantidad actualizada' });
  });
});


// Start
const PORT = 3000;
app.listen(PORT, () => console.log(` Servidor corriendo en http://localhost:${PORT}`));
