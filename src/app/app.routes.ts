import { Routes } from '@angular/router';
import { DashboardComponent } from './components/dashboard/dashboard';
import { CoinDetailsComponent } from './components/coin-details/coin-details';
import { WatchlistComponent } from './components/watchlist/watchlist';

export const routes: Routes = [
  {
    path: '',
    redirectTo: '/dashboard',
    pathMatch: 'full'
  },
  {
    path: 'dashboard',
    component: DashboardComponent,
    title: 'Crypto Tracker - Dashboard'
  },
  {
    path: 'coin/:id',
    component: CoinDetailsComponent,
    title: 'Crypto Tracker - Coin Details'
  },
  {
    path: 'watchlist',
    component: WatchlistComponent,
    title: 'Crypto Tracker - Watchlist'
  },
  {
    path: '**',
    redirectTo: '/dashboard'
  }
];
