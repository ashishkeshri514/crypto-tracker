import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Subject, takeUntil, switchMap, of, forkJoin } from 'rxjs';
import { CryptoService } from '../../services/crypto';
import { WatchlistService } from '../../services/watchlist';
import { Cryptocurrency, WatchlistItem } from '../../models/crypto.interface';
import { CryptoCardComponent } from '../../shared/crypto-card/crypto-card';

@Component({
  selector: 'app-watchlist',
  imports: [CommonModule, RouterLink, CryptoCardComponent],
  templateUrl: './watchlist.html',
  styleUrl: './watchlist.scss'
})
export class WatchlistComponent implements OnInit, OnDestroy {
  watchlistCoins: Cryptocurrency[] = [];
  isLoading = false;
  error: string | null = null;
  
  private destroy$ = new Subject<void>();

  constructor(
    private cryptoService: CryptoService,
    private watchlistService: WatchlistService
  ) {}

  ngOnInit(): void {
    this.loadWatchlist();
    
    // Subscribe to watchlist changes but avoid circular calls
    this.watchlistService.watchlist$
      .pipe(takeUntil(this.destroy$))
      .subscribe((watchlistItems) => {
        // Only reload if we have watchlist items and they're different from current
        if (watchlistItems.length !== this.watchlistCoins.length) {
          this.loadWatchlistFromItems(watchlistItems);
        }
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadWatchlist(): void {
    this.isLoading = true;
    this.error = null;

    this.watchlistService.getWatchlist()
      .pipe(
        takeUntil(this.destroy$),
        switchMap((watchlistItems: WatchlistItem[]) => {
          if (watchlistItems.length === 0) {
            return of([]);
          }

          // Get detailed coin information for each watchlist item
          const coinRequests = watchlistItems.map(item =>
            this.cryptoService.getCoinDetails(item.coin_id)
          );

          return forkJoin(coinRequests);
        })
      )
      .subscribe({
        next: (coins) => {
          this.watchlistCoins = coins;
          this.isLoading = false;
        },
        error: (error) => {
          this.error = error.message;
          this.isLoading = false;
          console.error('Error loading watchlist:', error);
        }
      });
  }

  private loadWatchlistFromItems(watchlistItems: WatchlistItem[]): void {
    if (watchlistItems.length === 0) {
      this.watchlistCoins = [];
      return;
    }

    // Only load if not already loading
    if (this.isLoading) return;

    this.isLoading = true;
    this.error = null;

    // Get detailed coin information for each watchlist item
    const coinRequests = watchlistItems.map(item =>
      this.cryptoService.getCoinDetails(item.coin_id)
    );

    forkJoin(coinRequests)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (coins) => {
          this.watchlistCoins = coins;
          this.isLoading = false;
        },
        error: (error) => {
          this.error = error.message;
          this.isLoading = false;
          console.error('Error loading watchlist from items:', error);
        }
      });
  }

  onWatchlistToggle(event: {coinId: string, added: boolean}): void {
    if (!event.added) {
      // Remove coin from local list immediately for better UX
      this.watchlistCoins = this.watchlistCoins.filter(coin => coin.id !== event.coinId);
    }
    
    const message = event.added ? 'Added to watchlist!' : 'Removed from watchlist!';
    console.log(message, event.coinId);
  }

  refreshWatchlist(): void {
    this.loadWatchlist();
  }

  clearWatchlist(): void {
    if (confirm('Are you sure you want to remove all coins from your watchlist?')) {
      const removePromises = this.watchlistCoins.map(coin =>
        this.watchlistService.removeFromWatchlist(coin.id).toPromise()
      );

      Promise.all(removePromises)
        .then(() => {
          this.watchlistCoins = [];
          console.log('Watchlist cleared successfully');
        })
        .catch((error) => {
          console.error('Error clearing watchlist:', error);
          this.error = 'Failed to clear watchlist. Please try again.';
        });
    }
  }

  trackByCoinId(index: number, coin: Cryptocurrency): string {
    return coin.id;
  }
}
