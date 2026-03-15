const express = require('express');
const { Pool } = require('pg');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
});

app.get('/api/members', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM member ORDER BY member_id ASC');
    res.json(result.rows);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

// NEW ROUTE: Fetch a single member by their ID
app.get('/api/members/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(`
      SELECT m.*, p.plan_name, b.branch_name 
      FROM member m
      JOIN membership_plan p ON m.plan_id = p.plan_id
      JOIN gym_branch b ON m.branch_id = b.branch_id
      WHERE m.member_id = $1
    `, [id]);
    
    if (result.rows.length === 0) return res.status(404).json({ error: "Member not found" });
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

// NEW ROUTE: Add a new member to the database
app.post('/api/members', async (req, res) => {
  try {
    const { name, email, phone, age, gender } = req.body;
    
    // We insert the new member. We default plan_id to 1 (Standard) and branch_id to 1 (Main HQ)
    const newMember = await pool.query(
      `INSERT INTO member (name, email, phone, age, gender, plan_id, branch_id) 
       VALUES ($1, $2, $3, $4, $5, 1, 1) RETURNING *`,
      [name, email, phone, age, gender]
    );
    
    res.json(newMember.rows[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: "Failed to add member" });
  }
});

// NEW ROUTE: Cancel/Delete a membership
app.delete('/api/members/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    // Tell PostgreSQL to delete the row where the ID matches
    const deleteMember = await pool.query(
      "DELETE FROM member WHERE member_id = $1 RETURNING *", 
      [id]
    );

    if (deleteMember.rows.length === 0) {
      return res.status(404).json({ error: "Member not found" });
    }
    
    res.json({ message: "Membership successfully cancelled!" });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: "Server Error during deletion" });
  }
});

// NEW ROUTE: Update/Edit a member's profile
app.put('/api/members/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, phone, age, gender } = req.body;
    
    // Tell PostgreSQL to overwrite the data for this specific ID
    const updateMember = await pool.query(
      `UPDATE member 
       SET name = $1, email = $2, phone = $3, age = $4, gender = $5 
       WHERE member_id = $6 
       RETURNING *`,
      [name, email, phone, age, gender, id]
    );

    res.json(updateMember.rows[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: "Server Error during update" });
  }
});

// RECRUIT NEW TRAINER (PostgreSQL Parameterized)
app.post('/api/trainers', async (req, res) => {
    const { name, specialization, experience_years, phone, branch_id } = req.body;
    
    // Using column names from your actual CREATE TABLE trainer SQL
    const query = `
        INSERT INTO trainer (name, specialization, experience_years, phone, branch_id) 
        VALUES ($1, $2, $3, $4, $5)
        RETURNING *;
    `;

    try {
        // Ensure 'db' matches your connection variable name
        await db.query(query, [name, specialization, experience_years, phone, branch_id || 1]);
        res.status(200).json({ message: "TRAINER DEPLOYED TO THE FORGE." });
    } catch (err) {
        console.error("POSTGRES ERROR:", err.message);
        res.status(500).json({ message: "FORGE REJECTED DATA: " + err.message });
    }
});

// GET ALL TRAINERS
app.get('/api/trainers', async (req, res) => {
    try {
        const results = await db.query("SELECT * FROM trainer ORDER BY trainer_id DESC");
        res.json(results.rows || []); 
    } catch (err) {
        res.status(500).json([]); 
    }
});

app.listen(5000, () => {
  console.log("🚀 Server is running on http://localhost:5000");
});