import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import {
  TvMazeShow,
  groupEpisodesBySeason,
  stripHtml,
  translateStatus,
} from '../../models/tv.models';
import { TvMazeApiService } from '../../services/tvmaze-api.service';
import { WatchlistService } from '../../services/watchlist.service';

@Component({
  selector: 'app-show-detail-page',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="detail-page">
      <a class="back-link" routerLink="/">← Voltar ao catálogo</a>

      @if (loading()) {
        <div class="status-box card" role="status" aria-live="polite">
          <div class="spinner" aria-hidden="true"></div>
          <p>Carregando detalhes e episódios...</p>
        </div>
      } @else if (errorMessage()) {
        <div class="error-box card" role="alert">
          <p>{{ errorMessage() }}</p>
          <button type="button" class="btn btn-primary" (click)="loadShow()">
            Tentar novamente
          </button>
        </div>
      } @else if (show(); as item) {
        <article class="hero card">
          @if (item.image?.original || item.image?.medium) {
            <img
              [src]="item.image!.original || item.image!.medium"
              [alt]="'Pôster de ' + item.name"
              class="hero-poster"
            />
          } @else {
            <div class="hero-poster fallback" aria-hidden="true">{{ item.name.slice(0, 2) }}</div>
          }

          <div class="hero-info">
            <div class="hero-badges">
              <span class="pill pill-green">{{ statusLabel(item.status) }}</span>
              @if (item.rating.average; as rating) {
                <span class="pill pill-gold">★ {{ rating.toFixed(1) }}</span>
              }
              @if (item.network?.name || item.webChannel?.name) {
                <span class="pill pill-muted">{{ item.network?.name || item.webChannel?.name }}</span>
              }
            </div>

            <h1>{{ item.name }}</h1>

            <div class="genres">
              @for (genre of item.genres; track genre) {
                <span class="genre-tag">{{ genre }}</span>
              }
            </div>

            <p class="synopsis">{{ synopsis() }}</p>

            <div class="progress-box">
              <div class="progress-text">
                <span>Progresso assistido</span>
                <strong>{{ watchedCount() }} de {{ totalEpisodes() }} episódios ({{ watchedPercent() }}%)</strong>
              </div>
              <div class="progress-bar" role="progressbar" [attr.aria-valuenow]="watchedPercent()" aria-valuemin="0" aria-valuemax="100">
                <div class="progress-fill" [style.width.%]="watchedPercent()"></div>
              </div>
            </div>

            <div class="hero-actions">
              <button
                type="button"
                class="btn"
                [class.btn-success]="watchlist.isInWatchlist(item.id)"
                [class.btn-primary]="!watchlist.isInWatchlist(item.id)"
                (click)="watchlist.toggleWatchlist(item)"
              >
                {{ watchlist.isInWatchlist(item.id) ? '✓ Salva em Assistir depois' : '+ Adicionar a Assistir depois' }}
              </button>
            </div>
          </div>
        </article>

        <section class="seasons card" aria-label="Temporadas e episódios">
          <div class="seasons-head">
            <h2>Temporadas ({{ seasons().length }})</h2>
            @if (activeSeasonGroup(); as group) {
              <button
                type="button"
                class="btn btn-secondary"
                (click)="toggleWholeSeason(item.id, group.episodes)"
              >
                {{ isSeasonAllWatched(item.id, group.episodes) ? 'Desmarcar temporada' : 'Marcar temporada como assistida' }}
              </button>
            }
          </div>

          @if (seasons().length === 0) {
            <p class="empty-eps">Nenhum episódio cadastrado para esta série.</p>
          } @else {
            <div class="season-tabs" role="tablist" aria-label="Selecionar temporada">
              @for (group of seasons(); track group.season) {
                <button
                  type="button"
                  role="tab"
                  class="season-tab"
                  [class.active]="selectedSeason() === group.season"
                  [attr.aria-selected]="selectedSeason() === group.season"
                  (click)="selectedSeason.set(group.season)"
                >
                  T{{ group.season }} ({{ group.episodes.length }})
                </button>
              }
            </div>

            @if (activeSeasonGroup(); as group) {
              <ul class="episode-list">
                @for (ep of group.episodes; track ep.id) {
                  <li class="episode-item" [class.watched]="watchlist.isEpisodeWatched(item.id, ep.id)">
                    <label class="ep-check">
                      <input
                        type="checkbox"
                        [checked]="watchlist.isEpisodeWatched(item.id, ep.id)"
                        (change)="watchlist.toggleEpisodeWatched(item.id, ep.id)"
                      />
                      <span class="ep-code">
                        S{{ ep.season.toString().padStart(2, '0') }}E{{ (ep.number ?? 0).toString().padStart(2, '0') }}
                      </span>
                    </label>
                    <div class="ep-info">
                      <strong>{{ ep.name }}</strong>
                      <span class="ep-meta">
                        {{ ep.airdate || 'Sem data' }}
                        @if (ep.runtime) {
                          · {{ ep.runtime }} min
                        }
                        @if (ep.rating.average) {
                          · ★ {{ ep.rating.average.toFixed(1) }}
                        }
                      </span>
                      @if (ep.summary) {
                        <p class="ep-summary">{{ cleanText(ep.summary) }}</p>
                      }
                    </div>
                  </li>
                }
              </ul>
            }
          }
        </section>
      }
    </section>
  `,
  styles: `
    .detail-page {
      display: flex;
      flex-direction: column;
      gap: 1.25rem;
    }

    .back-link {
      color: #a5b4fc;
      text-decoration: none;
      font-weight: 600;
      font-size: 0.9rem;
      align-self: flex-start;
    }

    .back-link:hover {
      text-decoration: underline;
    }

    .hero {
      padding: 1.5rem;
      display: grid;
      grid-template-columns: 240px 1fr;
      gap: 1.5rem;
    }

    @media (max-width: 720px) {
      .hero {
        grid-template-columns: 1fr;
      }
    }

    .hero-poster {
      width: 100%;
      border-radius: 10px;
      object-fit: cover;
      aspect-ratio: 210 / 295;
      background: var(--surface-elevated);
    }

    .hero-poster.fallback {
      display: grid;
      place-items: center;
      font-size: 2.5rem;
      font-weight: 800;
      color: var(--text-muted);
    }

    .hero-info {
      display: flex;
      flex-direction: column;
      gap: 0.85rem;
    }

    .hero-badges,
    .genres {
      display: flex;
      gap: 0.45rem;
      flex-wrap: wrap;
    }

    .hero-info h1 {
      margin: 0;
      font-size: 1.8rem;
      line-height: 1.2;
    }

    .genre-tag {
      font-size: 0.78rem;
      padding: 0.18rem 0.55rem;
      border-radius: 6px;
      background: var(--primary-soft);
      color: #a5b4fc;
    }

    .synopsis {
      margin: 0;
      color: var(--text-muted);
      font-size: 0.95rem;
    }

    .progress-box {
      background: var(--bg);
      border: 1px solid var(--border);
      border-radius: var(--radius-sm);
      padding: 0.85rem 1rem;
    }

    .progress-text {
      display: flex;
      justify-content: space-between;
      font-size: 0.85rem;
      margin-bottom: 0.45rem;
      gap: 0.5rem;
      flex-wrap: wrap;
    }

    .progress-bar {
      height: 8px;
      background: var(--surface-elevated);
      border-radius: 999px;
      overflow: hidden;
    }

    .progress-fill {
      height: 100%;
      background: var(--success);
      transition: width 0.2s ease;
    }

    .seasons {
      padding: 1.35rem;
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .seasons-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 0.75rem;
      flex-wrap: wrap;
    }

    .seasons-head h2 {
      margin: 0;
      font-size: 1.2rem;
    }

    .season-tabs {
      display: flex;
      gap: 0.45rem;
      flex-wrap: wrap;
    }

    .season-tab {
      border: 1px solid var(--border-strong);
      background: var(--bg);
      color: var(--text-muted);
      padding: 0.42rem 0.8rem;
      border-radius: 8px;
      font-weight: 600;
      font-size: 0.84rem;
      cursor: pointer;
    }

    .season-tab.active {
      background: var(--primary);
      border-color: var(--primary);
      color: #ffffff;
    }

    .episode-list {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: 0.65rem;
    }

    .episode-item {
      display: flex;
      align-items: flex-start;
      gap: 0.85rem;
      padding: 0.85rem 1rem;
      border-radius: var(--radius-sm);
      background: var(--bg);
      border: 1px solid var(--border);
    }

    .episode-item.watched {
      border-color: rgba(16, 185, 129, 0.4);
      background: rgba(16, 185, 129, 0.06);
    }

    .ep-check {
      display: inline-flex;
      align-items: center;
      gap: 0.45rem;
      cursor: pointer;
      white-space: nowrap;
      padding-top: 0.1rem;
    }

    .ep-code {
      font-family: ui-monospace, monospace;
      font-size: 0.8rem;
      font-weight: 700;
      color: #a5b4fc;
    }

    .ep-info {
      display: flex;
      flex-direction: column;
      gap: 0.2rem;
    }

    .ep-meta {
      font-size: 0.78rem;
      color: var(--text-muted);
    }

    .ep-summary {
      margin: 0.25rem 0 0;
      font-size: 0.84rem;
      color: var(--text-muted);
    }

    .status-box,
    .error-box {
      padding: 2rem;
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.75rem;
    }

    .spinner {
      width: 30px;
      height: 30px;
      border: 3px solid var(--border-strong);
      border-top-color: var(--primary);
      border-radius: 50%;
      animation: spin 0.75s linear infinite;
    }

    @keyframes spin {
      to {
        transform: rotate(360deg);
      }
    }
  `,
})
export class ShowDetailPageComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly api = inject(TvMazeApiService);
  protected readonly watchlist = inject(WatchlistService);

  readonly show = signal<TvMazeShow | null>(null);
  readonly loading = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly selectedSeason = signal<number>(1);

  readonly episodes = computed(() => this.show()?._embedded?.episodes ?? []);
  readonly seasons = computed(() => groupEpisodesBySeason(this.episodes()));
  readonly activeSeasonGroup = computed(
    () => this.seasons().find((g) => g.season === this.selectedSeason()) ?? this.seasons()[0] ?? null,
  );

  readonly totalEpisodes = computed(() => this.episodes().length);
  readonly watchedCount = computed(() => {
    const id = this.show()?.id;
    if (!id) return 0;
    const validIds = new Set(this.episodes().map((e) => e.id));
    return this.watchlist.getWatchedEpisodeIds(id).filter((epId) => validIds.has(epId)).length;
  });

  readonly watchedPercent = computed(() => {
    const total = this.totalEpisodes();
    if (total === 0) return 0;
    return Math.round((this.watchedCount() / total) * 100);
  });

  readonly synopsis = computed(
    () => stripHtml(this.show()?.summary) || 'Sinopse indisponível para esta série.',
  );

  ngOnInit(): void {
    this.loadShow();
  }

  loadShow(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!Number.isFinite(id) || id <= 0) {
      this.errorMessage.set('Identificador de série inválido.');
      return;
    }
    this.loading.set(true);
    this.errorMessage.set(null);
    this.api.getShowDetail(id).subscribe({
      next: (data) => {
        this.show.set(data);
        const groups = groupEpisodesBySeason(data._embedded?.episodes ?? []);
        if (groups.length > 0) {
          this.selectedSeason.set(groups[0].season);
        }
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.errorMessage.set('Não foi possível carregar os detalhes desta série.');
      },
    });
  }

  isSeasonAllWatched(showId: number, episodes: { id: number }[]): boolean {
    if (episodes.length === 0) return false;
    return episodes.every((ep) => this.watchlist.isEpisodeWatched(showId, ep.id));
  }

  toggleWholeSeason(showId: number, episodes: { id: number }[]): void {
    const allWatched = this.isSeasonAllWatched(showId, episodes);
    this.watchlist.setSeasonWatched(
      showId,
      episodes.map((e) => e.id),
      !allWatched,
    );
  }

  statusLabel(status: string): string {
    return translateStatus(status);
  }

  cleanText(html: string | null): string {
    return stripHtml(html);
  }
}
