const express = require('express');
const router = express.Router();
const pool = require('../db');
const auth = require('../middleware/auth');

// @route   POST api/requests
// @desc    Request a food listing
// @access  Private
router.post('/', auth, async (req, res) => {
  const { listing_id } = req.body;

  try {
    // Check if listing exists and is available
    const listing = await pool.query('SELECT * FROM food_listings WHERE id = $1', [listing_id]);
    
    if (listing.rows.length === 0) {
      return res.status(404).json({ msg: 'Listing not found' });
    }
    if (listing.rows[0].status !== 'available') {
      return res.status(400).json({ msg: 'Listing is no longer available' });
    }
    if (listing.rows[0].user_id === req.user.id) {
        return res.status(400).json({ msg: 'Cannot request your own listing' });
    }

    // Check if request already exists
    const existingReq = await pool.query('SELECT * FROM requests WHERE listing_id = $1 AND requester_id = $2', [listing_id, req.user.id]);
    if (existingReq.rows.length > 0) {
        return res.status(400).json({ msg: 'You have already requested this item' });
    }

    // Create request
    const newRequest = await pool.query(
      'INSERT INTO requests (listing_id, requester_id) VALUES ($1, $2) RETURNING *',
      [listing_id, req.user.id]
    );

    // Create notification for listing owner
    await pool.query(
      'INSERT INTO notifications (user_id, message) VALUES ($1, $2)',
      [listing.rows[0].user_id, 'Someone has requested your food listing.']
    );

    res.json(newRequest.rows[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   GET api/requests/me
// @desc    Get user's sent requests
// @access  Private
router.get('/me', auth, async (req, res) => {
  try {
    const requests = await pool.query(
      `SELECT r.*, f.title as listing_title, u.name as owner_name 
       FROM requests r
       JOIN food_listings f ON r.listing_id = f.id
       JOIN users u ON f.user_id = u.id
       WHERE r.requester_id = $1 
       ORDER BY r.created_at DESC`,
      [req.user.id]
    );
    res.json(requests.rows);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   GET api/requests/received
// @desc    Get requests received for user's listings
// @access  Private
router.get('/received', auth, async (req, res) => {
    try {
      const requests = await pool.query(
        `SELECT r.*, f.title as listing_title, u.name as requester_name 
         FROM requests r
         JOIN food_listings f ON r.listing_id = f.id
         JOIN users u ON r.requester_id = u.id
         WHERE f.user_id = $1 
         ORDER BY r.created_at DESC`,
        [req.user.id]
      );
      res.json(requests.rows);
    } catch (err) {
      console.error(err.message);
      res.status(500).send('Server error');
    }
  });

// @route   PUT api/requests/:id/status
// @desc    Update request status (accept/reject)
// @access  Private
router.put('/:id/status', auth, async (req, res) => {
    const { status } = req.body; // 'accepted' or 'rejected'

    try {
        const request = await pool.query(
            `SELECT r.*, f.user_id as owner_id 
             FROM requests r 
             JOIN food_listings f ON r.listing_id = f.id 
             WHERE r.id = $1`, [req.params.id]
        );

        if (request.rows.length === 0) {
            return res.status(404).json({ msg: 'Request not found' });
        }

        if (request.rows[0].owner_id !== req.user.id) {
            return res.status(401).json({ msg: 'Not authorized' });
        }

        const updatedRequest = await pool.query(
            'UPDATE requests SET status = $1 WHERE id = $2 RETURNING *',
            [status, req.params.id]
        );

        if (status === 'accepted') {
            // Mark listing as claimed
            await pool.query('UPDATE food_listings SET status = $1 WHERE id = $2', ['claimed', request.rows[0].listing_id]);
            
            // Reject other pending requests for this listing
            await pool.query('UPDATE requests SET status = $1 WHERE listing_id = $2 AND id != $3', ['rejected', request.rows[0].listing_id, req.params.id]);

            // Notify requester
            await pool.query('INSERT INTO notifications (user_id, message) VALUES ($1, $2)', [request.rows[0].requester_id, 'Your food request was accepted!']);
        } else if (status === 'rejected') {
             // Notify requester
             await pool.query('INSERT INTO notifications (user_id, message) VALUES ($1, $2)', [request.rows[0].requester_id, 'Your food request was rejected.']);
        }

        res.json(updatedRequest.rows[0]);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

module.exports = router;
