const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASS || 'root',
  database: process.env.DB_NAME || 'b2b_client_hub',
  port: process.env.DB_PORT || 8889,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

const generateId = () => require('crypto').randomUUID();

app.get('/api/:table', async (req, res) => {
  try {
    const { table } = req.params;
    const { order, select } = req.query;

    // Gestione speciale per i join (es. prodotti con categorie_prodotto)
    if (table === 'prodotti' && select && select.includes('categorie_prodotto')) {
      let query = `
        SELECT p.*, c.nome as categoria_nome 
        FROM prodotti p 
        LEFT JOIN categorie_prodotto c ON p.categoria_id = c.id
      `;
      if (order) query += ` ORDER BY p.${order}`;
      
      const [rows] = await pool.query(query);
      // Trasforma il risultato per simulare la struttura di Supabase { ..., categorie_prodotto: { nome: '...' } }
      const transformed = rows.map(r => ({
        ...r,
        categorie_prodotto: { nome: r.categoria_nome }
      }));
      return res.json(transformed);
    }

    // Gestione speciale per contatti con aziende
    if (table === 'contatti' && select && select.includes('aziende')) {
      let query = `
        SELECT c.*, a.nome as azienda_nome 
        FROM contatti c 
        LEFT JOIN aziende a ON c.azienda_id = a.id
      `;
      if (order) query += ` ORDER BY c.${order}`;
      
      const [rows] = await pool.query(query);
      const transformed = rows.map(r => ({
        ...r,
        aziende: { nome: r.azienda_nome }
      }));
      return res.json(transformed);
    }

    let query = `SELECT ${select || '*'} FROM ${table}`;
    if (order) query += ` ORDER BY ${order}`;
    
    const [rows] = await pool.query(query);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/:table', async (req, res) => {
  try {
    const { table } = req.params;
    const data = req.body;
    if (!data.id) data.id = generateId();
    
    await pool.query(`INSERT INTO ${table} SET ?`, data);
    res.status(201).json({ id: data.id });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/:table', async (req, res) => {
  try {
    const { table } = req.params;
    const { id } = req.query;
    await pool.query(`DELETE FROM ${table} WHERE id = ?`, [id]);
    res.status(204).send();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/custom/dashboard-stats', async (req, res) => {
  try {
    const [aziende] = await pool.query('SELECT COUNT(*) as count FROM aziende');
    const [contatti] = await pool.query('SELECT COUNT(*) as count FROM contatti');
    const [prodotti] = await pool.query('SELECT COUNT(*) as count FROM prodotti');
    const [categorie] = await pool.query('SELECT COUNT(*) as count FROM categorie_prodotto');
    
    res.json({
      aziende: aziende[0].count,
      contatti: contatti[0].count,
      prodotti: prodotti[0].count,
      categorie: categorie[0].count
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Backend proxy running on port ${PORT}`));
