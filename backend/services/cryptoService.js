const axios = require('axios');
const NodeCache = require('node-cache');

// Cache for 5 minutes (300 seconds)
const cache = new NodeCache({ stdTTL: 300 });

const COINGECKO_BASE_URL = 'https://api.coingecko.com/api/v3';

class CryptoService {
  static async getCoins(limit = 100, page = 1) {
    const cacheKey = `coins_${limit}_${page}`;
    const cachedData = cache.get(cacheKey);
    
    if (cachedData) {
      console.log('📦 Returning cached coins data');
      return cachedData;
    }

    try {
      const response = await axios.get(`${COINGECKO_BASE_URL}/coins/markets`, {
        params: {
          vs_currency: 'usd',
          order: 'market_cap_desc',
          per_page: limit,
          page: page,
          sparkline: false,
          price_change_percentage: '24h'
        },
        timeout: 10000
      });

      const formattedData = response.data.map(coin => ({
        id: coin.id,
        name: coin.name,
        symbol: coin.symbol.toUpperCase(),
        image: coin.image,
        current_price: coin.current_price,
        market_cap: coin.market_cap,
        market_cap_rank: coin.market_cap_rank,
        price_change_24h: coin.price_change_24h,
        price_change_percentage_24h: coin.price_change_percentage_24h,
        total_volume: coin.total_volume,
        high_24h: coin.high_24h,
        low_24h: coin.low_24h,
        circulating_supply: coin.circulating_supply,
        total_supply: coin.total_supply,
        last_updated: coin.last_updated
      }));

      cache.set(cacheKey, formattedData);
      console.log('🔄 Fetched fresh coins data from CoinGecko');
      return formattedData;
    } catch (error) {
      console.error('Error fetching coins:', error.message);
      throw new Error('Failed to fetch cryptocurrency data');
    }
  }

  static async getCoinDetails(coinId) {
    const cacheKey = `coin_${coinId}`;
    const cachedData = cache.get(cacheKey);
    
    if (cachedData) {
      console.log(`📦 Returning cached data for ${coinId}`);
      return cachedData;
    }

    try {
      const response = await axios.get(`${COINGECKO_BASE_URL}/coins/${coinId}`, {
        params: {
          localization: false,
          tickers: false,
          market_data: true,
          community_data: false,
          developer_data: false,
          sparkline: false
        },
        timeout: 10000
      });

      const coin = response.data;
      const formattedData = {
        id: coin.id,
        name: coin.name,
        symbol: coin.symbol.toUpperCase(),
        image: coin.image?.large || coin.image?.small,
        description: coin.description?.en || '',
        current_price: coin.market_data?.current_price?.usd,
        market_cap: coin.market_data?.market_cap?.usd,
        market_cap_rank: coin.market_cap_rank,
        total_volume: coin.market_data?.total_volume?.usd,
        high_24h: coin.market_data?.high_24h?.usd,
        low_24h: coin.market_data?.low_24h?.usd,
        price_change_24h: coin.market_data?.price_change_24h,
        price_change_percentage_24h: coin.market_data?.price_change_percentage_24h,
        price_change_percentage_7d: coin.market_data?.price_change_percentage_7d,
        price_change_percentage_30d: coin.market_data?.price_change_percentage_30d,
        circulating_supply: coin.market_data?.circulating_supply,
        total_supply: coin.market_data?.total_supply,
        max_supply: coin.market_data?.max_supply,
        ath: coin.market_data?.ath?.usd,
        ath_date: coin.market_data?.ath_date?.usd,
        atl: coin.market_data?.atl?.usd,
        atl_date: coin.market_data?.atl_date?.usd,
        last_updated: coin.last_updated
      };

      cache.set(cacheKey, formattedData);
      console.log(`🔄 Fetched fresh data for ${coinId} from CoinGecko`);
      return formattedData;
    } catch (error) {
      console.error(`Error fetching coin details for ${coinId}:`, error.message);
      throw new Error(`Failed to fetch details for ${coinId}`);
    }
  }

  static async getCoinHistory(coinId, days = 7) {
    const cacheKey = `history_${coinId}_${days}`;
    const cachedData = cache.get(cacheKey);
    
    if (cachedData) {
      console.log(`📦 Returning cached history for ${coinId}`);
      return cachedData;
    }

    try {
      const response = await axios.get(`${COINGECKO_BASE_URL}/coins/${coinId}/market_chart`, {
        params: {
          vs_currency: 'usd',
          days: days,
          interval: days > 90 ? 'daily' : 'hourly'
        },
        timeout: 15000
      });

      const formattedData = {
        prices: response.data.prices.map(([timestamp, price]) => ({
          timestamp,
          price,
          date: new Date(timestamp).toISOString()
        })),
        market_caps: response.data.market_caps.map(([timestamp, market_cap]) => ({
          timestamp,
          market_cap,
          date: new Date(timestamp).toISOString()
        })),
        total_volumes: response.data.total_volumes.map(([timestamp, volume]) => ({
          timestamp,
          volume,
          date: new Date(timestamp).toISOString()
        }))
      };

      // Cache for shorter time for historical data
      cache.set(cacheKey, formattedData, 600); // 10 minutes
      console.log(`🔄 Fetched fresh history for ${coinId} from CoinGecko`);
      return formattedData;
    } catch (error) {
      console.error(`Error fetching coin history for ${coinId}:`, error.message);
      throw new Error(`Failed to fetch history for ${coinId}`);
    }
  }

  static async searchCoins(query) {
    const cacheKey = `search_${query.toLowerCase()}`;
    const cachedData = cache.get(cacheKey);
    
    if (cachedData) {
      console.log(`📦 Returning cached search results for "${query}"`);
      return cachedData;
    }

    try {
      const response = await axios.get(`${COINGECKO_BASE_URL}/search`, {
        params: { query },
        timeout: 10000
      });

      const formattedData = response.data.coins.slice(0, 10).map(coin => ({
        id: coin.id,
        name: coin.name,
        symbol: coin.symbol.toUpperCase(),
        thumb: coin.thumb,
        market_cap_rank: coin.market_cap_rank
      }));

      cache.set(cacheKey, formattedData, 1800); // 30 minutes for search results
      console.log(`🔄 Fetched search results for "${query}" from CoinGecko`);
      return formattedData;
    } catch (error) {
      console.error(`Error searching coins for "${query}":`, error.message);
      throw new Error(`Failed to search for "${query}"`);
    }
  }
}

module.exports = CryptoService;
