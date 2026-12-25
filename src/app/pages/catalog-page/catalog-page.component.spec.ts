import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { vi } from 'vitest';
import { TvMazeShow } from '../../models/tv.models';
import { TVMAZE_API_BASE } from '../../services/tvmaze-api.service';
import { WatchlistService } from '../../services/watchlist.service';
import { CatalogPageComponent } from './catalog-page.component';

const MOCK_SHOWS: TvMazeShow[] = [
  {
    id: 1,
    name: 'Breaking Bad',
    genres: ['Drama', 'Crime'],
    status: 'Ended',
    premiered: '2008-01-20',
    ended: '2013-09-29',
    rating: { average: 9.2 },
    image: null,
    summary: '<p>Química e crime.</p>',
  },
  {
    id: 2,
    name: 'Severance',
    genres: ['Drama', 'Science-Fiction'],
    status: 'Running',
    premiered: '2022-02-18',
    ended: null,
    rating: { average: 8.6 },
    image: null,
    summary: '<p>Memórias divididas.</p>',
  },
  {
    id: 3,
    name: 'Comedy Show',
    genres: ['Comedy'],
    status: 'Running',
    premiered: '2023-05-01',
    ended: null,
    rating: { average: 6.8 },
    image: null,
    summary: '<p>Humor leve.</p>',
  },
];

describe('CatalogPageComponent', () => {
  let httpMock: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      imports: [CatalogPageComponent],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    vi.useRealTimers();
    httpMock.verify();
  });

  it('loads catalog on init sorted by rating descending', () => {
    const fixture = TestBed.createComponent(CatalogPageComponent);
    fixture.detectChanges();

    httpMock.expectOne(`${TVMAZE_API_BASE}/shows?page=0`).flush([MOCK_SHOWS[2], MOCK_SHOWS[0]]);
    fixture.detectChanges();

    expect(fixture.componentInstance.shows()[0].name).toBe('Breaking Bad');
    expect(fixture.nativeElement.textContent).toContain('Breaking Bad');
  });

  it('filters catalog by genre, status, and minimum rating', () => {
    const fixture = TestBed.createComponent(CatalogPageComponent);
    fixture.detectChanges();
    httpMock.expectOne(`${TVMAZE_API_BASE}/shows?page=0`).flush(MOCK_SHOWS);
    fixture.detectChanges();

    fixture.componentInstance.selectedGenre.set('Drama');
    fixture.componentInstance.selectedStatus.set('Running');
    fixture.componentInstance.minRating.set(8);
    fixture.detectChanges();

    expect(fixture.componentInstance.filteredShows()).toHaveLength(1);
    expect(fixture.componentInstance.filteredShows()[0].name).toBe('Severance');
  });

  it('shows empty state when filters exclude all shows and resets filters cleanly', () => {
    const fixture = TestBed.createComponent(CatalogPageComponent);
    fixture.detectChanges();
    httpMock.expectOne(`${TVMAZE_API_BASE}/shows?page=0`).flush(MOCK_SHOWS);

    fixture.componentInstance.selectedGenre.set('Comedy');
    fixture.componentInstance.minRating.set(8.5);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Nenhuma série encontrada');
    fixture.componentInstance.resetFilters();
    fixture.detectChanges();
    expect(fixture.componentInstance.filteredShows()).toHaveLength(3);
  });

  it('performs debounced search against TVmaze search endpoint', () => {
    vi.useFakeTimers();
    const fixture = TestBed.createComponent(CatalogPageComponent);
    fixture.detectChanges();
    httpMock.expectOne(`${TVMAZE_API_BASE}/shows?page=0`).flush(MOCK_SHOWS);

    const input: HTMLInputElement = fixture.nativeElement.querySelector('#show-search');
    input.value = 'Severance';
    input.dispatchEvent(new Event('input'));

    vi.advanceTimersByTime(350);
    const searchReq = httpMock.expectOne(`${TVMAZE_API_BASE}/search/shows?q=Severance`);
    searchReq.flush([{ score: 1, show: MOCK_SHOWS[1] }]);
    fixture.detectChanges();

    expect(fixture.componentInstance.shows()).toHaveLength(1);
    expect(fixture.componentInstance.shows()[0].name).toBe('Severance');
  });

  it('shows error state and retries loading catalog', () => {
    const fixture = TestBed.createComponent(CatalogPageComponent);
    fixture.detectChanges();
    httpMock
      .expectOne(`${TVMAZE_API_BASE}/shows?page=0`)
      .flush('Unavailable', { status: 503, statusText: 'Service Unavailable' });
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Não foi possível carregar o catálogo');

    const retryBtn: HTMLButtonElement = fixture.nativeElement.querySelector('.error-box button');
    retryBtn.click();
    httpMock.expectOne(`${TVMAZE_API_BASE}/shows?page=0`).flush(MOCK_SHOWS);
    fixture.detectChanges();

    expect(fixture.componentInstance.errorMessage()).toBeNull();
    expect(fixture.componentInstance.shows()).toHaveLength(3);
  });

  it('saves a show to watchlist from show card button', () => {
    const fixture = TestBed.createComponent(CatalogPageComponent);
    fixture.detectChanges();
    httpMock.expectOne(`${TVMAZE_API_BASE}/shows?page=0`).flush([MOCK_SHOWS[0]]);
    fixture.detectChanges();

    const saveBtn: HTMLButtonElement = fixture.nativeElement.querySelector('app-show-card button');
    saveBtn.click();
    fixture.detectChanges();

    expect(TestBed.inject(WatchlistService).isInWatchlist(1)).toBe(true);
  });
});
