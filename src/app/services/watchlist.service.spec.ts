import { TestBed } from '@angular/core/testing';
import { TvMazeShow } from '../models/tv.models';
import {
  WATCHED_STORAGE_KEY,
  WATCHLIST_STORAGE_KEY,
  WatchlistService,
} from './watchlist.service';

function makeShow(id: number, name: string): TvMazeShow {
  return {
    id,
    name,
    genres: ['Drama', 'Sci-Fi'],
    status: 'Ended',
    premiered: '2017-12-01',
    ended: '2020-06-27',
    rating: { average: 8.8 },
    image: { medium: 'https://example.com/m.jpg', original: 'https://example.com/o.jpg' },
    summary: '<p>Sinopse</p>',
  };
}

describe('WatchlistService', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
  });

  it('adds and removes shows in watchlist and persists to localStorage', () => {
    const service = TestBed.inject(WatchlistService);
    const show = makeShow(10, 'Dark');

    expect(service.toggleWatchlist(show)).toBe(true);
    expect(service.isInWatchlist(10)).toBe(true);
    expect(service.watchlistCount()).toBe(1);
    expect(JSON.parse(localStorage.getItem(WATCHLIST_STORAGE_KEY) ?? '[]')).toHaveLength(1);

    expect(service.toggleWatchlist(show)).toBe(false);
    expect(service.watchlistCount()).toBe(0);
  });

  it('clears the watchlist completely', () => {
    const service = TestBed.inject(WatchlistService);
    service.toggleWatchlist(makeShow(1, 'A'));
    service.toggleWatchlist(makeShow(2, 'B'));
    service.clearWatchlist();
    expect(service.watchlistCount()).toBe(0);
  });

  it('toggles individual watched episodes and persists map', () => {
    const service = TestBed.inject(WatchlistService);
    service.toggleEpisodeWatched(10, 101);
    service.toggleEpisodeWatched(10, 102);

    expect(service.isEpisodeWatched(10, 101)).toBe(true);
    expect(service.totalWatchedEpisodes()).toBe(2);

    service.toggleEpisodeWatched(10, 101);
    expect(service.isEpisodeWatched(10, 101)).toBe(false);
    expect(service.totalWatchedEpisodes()).toBe(1);
    expect(JSON.parse(localStorage.getItem(WATCHED_STORAGE_KEY) ?? '{}')['10']).toEqual([102]);
  });

  it('marks and unmarks an entire season at once', () => {
    const service = TestBed.inject(WatchlistService);
    service.setSeasonWatched(5, [1, 2, 3], true);
    expect(service.getWatchedEpisodeIds(5)).toEqual([1, 2, 3]);

    service.setSeasonWatched(5, [1, 2, 3], false);
    expect(service.getWatchedEpisodeIds(5)).toEqual([]);
  });

  it('handles corrupted localStorage values without throwing', () => {
    localStorage.setItem(WATCHLIST_STORAGE_KEY, '{bad');
    localStorage.setItem(WATCHED_STORAGE_KEY, '[1,2]');

    const service = TestBed.inject(WatchlistService);
    expect(service.watchlist()).toEqual([]);
    expect(service.totalWatchedEpisodes()).toBe(0);
  });
});
