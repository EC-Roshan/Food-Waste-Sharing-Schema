const express = require('express');
const router = express.Router();
const pool = require('../db');
const auth = require('../middleware/auth');

// @route   GET api/listings
// @desc    Get all available food listings
// @access  Public
router.get('/', async (req, res) => {
  try {
    const listings = await pool.query(
      `SELECT f.*, u.name as user_name, c.name as category_name 
       FROM food_listings f 
       JOIN users u ON f.user_id = u.id 
       LEFT JOIN categories c ON f.category_id = c.id
       WHERE f.status = 'available' 
       ORDER BY f.created_at DESC`
    );
    res.json(listings.rows);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   GET api/listings/:id
// @desc    Get single listing
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const listing = await pool.query(
      `SELECT f.*, u.name as user_name, c.name as category_name 
       FROM food_listings f 
       JOIN users u ON f.user_id = u.id 
       LEFT JOIN categories c ON f.category_id = c.id
       WHERE f.id = $1`,
      [req.params.id]
    );

    if (listing.rows.length === 0) {
      return res.status(404).json({ msg: 'Listing not found' });
    }

    res.json(listing.rows[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   POST api/listings
// @desc    Create a food listing
// @access  Private
router.post('/', auth, async (req, res) => {
  const { title, description, quantity, expiry_date, category_id } = req.body;

  try {
    const newListing = await pool.query(
      'INSERT INTO food_listings (user_id, title, description, quantity, expiry_date, category_id) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
      [req.user.id, title, description, quantity, expiry_date, category_id]
    );

    res.json(newListing.rows[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   DELETE api/listings/:id
// @desc    Delete a listing
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    // Check if listing belongs to user
    const listing = await pool.query('SELECT * FROM food_listings WHERE id = $1', [req.params.id]);

    if (listing.rows.length === 0) {
      return res.status(404).json({ msg: 'Listing not found' });
    }

    if (listing.rows[0].user_id !== req.user.id) {
      return res.status(401).json({ msg: 'User not authorized' });
    }

    await pool.query('DELETE FROM food_listings WHERE id = $1', [req.params.id]);
    res.json({ msg: 'Listing removed' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   GET api/listings/user/me
// @desc    Get current user's listings
// @access  Private
router.get('/user/me', auth, async (req, res) => {
    try {
      const listings = await pool.query(
        `SELECT f.*, c.name as category_name 
         FROM food_listings f 
         LEFT JOIN categories c ON f.category_id = c.id
         WHERE f.user_id = $1 
         ORDER BY f.created_at DESC`, [req.user.id]
      );
      res.json(listings.rows);
    } catch (err) {
      console.error(err.message);
      res.status(500).send('Server error');
    }
  });

module.exports = router;
