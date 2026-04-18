import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { CryptoService } from './crypto';
import { Cryptocurrency, CryptocurrencyDetails, PriceHistory } from '../models/crypto.interface';

describe('CryptoService', () => {
  let service: CryptoService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [CryptoService]
    });
    service = TestBed.inject(CryptoService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should get coins list', () => {
    const mockCoins: Cryptocurrency[] = [
      {
        id: 'bitcoin',
        name: 'Bitcoin',
        symbol: 'BTC',
        image: 'bitcoin.png',
        current_price: 50000,
        market_cap: 1000000000,
        market_cap_rank: 1,
        price_change_24h: 1000,
        price_change_percentage_24h: 2.5,
        total_volume: 50000000,
        high_24h: 51000,
        low_24h: 49000,
        circulating_supply: 19000000,
        total_supply: 21000000,
        last_updated: '2024-01-01T00:00:00.000Z'
      }
    ];

    service.getCoins(10, 1).subscribe(coins => {
      expect(coins).toEqual(mockCoins);
      expect(coins.length).toBe(1);
      expect(coins[0].name).toBe('Bitcoin');
    });

    const req = httpMock.expectOne('http://localhost:3000/api/crypto/coins?limit=10&page=1');
    expect(req.request.method).toBe('GET');
    req.flush({ success: true, data: mockCoins });
  });

  it('should format currency correctly', () => {
    expect(service.formatCurrency(1000000000)).toBe('$1.00B');
    expect(service.formatCurrency(1000000)).toBe('$1.00M');
    expect(service.formatCurrency(1000)).toBe('$1.00K');
    expect(service.formatCurrency(100)).toBe('$100.00');
    expect(service.formatCurrency(0)).toBe('$0.00');
  });

  it('should format percentage correctly', () => {
    expect(service.formatPercentage(2.5)).toBe('+2.50%');
    expect(service.formatPercentage(-1.5)).toBe('-1.50%');
    expect(service.formatPercentage(0)).toBe('0.00%');
  });

  it('should get correct percentage color', () => {
    expect(service.getPercentageColor(2.5)).toBe('#4caf50'); // green
    expect(service.getPercentageColor(-1.5)).toBe('#f44336'); // red
    expect(service.getPercentageColor(0)).toBe('#757575'); // gray
  });

  it('should handle search coins', () => {
    const mockSearchResults = [
      { id: 'bitcoin', name: 'Bitcoin', symbol: 'BTC', thumb: 'bitcoin.png', market_cap_rank: 1 }
    ];

    service.searchCoins('bitcoin').subscribe(results => {
      expect(results).toEqual(mockSearchResults);
    });

    const req = httpMock.expectOne('http://localhost:3000/api/crypto/search?q=bitcoin');
    expect(req.request.method).toBe('GET');
    req.flush({ success: true, data: mockSearchResults });
  });

  it('should handle search error for short query', () => {
    service.searchCoins('b').subscribe({
      next: () => fail('should have failed'),
      error: (error) => {
        expect(error.message).toBe('Search query must be at least 2 characters long');
      }
    });
  });
});
