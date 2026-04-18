const express = require('express');
const router = express.Router();
const CryptoService = require('../services/cryptoService');

// GET /api/crypto/coins - Get list of cryptocurrencies
router.get('/coins', async (req, res) => {
  try {
    const { limit = 100, page = 1 } = req.query;
    const coins = await CryptoService.getCoins(parseInt(limit), parseInt(page));
    
    res.json({
      success: true,
      data: coins,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: coins.length
      }
    });
  } catch (error) {
    console.error('Error in /coins route:', error);
    res.status(500).json({
      success: false,
      error: {
        message: error.message,
        code: 'CRYPTO_FETCH_ERROR'
      }
    });
  }
});

// GET /api/crypto/coins/:id - Get detailed information about a specific coin
router.get('/coins/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const coinDetails = await CryptoService.getCoinDetails(id);
    
    res.json({
      success: true,
      data: coinDetails
    });
  } catch (error) {
    console.error(`Error in /coins/${req.params.id} route:`, error);
    res.status(404).json({
      success: false,
      error: {
        message: error.message,
        code: 'COIN_NOT_FOUND'
      }
    });
  }
});

// GET /api/crypto/coins/:id/history - Get historical price data for a coin
router.get('/coins/:id/history', async (req, res) => {
  try {
    const { id } = req.params;
    const { days = 7 } = req.query;
    
    const history = await CryptoService.getCoinHistory(id, parseInt(days));
    
    res.json({
      success: true,
      data: history,
      meta: {
        coin_id: id,
        days: parseInt(days)
      }
    });
  } catch (error) {
    console.error(`Error in /coins/${req.params.id}/history route:`, error);
    res.status(500).json({
      success: false,
      error: {
        message: error.message,
        code: 'HISTORY_FETCH_ERROR'
      }
    });
  }
});

// GET /api/crypto/search - Search for cryptocurrencies
router.get('/search', async (req, res) => {
  try {
    const { q } = req.query;
    
    if (!q || q.trim().length < 2) {
      return res.status(400).json({
        success: false,
        error: {
          message: 'Search query must be at least 2 characters long',
          code: 'INVALID_SEARCH_QUERY'
        }
      });
    }
    
    const results = await CryptoService.searchCoins(q.trim());
    
    res.json({
      success: true,
      data: results,
      meta: {
        query: q.trim(),
        count: results.length
      }
    });
  } catch (error) {
    console.error('Error in /search route:', error);
    res.status(500).json({
      success: false,
      error: {
        message: error.message,
        code: 'SEARCH_ERROR'
      }
    });
  }
});

module.exports = router;
