import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';
import { WatchlistService } from './services/watchlist.service';

describe('App shell', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([])],
    });
  });

  it('renders brand title and navigation links', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const text = fixture.nativeElement.textContent;
    expect(text).toContain('Guia de Séries');
    expect(text).toContain('Catálogo');
    expect(text).toContain('Assistir depois');
  });

  it('displays watchlist counter badge when shows are saved', () => {
    const watchlist = TestBed.inject(WatchlistService);
    watchlist.toggleWatchlist({
      id: 99,
      name: 'Andor',
      genres: ['Sci-Fi'],
      status: 'Running',
      premiered: '2022-09-21',
      ended: null,
      rating: { average: 8.5 },
      image: null,
      summary: null,
    });

    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const pill = fixture.nativeElement.querySelector('.nav-pill');
    expect(pill?.textContent?.trim()).toBe('1');
  });

  it('hides watchlist counter badge when watchlist is empty', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.nav-pill')).toBeNull();
  });
});
