import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { TVMAZE_API_BASE, TvMazeApiService } from './tvmaze-api.service';

describe('TvMazeApiService', () => {
  let service: TvMazeApiService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(TvMazeApiService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('fetches paginated shows list', () => {
    let result: unknown;
    service.getShows(0).subscribe((data) => (result = data));

    const req = httpMock.expectOne(`${TVMAZE_API_BASE}/shows?page=0`);
    expect(req.request.method).toBe('GET');
    req.flush([{ id: 1, name: 'Under the Dome' }]);
    expect(result).toEqual([{ id: 1, name: 'Under the Dome' }]);
  });

  it('searches shows and unwraps search results', () => {
    let result: unknown;
    service.searchShows('  Dark ').subscribe((data) => (result = data));

    const req = httpMock.expectOne(`${TVMAZE_API_BASE}/search/shows?q=Dark`);
    req.flush([{ score: 0.9, show: { id: 17861, name: 'Dark' } }]);
    expect(result).toEqual([{ id: 17861, name: 'Dark' }]);
  });

  it('fetches show details with embedded episodes', () => {
    let result: unknown;
    service.getShowDetail(169).subscribe((data) => (result = data));

    const req = httpMock.expectOne(`${TVMAZE_API_BASE}/shows/169?embed=episodes`);
    req.flush({ id: 169, name: 'Breaking Bad', _embedded: { episodes: [] } });
    expect(result).toEqual({ id: 169, name: 'Breaking Bad', _embedded: { episodes: [] } });
  });

  it('propagates API errors', () => {
    let failed = false;
    service.getShows(0).subscribe({ error: () => (failed = true) });
    httpMock
      .expectOne(`${TVMAZE_API_BASE}/shows?page=0`)
      .flush('Error', { status: 500, statusText: 'Server Error' });
    expect(failed).toBe(true);
  });
});
