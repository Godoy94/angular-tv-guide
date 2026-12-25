import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { WatchlistService } from './services/watchlist.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="shell">
      <header class="topbar">
        <div class="topbar-inner">
          <a class="brand" routerLink="/">
            <span class="brand-badge" aria-hidden="true">TV</span>
            <span>Guia de Séries</span>
          </a>

          <nav class="nav" aria-label="Navegação principal">
            <a
              routerLink="/"
              routerLinkActive="active"
              [routerLinkActiveOptions]="{ exact: true }"
              class="nav-link"
            >
              Catálogo
            </a>
            <a routerLink="/lista" routerLinkActive="active" class="nav-link">
              Assistir depois
              @if (watchlist.watchlistCount() > 0) {
                <span class="nav-pill">{{ watchlist.watchlistCount() }}</span>
              }
            </a>
          </nav>
        </div>
      </header>

      <main class="main-content">
        <router-outlet />
      </main>

      <footer class="footer">
        <p>
          Dados públicos fornecidos pela
          <a href="https://www.tvmaze.com/api" target="_blank" rel="noopener noreferrer">
            TVmaze API
          </a>
          · Construído em Angular 22.
        </p>
      </footer>
    </div>
  `,
  styles: `
    .shell {
      min-height: 100vh;
      display: flex;
      flex-direction: column;
    }

    .topbar {
      background: rgba(17, 24, 39, 0.92);
      backdrop-filter: blur(8px);
      border-bottom: 1px solid var(--border);
      position: sticky;
      top: 0;
      z-index: 40;
    }

    .topbar-inner {
      max-width: 1180px;
      margin: 0 auto;
      padding: 0.85rem 1.25rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 1rem;
      flex-wrap: wrap;
    }

    .brand {
      display: inline-flex;
      align-items: center;
      gap: 0.65rem;
      color: var(--text);
      text-decoration: none;
      font-weight: 700;
      font-size: 1.08rem;
    }

    .brand-badge {
      background: var(--primary);
      color: #ffffff;
      padding: 0.22rem 0.52rem;
      border-radius: 6px;
      font-size: 0.78rem;
      letter-spacing: 0.05em;
    }

    .nav {
      display: flex;
      gap: 0.45rem;
    }

    .nav-link {
      color: var(--text-muted);
      text-decoration: none;
      padding: 0.45rem 0.85rem;
      border-radius: 8px;
      font-size: 0.9rem;
      font-weight: 600;
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
    }

    .nav-link:hover {
      background: var(--surface-elevated);
      color: var(--text);
    }

    .nav-link.active {
      background: var(--primary);
      color: #ffffff;
    }

    .nav-pill {
      background: rgba(255, 255, 255, 0.2);
      padding: 0.05rem 0.45rem;
      border-radius: 999px;
      font-size: 0.74rem;
    }

    .main-content {
      flex: 1;
      width: 100%;
      max-width: 1180px;
      margin: 0 auto;
      padding: 1.5rem 1.25rem 2.5rem;
    }

    .footer {
      text-align: center;
      padding: 1.15rem;
      font-size: 0.84rem;
      color: var(--text-muted);
      border-top: 1px solid var(--border);
      background: var(--surface);
    }

    .footer a {
      color: #a5b4fc;
      text-decoration: none;
      font-weight: 600;
    }
  `,
})
export class App {
  protected readonly watchlist = inject(WatchlistService);
}
