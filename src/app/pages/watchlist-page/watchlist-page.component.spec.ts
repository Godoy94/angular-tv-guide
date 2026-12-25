import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { WatchlistService } from '../../services/watchlist.service';
import { WatchlistPageComponent } from './watchlist-page.component';

describe('WatchlistPageComponent', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      imports: [WatchlistPageComponent],
      providers: [provideRouter([])],
    });
  });

  it('shows empty state when watchlist is empty', () => {
    const fixture = TestBed.createComponent(WatchlistPageComponent);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Sua lista está vazia');
  });

  it('renders saved shows and watched episode count and removes items', () => {
    const service = TestBed.inject(WatchlistService);
    service.toggleWatchlist({
      id: 42,
      name: 'The Bear',
      genres: ['Drama'],
      status: 'Running',
      premiered: '2022-06-23',
      ended: null,
      rating: { average: 8.6 },
      image: null,
      summary: null,
    });
    service.toggleEpisodeWatched(42, 999);

    const fixture = TestBed.createComponent(WatchlistPageComponent);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('The Bear');
    expect(fixture.nativeElement.textContent).toContain('1 episódio(s) assistido(s)');

    const removeBtn: HTMLButtonElement = fixture.nativeElement.querySelector('.watch-actions button');
    removeBtn.click();
    fixture.detectChanges();
    expect(service.watchlistCount()).toBe(0);
  });

  it('clears entire watchlist when clicking Limpar lista', () => {
    const service = TestBed.inject(WatchlistService);
    service.toggleWatchlist({
      id: 1,
      name: 'Show 1',
      genres: [],
      status: 'Ended',
      premiered: null,
      ended: null,
      rating: { average: 7.5 },
      image: null,
      summary: null,
    });

    const fixture = TestBed.createComponent(WatchlistPageComponent);
    fixture.detectChanges();

    const clearBtn: HTMLButtonElement = fixture.nativeElement.querySelector('.page-head button');
    clearBtn.click();
    fixture.detectChanges();

    expect(service.watchlistCount()).toBe(0);
    expect(fixture.nativeElement.textContent).toContain('Sua lista está vazia');
  });
});
