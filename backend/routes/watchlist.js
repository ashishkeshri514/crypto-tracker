const express = require('express');
const router = express.Router();
const { getDatabase } = require('../config/database');

// GET /api/watchlist - Get all coins in watchlist
router.get('/', (req, res) => {
  const db = getDatabase();
  
  db.all('SELECT * FROM watchlist ORDER BY added_at DESC', (err, rows) => {
    if (err) {
      console.error('Error fetching watchlist:', err);
      return res.status(500).json({
        success: false,
        error: {
          message: 'Failed to fetch watchlist',
          code: 'WATCHLIST_FETCH_ERROR'
        }
      });
    }
    
    res.json({
      success: true,
      data: rows,
      count: rows.length
    });
  });
});

// POST /api/watchlist - Add a coin to watchlist
router.post('/', (req, res) => {
  const { coin_id, coin_name, coin_symbol } = req.body;
  
  if (!coin_id || !coin_name || !coin_symbol) {
    return res.status(400).json({
      success: false,
      error: {
        message: 'Missing required fields: coin_id, coin_name, coin_symbol',
        code: 'MISSING_REQUIRED_FIELDS'
      }
    });
  }
  
  const db = getDatabase();
  
  db.run(
    'INSERT INTO watchlist (coin_id, coin_name, coin_symbol) VALUES (?, ?, ?)',
    [coin_id, coin_name, coin_symbol],
    function(err) {
      if (err) {
        if (err.code === 'SQLITE_CONSTRAINT_UNIQUE') {
          return res.status(409).json({
            success: false,
            error: {
              message: 'Coin is already in watchlist',
              code: 'COIN_ALREADY_EXISTS'
            }
          });
        }
        
        console.error('Error adding to watchlist:', err);
        return res.status(500).json({
          success: false,
          error: {
            message: 'Failed to add coin to watchlist',
            code: 'WATCHLIST_ADD_ERROR'
          }
        });
      }
      
      res.status(201).json({
        success: true,
        data: {
          id: this.lastID,
          coin_id,
          coin_name,
          coin_symbol,
          added_at: new Date().toISOString()
        },
        message: 'Coin added to watchlist successfully'
      });
    }
  );
});

// DELETE /api/watchlist/:coinId - Remove a coin from watchlist
router.delete('/:coinId', (req, res) => {
  const { coinId } = req.params;
  const db = getDatabase();
  
  db.run('DELETE FROM watchlist WHERE coin_id = ?', [coinId], function(err) {
    if (err) {
      console.error('Error removing from watchlist:', err);
      return res.status(500).json({
        success: false,
        error: {
          message: 'Failed to remove coin from watchlist',
          code: 'WATCHLIST_REMOVE_ERROR'
        }
      });
    }
    
    if (this.changes === 0) {
      return res.status(404).json({
        success: false,
        error: {
          message: 'Coin not found in watchlist',
          code: 'COIN_NOT_IN_WATCHLIST'
        }
      });
    }
    
    res.json({
      success: true,
      message: 'Coin removed from watchlist successfully',
      data: {
        coin_id: coinId,
        removed_at: new Date().toISOString()
      }
    });
  });
});

// GET /api/watchlist/check/:coinId - Check if a coin is in watchlist
router.get('/check/:coinId', (req, res) => {
  const { coinId } = req.params;
  const db = getDatabase();
  
  db.get('SELECT * FROM watchlist WHERE coin_id = ?', [coinId], (err, row) => {
    if (err) {
      console.error('Error checking watchlist:', err);
      return res.status(500).json({
        success: false,
        error: {
          message: 'Failed to check watchlist',
          code: 'WATCHLIST_CHECK_ERROR'
        }
      });
    }
    
    res.json({
      success: true,
      data: {
        coin_id: coinId,
        is_in_watchlist: !!row,
        watchlist_entry: row || null
      }
    });
  });
});

module.exports = router;
