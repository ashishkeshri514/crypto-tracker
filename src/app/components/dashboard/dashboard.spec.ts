import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { of, throwError } from 'rxjs';
import { DashboardComponent } from './dashboard';
import { CryptoService } from '../../services/crypto';
import { WatchlistService } from '../../services/watchlist';
import { Cryptocurrency } from '../../models/crypto.interface';

describe('DashboardComponent', () => {
  let component: DashboardComponent;
  let fixture: ComponentFixture<DashboardComponent>;
  let cryptoService: jasmine.SpyObj<CryptoService>;
  let watchlistService: jasmine.SpyObj<WatchlistService>;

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

  beforeEach(async () => {
    const cryptoServiceSpy = jasmine.createSpyObj('CryptoService', 
      ['getCoins', 'searchCoins'], 
      { loading$: of(false) }
    );
    const watchlistServiceSpy = jasmine.createSpyObj('WatchlistService', 
      ['toggleWatchlist', 'isInWatchlistSync']
    );

    await TestBed.configureTestingModule({
      imports: [DashboardComponent, HttpClientTestingModule],
      providers: [
        { provide: CryptoService, useValue: cryptoServiceSpy },
        { provide: WatchlistService, useValue: watchlistServiceSpy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(DashboardComponent);
    component = fixture.componentInstance;
    cryptoService = TestBed.inject(CryptoService) as jasmine.SpyObj<CryptoService>;
    watchlistService = TestBed.inject(WatchlistService) as jasmine.SpyObj<WatchlistService>;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load coins on init', () => {
    cryptoService.getCoins.and.returnValue(of(mockCoins));
    
    component.ngOnInit();
    
    expect(cryptoService.getCoins).toHaveBeenCalledWith(50, 1);
    expect(component.coins).toEqual(mockCoins);
    expect(component.filteredCoins).toEqual(mockCoins);
  });

  it('should handle search change', () => {
    component.coins = mockCoins;
    component.filteredCoins = mockCoins;
    
    // Test empty search
    component.onSearchChange('');
    expect(component.filteredCoins).toEqual(mockCoins);
    
    // Test search with API
    const searchResults = [{ id: 'bitcoin', name: 'Bitcoin', symbol: 'BTC', thumb: 'bitcoin.png', market_cap_rank: 1 }];
    cryptoService.searchCoins.and.returnValue(of(searchResults));
    cryptoService.getCoins.and.returnValue(of(mockCoins));
    
    component.onSearchChange('bitcoin');
    expect(cryptoService.searchCoins).toHaveBeenCalledWith('bitcoin');
  });

  it('should handle error when loading coins', () => {
    const errorMessage = 'Failed to load coins';
    cryptoService.getCoins.and.returnValue(throwError(() => new Error(errorMessage)));
    
    component.loadCoins();
    
    expect(component.error).toBe(errorMessage);
  });

  it('should refresh data', () => {
    cryptoService.getCoins.and.returnValue(of(mockCoins));
    
    component.refreshData();
    
    expect(component.currentPage).toBe(1);
    expect(component.searchTerm).toBe('');
    expect(component.filteredCoins).toEqual([]);
    expect(component.searchResults).toEqual([]);
    expect(cryptoService.getCoins).toHaveBeenCalled();
  });

  it('should track coins by id', () => {
    const coin = mockCoins[0];
    const result = component.trackByCoinId(0, coin);
    expect(result).toBe('bitcoin');
  });

  it('should handle watchlist toggle', () => {
    const event = { coinId: 'bitcoin', added: true };
    spyOn(console, 'log');
    
    component.onWatchlistToggle(event);
    
    expect(console.log).toHaveBeenCalledWith('Added to watchlist!', 'bitcoin');
  });
});
