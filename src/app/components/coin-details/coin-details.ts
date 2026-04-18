import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject, takeUntil, finalize, switchMap } from 'rxjs';
import { CryptoService } from '../../services/crypto';
import { WatchlistService } from '../../services/watchlist';
import { CryptocurrencyDetails, PriceHistory } from '../../models/crypto.interface';
import { PriceChartComponent } from '../../shared/price-chart/price-chart';

@Component({
  selector: 'app-coin-details',
  imports: [CommonModule, PriceChartComponent],
  templateUrl: './coin-details.html',
  styleUrl: './coin-details.scss'
})
export class CoinDetailsComponent implements OnInit, OnDestroy {
  coin: CryptocurrencyDetails | null = null;
  priceHistory: PriceHistory | null = null;
  isLoading = false;
  error: string | null = null;
  selectedTimeframe = 7;
  timeframes = [
    { label: '7D', value: 7 },
    { label: '30D', value: 30 },
    { label: '90D', value: 90 },
    { label: '1Y', value: 365 }
  ];

  private coinId = '';
  private destroy$ = new Subject<void>();

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    public cryptoService: CryptoService,
    public watchlistService: WatchlistService
  ) {}

  ngOnInit(): void {
    this.route.params
      .pipe(
        takeUntil(this.destroy$),
        switchMap(params => {
          this.coinId = params['id'];
          this.loadCoinDetails();
          return this.cryptoService.loading$;
        })
      )
      .subscribe(loading => this.isLoading = loading);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadCoinDetails(): void {
    if (!this.coinId) return;

    this.error = null;
    
    // Load coin details and price history in parallel
    const coinDetails$ = this.cryptoService.getCoinDetails(this.coinId);
    const priceHistory$ = this.cryptoService.getCoinHistory(this.coinId, this.selectedTimeframe);

    coinDetails$
      .pipe(
        takeUntil(this.destroy$),
        finalize(() => this.isLoading = false)
      )
      .subscribe({
        next: (coin) => {
          this.coin = coin;
        },
        error: (error) => {
          this.error = error.message;
          console.error('Error loading coin details:', error);
        }
      });

    priceHistory$
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (history) => {
          this.priceHistory = history;
        },
        error: (error) => {
          console.error('Error loading price history:', error);
          // Don't set main error for chart failure
        }
      });
  }

  onTimeframeChange(timeframe: number): void {
    this.selectedTimeframe = timeframe;
    this.loadPriceHistory();
  }

  private loadPriceHistory(): void {
    if (!this.coinId) return;

    this.cryptoService.getCoinHistory(this.coinId, this.selectedTimeframe)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (history) => {
          this.priceHistory = history;
        },
        error: (error) => {
          console.error('Error loading price history:', error);
        }
      });
  }

  onWatchlistToggle(): void {
    if (!this.coin) return;

    this.watchlistService.toggleWatchlist(
      this.coin.id,
      this.coin.name,
      this.coin.symbol
    ).subscribe({
      next: (added) => {
        const message = added ? 'Added to watchlist!' : 'Removed from watchlist!';
        console.log(message);
        // You could show a toast notification here
      },
      error: (error) => {
        console.error('Error toggling watchlist:', error);
      }
    });
  }

  isInWatchlist(): boolean {
    return this.coin ? this.watchlistService.isInWatchlistSync(this.coin.id) : false;
  }

  goBack(): void {
    this.router.navigate(['/dashboard']);
  }

  getPercentageClass(value: number): string {
    if (value > 0) return 'positive';
    if (value < 0) return 'negative';
    return 'neutral';
  }
}
