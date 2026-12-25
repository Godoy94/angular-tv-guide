import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/catalog-page/catalog-page.component').then(
        (m) => m.CatalogPageComponent,
      ),
    title: 'Guia de Séries — Catálogo',
  },
  {
    path: 'serie/:id',
    loadComponent: () =>
      import('./pages/show-detail-page/show-detail-page.component').then(
        (m) => m.ShowDetailPageComponent,
      ),
    title: 'Guia de Séries — Detalhes',
  },
  {
    path: 'lista',
    loadComponent: () =>
      import('./pages/watchlist-page/watchlist-page.component').then(
        (m) => m.WatchlistPageComponent,
      ),
    title: 'Guia de Séries — Assistir depois',
  },
  { path: '**', redirectTo: '' },
];
