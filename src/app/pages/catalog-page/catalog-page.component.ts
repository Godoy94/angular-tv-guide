import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subject, debounceTime, distinctUntilChanged } from 'rxjs';
import { ShowCardComponent } from '../../components/show-card/show-card.component';
import { TvMazeShow } from '../../models/tv.models';
import { TvMazeApiService } from '../../services/tvmaze-api.service';
import { WatchlistService } from '../../services/watchlist.service';

@Component({
  selector: 'app-catalog-page',
  standalone: true,
  imports: [ShowCardComponent],
  template: `
    <section class="catalog">
      <div class="controls card">
        <div class="controls-head">
          <div>
            <h1>Catálogo de Séries</h1>
            <p class="subtitle">
              Explore séries populares ou busque em tempo real na TVmaze API, filtre por gênero, status e nota.
            </p>
          </div>
          <span class="pill pill-gold">{{ filteredShows().length }} séries exibidas</span>
        </div>

        <div class="filters-grid">
          <div class="field search-field">
            <label for="show-search">Buscar série</label>
            <input
              id="show-search"
              type="search"
              placeholder="Ex.: Breaking Bad, Severance, Dark..."
              [value]="searchQuery()"
              (input)="onSearchInput($event)"
            />
          </div>

          <div class="field">
            <label for="genre-filter">Gênero</label>
            <select id="genre-filter" [value]="selectedGenre()" (change)="onGenreChange($event)">
              <option value="all">Todos os gêneros</option>
              @for (genre of availableGenres(); track genre) {
                <option [value]="genre">{{ genre }}</option>
              }
            </select>
          </div>

          <div class="field">
            <label for="status-filter">Status</label>
            <select id="status-filter" [value]="selectedStatus()" (change)="onStatusChange($event)">
              <option value="all">Todos os status</option>
              <option value="Running">Em exibição</option>
              <option value="Ended">Finalizada</option>
              <option value="To Be Determined">A definir</option>
            </select>
          </div>

          <div class="field">
            <label for="rating-filter">Nota mínima</label>
            <select id="rating-filter" [value]="minRating()" (change)="onRatingChange($event)">
              <option value="0">Qualquer nota</option>
              <option value="7">7.0 ou mais</option>
              <option value="8">8.0 ou mais</option>
              <option value="8.5">8.5 ou mais</option>
            </select>
          </div>
        </div>

        @if (hasActiveFilters()) {
          <div class="reset-row">
            <button type="button" class="btn btn-secondary" (click)="resetFilters()">
              Limpar filtros
            </button>
          </div>
        }
      </div>

      @if (errorMessage()) {
        <div class="error-box card" role="alert">
          <p>{{ errorMessage() }}</p>
          <button type="button" class="btn btn-primary" (click)="retry()">
            Tentar novamente
          </button>
        </div>
      } @else if (loading()) {
        <div class="status-box card" role="status" aria-live="polite">
          <div class="spinner" aria-hidden="true"></div>
          <p>Carregando séries da TVmaze...</p>
        </div>
      } @else if (filteredShows().length === 0) {
        <div class="status-box card">
          <h2>Nenhuma série encontrada</h2>
          <p>Tente outro termo de busca ou flexibilize os filtros de gênero, status e nota.</p>
          <button type="button" class="btn btn-secondary" (click)="resetFilters()">
            Mostrar catálogo padrão
          </button>
        </div>
      } @else {
        <div class="shows-grid">
          @for (show of visibleShows(); track show.id) {
            <app-show-card
              [show]="show"
              [saved]="watchlist.isInWatchlist(show.id)"
              (toggleSave)="watchlist.toggleWatchlist($event)"
            />
          }
        </div>

        @if (visibleShows().length < filteredShows().length) {
          <div class="load-more">
            <button type="button" class="btn btn-secondary" (click)="showMore()">
              Carregar mais séries ({{ filteredShows().length - visibleShows().length }} restantes)
            </button>
          </div>
        }
      }
    </section>
  `,
  styles: `
    .catalog {
      display: flex;
      flex-direction: column;
      gap: 1.25rem;
    }

    .controls {
      padding: 1.35rem;
      display: flex;
      flex-direction: column;
      gap: 1.1rem;
    }

    .controls-head {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 1rem;
      flex-wrap: wrap;
    }

    h1 {
      margin: 0;
      font-size: 1.5rem;
      letter-spacing: -0.02em;
    }

    .subtitle {
      margin: 0.25rem 0 0;
      color: var(--text-muted);
      font-size: 0.92rem;
    }

    .filters-grid {
      display: grid;
      grid-template-columns: 2fr repeat(3, 1fr);
      gap: 0.85rem;
    }

    @media (max-width: 860px) {
      .filters-grid {
        grid-template-columns: 1fr 1fr;
      }

      .search-field {
        grid-column: 1 / -1;
      }
    }

    .field {
      display: flex;
      flex-direction: column;
      gap: 0.35rem;
    }

    .field label {
      font-size: 0.8rem;
      font-weight: 600;
      color: var(--text-muted);
    }

    .field input,
    .field select {
      padding: 0.62rem 0.8rem;
      border-radius: var(--radius-sm);
      border: 1px solid var(--border-strong);
      background: var(--bg);
      color: var(--text);
      font-size: 0.9rem;
    }

    .reset-row {
      display: flex;
      justify-content: flex-end;
    }

    .error-box,
    .status-box {
      padding: 2rem;
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.75rem;
      color: var(--text-muted);
    }

    .error-box {
      border-color: rgba(248, 113, 113, 0.4);
      color: #fecaca;
    }

    .status-box h2 {
      margin: 0;
      color: var(--text);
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

    .shows-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(230px, 1fr));
      gap: 1.15rem;
    }

    .load-more {
      display: flex;
      justify-content: center;
      padding-top: 0.5rem;
    }
  `,
})
export class CatalogPageComponent implements OnInit {
  private readonly api = inject(TvMazeApiService);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly watchlist = inject(WatchlistService);

  private readonly searchInput$ = new Subject<string>();

  readonly shows = signal<TvMazeShow[]>([]);
  readonly loading = signal(false);
  readonly errorMessage = signal<string | null>(null);

  readonly searchQuery = signal('');
  readonly selectedGenre = signal('all');
  readonly selectedStatus = signal('all');
  readonly minRating = signal(0);
  readonly visibleLimit = signal(16);

  readonly availableGenres = computed(() => {
    const genres = new Set<string>();
    for (const show of this.shows()) {
      for (const genre of show.genres) {
        genres.add(genre);
      }
    }
    return Array.from(genres).sort((a, b) => a.localeCompare(b));
  });

  readonly filteredShows = computed(() => {
    const genre = this.selectedGenre();
    const status = this.selectedStatus();
    const min = this.minRating();

    return this.shows().filter((show) => {
      if (genre !== 'all' && !show.genres.includes(genre)) return false;
      if (status !== 'all' && show.status !== status) return false;
      if (min > 0 && (show.rating.average ?? 0) < min) return false;
      return true;
    });
  });

  readonly visibleShows = computed(() => this.filteredShows().slice(0, this.visibleLimit()));

  readonly hasActiveFilters = computed(
    () =>
      this.searchQuery().trim().length > 0 ||
      this.selectedGenre() !== 'all' ||
      this.selectedStatus() !== 'all' ||
      this.minRating() > 0,
  );

  ngOnInit(): void {
    this.searchInput$
      .pipe(debounceTime(350), distinctUntilChanged(), takeUntilDestroyed(this.destroyRef))
      .subscribe((term) => {
        this.visibleLimit.set(16);
        if (term.trim()) {
          this.executeSearch(term.trim());
        } else {
          this.loadCatalog();
        }
      });

    this.loadCatalog();
  }

  onSearchInput(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.searchQuery.set(value);
    this.searchInput$.next(value);
  }

  onGenreChange(event: Event): void {
    this.selectedGenre.set((event.target as HTMLSelectElement).value);
    this.visibleLimit.set(16);
  }

  onStatusChange(event: Event): void {
    this.selectedStatus.set((event.target as HTMLSelectElement).value);
    this.visibleLimit.set(16);
  }

  onRatingChange(event: Event): void {
    this.minRating.set(Number((event.target as HTMLSelectElement).value));
    this.visibleLimit.set(16);
  }

  showMore(): void {
    this.visibleLimit.update((current) => current + 16);
  }

  resetFilters(): void {
    const hadSearch = this.searchQuery().trim().length > 0;
    this.searchQuery.set('');
    this.selectedGenre.set('all');
    this.selectedStatus.set('all');
    this.minRating.set(0);
    this.visibleLimit.set(16);
    if (hadSearch) {
      this.loadCatalog();
    }
  }

  retry(): void {
    const query = this.searchQuery().trim();
    if (query) {
      this.executeSearch(query);
    } else {
      this.loadCatalog();
    }
  }

  private loadCatalog(): void {
    this.loading.set(true);
    this.errorMessage.set(null);
    this.api.getShows(0).subscribe({
      next: (data) => {
        const sorted = [...data].sort(
          (a, b) => (b.rating.average ?? 0) - (a.rating.average ?? 0),
        );
        this.shows.set(sorted);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.errorMessage.set('Não foi possível carregar o catálogo da TVmaze.');
      },
    });
  }

  private executeSearch(query: string): void {
    this.loading.set(true);
    this.errorMessage.set(null);
    this.api.searchShows(query).subscribe({
      next: (data) => {
        this.shows.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.errorMessage.set(`Falha ao buscar séries para "${query}".`);
      },
    });
  }
}
