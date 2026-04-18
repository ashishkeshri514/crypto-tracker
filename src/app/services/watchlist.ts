import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, throwError } from 'rxjs';
import { catchError, map, tap } from 'rxjs/operators';
import { WatchlistItem, ApiResponse } from '../models/crypto.interface';

@Injectable({
  providedIn: 'root'
})
export class WatchlistService {
  private readonly baseUrl = 'http://localhost:3000/api/watchlist';
  private watchlistSubject = new BehaviorSubject<WatchlistItem[]>([]);
  public watchlist$ = this.watchlistSubject.asObservable();

  constructor(private http: HttpClient) {

  }

  /**
   * Get all coins in watchlist
   */
  getWatchlist(): Observable<WatchlistItem[]> {
    return this.http.get<ApiResponse<WatchlistItem[]>>(this.baseUrl)
      .pipe(
        map(response => {
          if (response.success) {
            // Only update the subject if the data is different to avoid loops
            const currentData = this.watchlistSubject.value;
            if (JSON.stringify(currentData) !== JSON.stringify(response.data)) {
              this.watchlistSubject.next(response.data);
            }
            return response.data;
          }
          throw new Error(response.error?.message || 'Failed to fetch watchlist');
        }),
        catchError(error => {
          console.error('Error fetching watchlist:', error);
          return throwError(() => new Error('Failed to load watchlist. Please try again.'));
        })
      );
  }

  /**
   * Add a coin to watchlist
   */
  addToWatchlist(coinId: string, coinName: string, coinSymbol: string): Observable<WatchlistItem> {
    const payload = {
      coin_id: coinId,
      coin_name: coinName,
      coin_symbol: coinSymbol
    };

    return this.http.post<ApiResponse<WatchlistItem>>(this.baseUrl, payload)
      .pipe(
        map(response => {
          if (response.success) {
            // Update local watchlist
            const currentWatchlist = this.watchlistSubject.value;
            this.watchlistSubject.next([...currentWatchlist, response.data]);
            return response.data;
          }
          throw new Error(response.error?.message || 'Failed to add to watchlist');
        }),
        catchError(error => {
          console.error('Error adding to watchlist:', error);
          if (error.status === 409) {
            return throwError(() => new Error('This coin is already in your watchlist.'));
          }
          return throwError(() => new Error('Failed to add coin to watchlist. Please try again.'));
        })
      );
  }

  /**
   * Remove a coin from watchlist
   */
  removeFromWatchlist(coinId: string): Observable<void> {
    return this.http.delete<ApiResponse<any>>(`${this.baseUrl}/${coinId}`)
      .pipe(
        map(response => {
          if (response.success) {
            // Update local watchlist
            const currentWatchlist = this.watchlistSubject.value;
            const updatedWatchlist = currentWatchlist.filter(item => item.coin_id !== coinId);
            this.watchlistSubject.next(updatedWatchlist);
            return;
          }
          throw new Error(response.error?.message || 'Failed to remove from watchlist');
        }),
        catchError(error => {
          console.error('Error removing from watchlist:', error);
          return throwError(() => new Error('Failed to remove coin from watchlist. Please try again.'));
        })
      );
  }

  /**
   * Check if a coin is in watchlist
   */
  isInWatchlist(coinId: string): Observable<boolean> {
    return this.http.get<ApiResponse<{coin_id: string, is_in_watchlist: boolean}>>(`${this.baseUrl}/check/${coinId}`)
      .pipe(
        map(response => {
          if (response.success) {
            return response.data.is_in_watchlist;
          }
          return false;
        }),
        catchError(error => {
          console.error('Error checking watchlist:', error);
          return throwError(() => new Error('Failed to check watchlist status.'));
        })
      );
  }

  /**
   * Check if a coin is in watchlist (synchronous)
   */
  isInWatchlistSync(coinId: string): boolean {
    const watchlist = this.watchlistSubject.value;
    return watchlist.some(item => item.coin_id === coinId);
  }

  /**
   * Get current watchlist value
   */
  getCurrentWatchlist(): WatchlistItem[] {
    return this.watchlistSubject.value;
  }

  /**
   * Toggle coin in watchlist
   */
  toggleWatchlist(coinId: string, coinName: string, coinSymbol: string): Observable<boolean> {
    if (this.isInWatchlistSync(coinId)) {
      return this.removeFromWatchlist(coinId).pipe(
        map(() => false)
      );
    } else {
      return this.addToWatchlist(coinId, coinName, coinSymbol).pipe(
        map(() => true)
      );
    }
  }
}
