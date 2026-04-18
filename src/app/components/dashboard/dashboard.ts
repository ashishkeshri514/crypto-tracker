import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subject, takeUntil, finalize, switchMap, of } from 'rxjs';
import { CryptoService } from '../../services/crypto';
import { WatchlistService } from '../../services/watchlist';
import { Cryptocurrency, SearchResult } from '../../models/crypto.interface';
import { CryptoCardComponent } from '../../shared/crypto-card/crypto-card';
import { SearchBarComponent } from '../../shared/search-bar/search-bar';

@Component({
  selector: 'app-dashboard',
  imports: [CommonModule, CryptoCardComponent, SearchBarComponent],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss'
})
export class DashboardComponent implements OnInit, OnDestroy {
  coins: Cryptocurrency[] = [];
  filteredCoins: Cryptocurrency[] = [];
  searchResults: SearchResult[] = [];
  isLoading = false;
  error: string | null = null;
  searchTerm = '';
  currentPage = 1;
  coinsPerPage = 50;
  
  private destroy$ = new Subject<void>();

  constructor(
    private cryptoService: CryptoService,
    private watchlistService: WatchlistService
  ) {}

  ngOnInit(): void {
    this.loadCoins();
    
    // Subscribe to loading state
    this.cryptoService.loading$
      .pipe(takeUntil(this.destroy$))
      .subscribe(loading => this.isLoading = loading);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadCoins(): void {
    this.error = null;
    this.cryptoService.getCoins(this.coinsPerPage, this.currentPage)
      .pipe(
        takeUntil(this.destroy$),
        finalize(() => this.isLoading = false)
      )
      .subscribe({
        next: (coins) => {
          this.coins = coins;
          this.filteredCoins = coins;
        },
        error: (error) => {
          this.error = error.message;
          console.error('Error loading coins:', error);
        }
      });
  }

  onSearchChange(searchTerm: string): void {
    this.searchTerm = searchTerm;
    
    if (!searchTerm.trim()) {
      // Reset to original coins list
      this.filteredCoins = this.coins;
      this.searchResults = [];
      return;
    }

    if (searchTerm.length < 2) {
      return;
    }

    // Search via API
    this.cryptoService.searchCoins(searchTerm)
      .pipe(
        takeUntil(this.destroy$),
        switchMap(results => {
          this.searchResults = results;
          
          // Get detailed info for search results
          if (results.length > 0) {
            const coinIds = results.slice(0, 10).map(r => r.id);
            return this.cryptoService.getCoins(10, 1);
          }
          return of([]);
        })
      )
      .subscribe({
        next: (coins) => {
          // Filter coins based on search results
          if (this.searchResults.length > 0) {
            const resultIds = this.searchResults.map(r => r.id);
            this.filteredCoins = coins.filter(coin => resultIds.includes(coin.id));
          } else {
            this.filteredCoins = [];
          }
        },
        error: (error) => {
          console.error('Search error:', error);
          // Fallback to local search
          this.performLocalSearch(searchTerm);
        }
      });
  }

  private performLocalSearch(searchTerm: string): void {
    const term = searchTerm.toLowerCase();
    this.filteredCoins = this.coins.filter(coin =>
      coin.name.toLowerCase().includes(term) ||
      coin.symbol.toLowerCase().includes(term)
    );
  }

  onWatchlistToggle(event: {coinId: string, added: boolean}): void {
    const message = event.added ? 'Added to watchlist!' : 'Removed from watchlist!';
    console.log(message, event.coinId);
    // You could show a toast notification here
  }

  refreshData(): void {
    this.currentPage = 1;
    this.searchTerm = '';
    this.filteredCoins = [];
    this.searchResults = [];
    this.loadCoins();
  }

  loadMore(): void {
    this.currentPage++;
    this.isLoading = true;
    
    this.cryptoService.getCoins(this.coinsPerPage, this.currentPage)
      .pipe(
        takeUntil(this.destroy$),
        finalize(() => this.isLoading = false)
      )
      .subscribe({
        next: (newCoins) => {
          this.coins = [...this.coins, ...newCoins];
          if (!this.searchTerm) {
            this.filteredCoins = this.coins;
          }
        },
        error: (error) => {
          this.error = error.message;
          this.currentPage--; // Revert page increment on error
        }
      });
  }

  trackByCoinId(index: number, coin: Cryptocurrency): string {
    return coin.id;
  }
}
