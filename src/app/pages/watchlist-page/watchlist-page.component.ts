import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { translateStatus } from '../../models/tv.models';
import { WatchlistService } from '../../services/watchlist.service';

@Component({
  selector: 'app-watchlist-page',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="watchlist-page">
      <header class="page-head card">
        <div>
          <h1>Assistir depois</h1>
          <p class="subtitle">
            Sua lista pessoal de séries salvas e acompanhamento de episódios assistidos.
          </p>
        </div>
        <div class="head-stats">
          <span class="pill pill-green">{{ watchlist.totalWatchedEpisodes() }} episódios marcados</span>
          @if (watchlist.watchlistCount() > 0) {
            <button type="button" class="btn btn-danger-ghost" (click)="watchlist.clearWatchlist()">
              Limpar lista
            </button>
          }
        </div>
      </header>

      @if (watchlist.watchlistCount() === 0) {
        <div class="empty-state card">
          <h2>Sua lista está vazia</h2>
          <p>Explore o catálogo e clique em <strong>+ Assistir depois</strong> nas séries que deseja acompanhar.</p>
          <a class="btn btn-primary" routerLink="/">Explorar catálogo</a>
        </div>
      } @else {
        <ul class="watchlist-grid">
          @for (item of watchlist.watchlist(); track item.id) {
            <li class="watch-card card">
              @if (item.image) {
                <img [src]="item.image" [alt]="'Pôster de ' + item.name" class="thumb" />
              } @else {
                <div class="thumb fallback" aria-hidden="true">{{ item.name.slice(0, 2) }}</div>
              }
              <div class="watch-body">
                <div class="watch-meta">
                  <span class="pill pill-muted">{{ statusLabel(item.status) }}</span>
                  @if (item.rating) {
                    <span class="pill pill-gold">★ {{ item.rating.toFixed(1) }}</span>
                  }
                </div>
                <h2>
                  <a [routerLink]="['/serie', item.id]">{{ item.name }}</a>
                </h2>
                <p class="watched-info">
                  {{ watchlist.getWatchedEpisodeIds(item.id).length }} episódio(s) assistido(s)
                </p>
                <div class="watch-actions">
                  <a class="btn btn-primary" [routerLink]="['/serie', item.id]">Ver episódios</a>
                  <button
                    type="button"
                    class="btn btn-danger-ghost"
                    (click)="watchlist.removeFromWatchlist(item.id)"
                  >
                    Remover
                  </button>
                </div>
              </div>
            </li>
          }
        </ul>
      }
    </section>
  `,
  styles: `
    .watchlist-page {
      display: flex;
      flex-direction: column;
      gap: 1.25rem;
    }

    .page-head {
      padding: 1.35rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 1rem;
      flex-wrap: wrap;
    }

    .page-head h1 {
      margin: 0;
      font-size: 1.45rem;
    }

    .subtitle {
      margin: 0.25rem 0 0;
      color: var(--text-muted);
      font-size: 0.92rem;
    }

    .head-stats {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      flex-wrap: wrap;
    }

    .empty-state {
      padding: 2.2rem;
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.65rem;
    }

    .empty-state h2 {
      margin: 0;
    }

    .empty-state p {
      margin: 0;
      color: var(--text-muted);
    }

    .watchlist-grid {
      list-style: none;
      margin: 0;
      padding: 0;
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
      gap: 1rem;
    }

    .watch-card {
      padding: 1rem;
      display: flex;
      gap: 1rem;
      align-items: flex-start;
    }

    .thumb {
      width: 82px;
      height: 116px;
      border-radius: 8px;
      object-fit: cover;
      flex-shrink: 0;
      background: var(--surface-elevated);
    }

    .thumb.fallback {
      display: grid;
      place-items: center;
      font-weight: 800;
      color: var(--text-muted);
    }

    .watch-body {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 0.45rem;
    }

    .watch-meta {
      display: flex;
      gap: 0.4rem;
      flex-wrap: wrap;
    }

    .watch-body h2 {
      margin: 0;
      font-size: 1.05rem;
    }

    .watch-body h2 a {
      color: var(--text);
      text-decoration: none;
    }

    .watched-info {
      margin: 0;
      font-size: 0.83rem;
      color: var(--text-muted);
    }

    .watch-actions {
      display: flex;
      gap: 0.5rem;
      flex-wrap: wrap;
      margin-top: 0.25rem;
    }
  `,
})
export class WatchlistPageComponent {
  protected readonly watchlist = inject(WatchlistService);

  statusLabel(status: string): string {
    return translateStatus(status);
  }
}
