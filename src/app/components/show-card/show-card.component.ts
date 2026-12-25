import { Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TvMazeShow, stripHtml, translateStatus } from '../../models/tv.models';

@Component({
  selector: 'app-show-card',
  standalone: true,
  imports: [RouterLink],
  template: `
    <article class="show-card card">
      <a class="poster-link" [routerLink]="['/serie', show().id]" [attr.aria-label]="'Ver detalhes de ' + show().name">
        @if (show().image?.medium) {
          <img
            [src]="show().image!.medium"
            [alt]="'Pôster da série ' + show().name"
            loading="lazy"
            class="poster"
          />
        } @else {
          <div class="poster-fallback" aria-hidden="true">
            <span>{{ show().name.slice(0, 2).toUpperCase() }}</span>
          </div>
        }
        @if (show().rating.average; as rating) {
          <span class="rating-badge">★ {{ rating.toFixed(1) }}</span>
        }
      </a>

      <div class="card-body">
        <div class="meta-row">
          <span class="pill" [class.pill-green]="show().status === 'Running'" [class.pill-muted]="show().status !== 'Running'">
            {{ statusLabel(show().status) }}
          </span>
          @if (show().premiered) {
            <span class="year">{{ show().premiered!.slice(0, 4) }}</span>
          }
        </div>

        <h2 class="title">
          <a [routerLink]="['/serie', show().id]">{{ show().name }}</a>
        </h2>

        @if (show().genres.length > 0) {
          <div class="genres">
            @for (genre of show().genres.slice(0, 3); track genre) {
              <span class="genre-tag">{{ genre }}</span>
            }
          </div>
        }

        <p class="excerpt">{{ excerpt() }}</p>

        <div class="actions">
          <a class="btn btn-secondary btn-sm" [routerLink]="['/serie', show().id]">
            Episódios
          </a>
          <button
            type="button"
            class="btn btn-sm"
            [class.btn-success]="saved()"
            [class.btn-primary]="!saved()"
            (click)="toggleSave.emit(show())"
          >
            {{ saved() ? '✓ Na lista' : '+ Assistir depois' }}
          </button>
        </div>
      </div>
    </article>
  `,
  styles: `
    .show-card {
      overflow: hidden;
      display: flex;
      flex-direction: column;
      transition: transform 0.16s ease, border-color 0.16s ease;
    }

    .show-card:hover {
      transform: translateY(-2px);
      border-color: var(--border-strong);
    }

    .poster-link {
      position: relative;
      display: block;
      aspect-ratio: 210 / 295;
      background: var(--surface-elevated);
      overflow: hidden;
    }

    .poster {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }

    .poster-fallback {
      width: 100%;
      height: 100%;
      display: grid;
      place-items: center;
      font-size: 2.2rem;
      font-weight: 800;
      color: var(--text-muted);
      background: linear-gradient(135deg, #1e293b, #0f172a);
    }

    .rating-badge {
      position: absolute;
      top: 0.6rem;
      right: 0.6rem;
      background: rgba(11, 17, 32, 0.85);
      color: #fbbf24;
      padding: 0.22rem 0.55rem;
      border-radius: 999px;
      font-size: 0.78rem;
      font-weight: 700;
      border: 1px solid rgba(245, 158, 11, 0.35);
    }

    .card-body {
      padding: 1rem;
      display: flex;
      flex-direction: column;
      gap: 0.55rem;
      flex: 1;
    }

    .meta-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 0.5rem;
    }

    .year {
      font-size: 0.78rem;
      color: var(--text-muted);
      font-weight: 600;
    }

    .title {
      margin: 0;
      font-size: 1.05rem;
      line-height: 1.3;
    }

    .title a {
      color: var(--text);
      text-decoration: none;
    }

    .title a:hover {
      color: #818cf8;
    }

    .genres {
      display: flex;
      flex-wrap: wrap;
      gap: 0.35rem;
    }

    .genre-tag {
      font-size: 0.72rem;
      padding: 0.14rem 0.45rem;
      border-radius: 6px;
      background: var(--primary-soft);
      color: #a5b4fc;
      font-weight: 500;
    }

    .excerpt {
      margin: 0;
      font-size: 0.83rem;
      color: var(--text-muted);
      display: -webkit-box;
      -webkit-line-clamp: 3;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .actions {
      margin-top: auto;
      padding-top: 0.55rem;
      display: flex;
      gap: 0.5rem;
    }

    .btn-sm {
      flex: 1;
      padding: 0.45rem 0.6rem;
      font-size: 0.8rem;
    }
  `,
})
export class ShowCardComponent {
  readonly show = input.required<TvMazeShow>();
  readonly saved = input<boolean>(false);
  readonly toggleSave = output<TvMazeShow>();

  statusLabel(status: string): string {
    return translateStatus(status);
  }

  excerpt(): string {
    const clean = stripHtml(this.show().summary);
    return clean || 'Sinopse indisponível para esta série.';
  }
}
