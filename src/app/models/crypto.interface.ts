export interface Cryptocurrency {
  id: string;
  name: string;
  symbol: string;
  image: string;
  current_price: number;
  market_cap: number;
  market_cap_rank: number;
  price_change_24h: number;
  price_change_percentage_24h: number;
  total_volume: number;
  high_24h: number;
  low_24h: number;
  circulating_supply: number;
  total_supply: number;
  last_updated: string;
}

export interface CryptocurrencyDetails extends Cryptocurrency {
  description: string;
  price_change_percentage_7d?: number;
  price_change_percentage_30d?: number;
  max_supply?: number;
  ath: number;
  ath_date: string;
  atl: number;
  atl_date: string;
}

export interface PriceHistory {
  prices: PricePoint[];
  market_caps: MarketCapPoint[];
  total_volumes: VolumePoint[];
}

export interface PricePoint {
  timestamp: number;
  price: number;
  date: string;
}

export interface MarketCapPoint {
  timestamp: number;
  market_cap: number;
  date: string;
}

export interface VolumePoint {
  timestamp: number;
  volume: number;
  date: string;
}

export interface SearchResult {
  id: string;
  name: string;
  symbol: string;
  thumb: string;
  market_cap_rank: number;
}

export interface WatchlistItem {
  id?: number;
  coin_id: string;
  coin_name: string;
  coin_symbol: string;
  added_at?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  error?: {
    message: string;
    code: string;
  };
}

export interface PaginatedResponse<T> extends ApiResponse<T> {
  pagination?: {
    page: number;
    limit: number;
    total: number;
  };
}
