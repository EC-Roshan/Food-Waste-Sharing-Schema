const express = require('express');
const router = express.Router();
const pool = require('../db');
const auth = require('../middleware/auth');

// @route   GET api/notifications
// @desc    Get user notifications
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const notifications = await pool.query(
      'SELECT * FROM notifications WHERE user_id = $1 ORDER BY created_at DESC',
      [req.user.id]
    );
    res.json(notifications.rows);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   PUT api/notifications/:id/read
// @desc    Mark notification as read
// @access  Private
router.put('/:id/read', auth, async (req, res) => {
  try {
    const notification = await pool.query('SELECT * FROM notifications WHERE id = $1', [req.params.id]);
    
    if (notification.rows.length === 0) {
        return res.status(404).json({ msg: 'Notification not found' });
    }

    if (notification.rows[0].user_id !== req.user.id) {
        return res.status(401).json({ msg: 'Not authorized' });
    }

    const updated = await pool.query(
        'UPDATE notifications SET is_read = true WHERE id = $1 RETURNING *',
        [req.params.id]
    );
    
    res.json(updated.rows[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

module.exports = router;
