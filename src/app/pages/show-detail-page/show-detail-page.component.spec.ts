import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { TVMAZE_API_BASE } from '../../services/tvmaze-api.service';
import { WatchlistService } from '../../services/watchlist.service';
import { ShowDetailPageComponent } from './show-detail-page.component';

const DETAIL_PAYLOAD = {
  id: 169,
  name: 'Breaking Bad',
  genres: ['Drama', 'Crime'],
  status: 'Ended',
  premiered: '2008-01-20',
  ended: '2013-09-29',
  rating: { average: 9.2 },
  image: null,
  summary: '<p>Um professor de química.</p>',
  network: { name: 'AMC' },
  _embedded: {
    episodes: [
      { id: 101, name: 'Pilot', season: 1, number: 1, airdate: '2008-01-20', runtime: 58, rating: { average: 8.8 }, summary: '<p>Início.</p>' },
      { id: 102, name: 'Cat in the Bag', season: 1, number: 2, airdate: '2008-01-27', runtime: 48, rating: { average: 8.5 }, summary: null },
      { id: 201, name: 'Seven Thirty-Seven', season: 2, number: 1, airdate: '2009-03-08', runtime: 47, rating: { average: 8.7 }, summary: null },
    ],
  },
};

describe('ShowDetailPageComponent', () => {
  let httpMock: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      imports: [ShowDetailPageComponent],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { paramMap: convertToParamMap({ id: '169' }) } },
        },
      ],
    });
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('loads show detail, seasons, and episodes', () => {
    const fixture = TestBed.createComponent(ShowDetailPageComponent);
    fixture.detectChanges();

    httpMock.expectOne(`${TVMAZE_API_BASE}/shows/169?embed=episodes`).flush(DETAIL_PAYLOAD);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Breaking Bad');
    expect(fixture.componentInstance.seasons()).toHaveLength(2);
    expect(fixture.componentInstance.totalEpisodes()).toBe(3);
  });

  it('tracks watched episodes and whole-season toggle', () => {
    const fixture = TestBed.createComponent(ShowDetailPageComponent);
    fixture.detectChanges();
    httpMock.expectOne(`${TVMAZE_API_BASE}/shows/169?embed=episodes`).flush(DETAIL_PAYLOAD);
    fixture.detectChanges();

    const watchlist = TestBed.inject(WatchlistService);
    watchlist.toggleEpisodeWatched(169, 101);
    fixture.detectChanges();
    expect(fixture.componentInstance.watchedCount()).toBe(1);
    expect(fixture.componentInstance.watchedPercent()).toBe(33);

    const season1 = fixture.componentInstance.seasons()[0].episodes;
    fixture.componentInstance.toggleWholeSeason(169, season1);
    fixture.detectChanges();
    expect(fixture.componentInstance.watchedCount()).toBe(2);
  });

  it('switches season tabs', () => {
    const fixture = TestBed.createComponent(ShowDetailPageComponent);
    fixture.detectChanges();
    httpMock.expectOne(`${TVMAZE_API_BASE}/shows/169?embed=episodes`).flush(DETAIL_PAYLOAD);
    fixture.detectChanges();

    fixture.componentInstance.selectedSeason.set(2);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Seven Thirty-Seven');
  });

  it('shows error state and retries detail load', () => {
    const fixture = TestBed.createComponent(ShowDetailPageComponent);
    fixture.detectChanges();
    httpMock
      .expectOne(`${TVMAZE_API_BASE}/shows/169?embed=episodes`)
      .flush('Not Found', { status: 404, statusText: 'Not Found' });
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Não foi possível carregar os detalhes');
    fixture.componentInstance.loadShow();
    httpMock.expectOne(`${TVMAZE_API_BASE}/shows/169?embed=episodes`).flush(DETAIL_PAYLOAD);
    fixture.detectChanges();

    expect(fixture.componentInstance.show()?.name).toBe('Breaking Bad');
  });
});
