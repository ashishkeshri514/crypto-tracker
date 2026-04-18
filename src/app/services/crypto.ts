import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, BehaviorSubject, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { 
  Cryptocurrency, 
  CryptocurrencyDetails, 
  PriceHistory, 
  SearchResult, 
  ApiResponse, 
  PaginatedResponse 
} from '../models/crypto.interface';

@Injectable({
  providedIn: 'root'
})
export class CryptoService {
  private readonly baseUrl = 'http://localhost:3000/api/crypto';
  private loadingSubject = new BehaviorSubject<boolean>(false);
  public loading$ = this.loadingSubject.asObservable();

  constructor(private http: HttpClient) { }

  /**
   * Get list of cryptocurrencies
   */
  getCoins(limit: number = 100, page: number = 1): Observable<Cryptocurrency[]> {
    this.setLoading(true);
    
    const params = new HttpParams()
      .set('limit', limit.toString())
      .set('page', page.toString());

    return this.http.get<PaginatedResponse<Cryptocurrency[]>>(`${this.baseUrl}/coins`, { params })
      .pipe(
        map(response => {
          this.setLoading(false);
          if (response.success) {
            return response.data;
          }
          throw new Error(response.error?.message || 'Failed to fetch coins');
        }),
        catchError(error => {
          this.setLoading(false);
          console.error('Error fetching coins:', error);
          return throwError(() => new Error('Failed to load cryptocurrency data. Please try again.'));
        })
      );
  }

  /**
   * Get detailed information about a specific coin
   */
  getCoinDetails(coinId: string): Observable<CryptocurrencyDetails> {
    this.setLoading(true);
    
    return this.http.get<ApiResponse<CryptocurrencyDetails>>(`${this.baseUrl}/coins/${coinId}`)
      .pipe(
        map(response => {
          this.setLoading(false);
          if (response.success) {
            return response.data;
          }
          throw new Error(response.error?.message || 'Failed to fetch coin details');
        }),
        catchError(error => {
          this.setLoading(false);
          console.error(`Error fetching details for ${coinId}:`, error);
          return throwError(() => new Error(`Failed to load details for ${coinId}. Please try again.`));
        })
      );
  }

  /**
   * Get historical price data for a coin
   */
  getCoinHistory(coinId: string, days: number = 7): Observable<PriceHistory> {
    this.setLoading(true);
    
    const params = new HttpParams().set('days', days.toString());

    return this.http.get<ApiResponse<PriceHistory>>(`${this.baseUrl}/coins/${coinId}/history`, { params })
      .pipe(
        map(response => {
          this.setLoading(false);
          if (response.success) {
            return response.data;
          }
          throw new Error(response.error?.message || 'Failed to fetch coin history');
        }),
        catchError(error => {
          this.setLoading(false);
          console.error(`Error fetching history for ${coinId}:`, error);
          return throwError(() => new Error(`Failed to load price history for ${coinId}. Please try again.`));
        })
      );
  }

  /**
   * Search for cryptocurrencies
   */
  searchCoins(query: string): Observable<SearchResult[]> {
    if (!query || query.trim().length < 2) {
      return throwError(() => new Error('Search query must be at least 2 characters long'));
    }

    this.setLoading(true);
    
    const params = new HttpParams().set('q', query.trim());

    return this.http.get<ApiResponse<SearchResult[]>>(`${this.baseUrl}/search`, { params })
      .pipe(
        map(response => {
          this.setLoading(false);
          if (response.success) {
            return response.data;
          }
          throw new Error(response.error?.message || 'Failed to search coins');
        }),
        catchError(error => {
          this.setLoading(false);
          console.error(`Error searching for "${query}":`, error);
          return throwError(() => new Error(`Failed to search for "${query}". Please try again.`));
        })
      );
  }

  /**
   * Set loading state
   */
  private setLoading(loading: boolean): void {
    this.loadingSubject.next(loading);
  }

  /**
   * Format currency value
   */
  formatCurrency(value: number): string {
    if (value === null || value === undefined) return '$0.00';
    
    if (value >= 1e9) {
      return `$${(value / 1e9).toFixed(2)}B`;
    } else if (value >= 1e6) {
      return `$${(value / 1e6).toFixed(2)}M`;
    } else if (value >= 1e3) {
      return `$${(value / 1e3).toFixed(2)}K`;
    } else {
      return `$${value.toFixed(2)}`;
    }
  }

  /**
   * Format percentage change
   */
  formatPercentage(value: number): string {
    if (value === null || value === undefined) return '0.00%';
    return `${value > 0 ? '+' : ''}${value.toFixed(2)}%`;
  }

  /**
   * Get color for percentage change
   */
  getPercentageColor(value: number): string {
    if (value > 0) return '#4caf50'; // green
    if (value < 0) return '#f44336'; // red
    return '#757575'; // gray
  }
}
