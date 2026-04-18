import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Cryptocurrency } from '../../models/crypto.interface';
import { CryptoService } from '../../services/crypto';
import { WatchlistService } from '../../services/watchlist';

@Component({
  selector: 'app-crypto-card',
  imports: [CommonModule, RouterLink],
  templateUrl: './crypto-card.html',
  styleUrl: './crypto-card.scss'
})
export class CryptoCardComponent {
  @Input() coin!: Cryptocurrency;
  @Input() showWatchlistButton = true;
  @Output() watchlistToggle = new EventEmitter<{coinId: string, added: boolean}>();

  constructor(
    public cryptoService: CryptoService,
    public watchlistService: WatchlistService
  ) {}

  onWatchlistToggle(): void {
    this.watchlistService.toggleWatchlist(
      this.coin.id,
      this.coin.name,
      this.coin.symbol
    ).subscribe({
      next: (added) => {
        this.watchlistToggle.emit({ coinId: this.coin.id, added });
      },
      error: (error) => {
        console.error('Error toggling watchlist:', error);
      }
    });
  }

  isInWatchlist(): boolean {
    return this.watchlistService.isInWatchlistSync(this.coin.id);
  }
}
