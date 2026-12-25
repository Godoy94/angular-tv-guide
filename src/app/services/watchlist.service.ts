import { Injectable, computed, signal } from '@angular/core';
import { TvMazeShow, WatchlistEntry } from '../models/tv.models';

export const WATCHLIST_STORAGE_KEY = 'tv-guide:watchlist:v1';
export const WATCHED_STORAGE_KEY = 'tv-guide:watched-episodes:v1';

type WatchedMap = Record<string, number[]>;

@Injectable({ providedIn: 'root' })
export class WatchlistService {
  private readonly watchlistSignal = signal<WatchlistEntry[]>(this.readWatchlist());
  private readonly watchedMapSignal = signal<WatchedMap>(this.readWatchedMap());

  readonly watchlist = this.watchlistSignal.asReadonly();
  readonly watchlistCount = computed(() => this.watchlistSignal().length);

  readonly totalWatchedEpisodes = computed(() => {
    const map = this.watchedMapSignal();
    return Object.values(map).reduce((sum, ids) => sum + ids.length, 0);
  });

  isInWatchlist(showId: number): boolean {
    return this.watchlistSignal().some((item) => item.id === showId);
  }

  toggleWatchlist(show: TvMazeShow): boolean {
    if (this.isInWatchlist(show.id)) {
      this.removeFromWatchlist(show.id);
      return false;
    }
    const entry: WatchlistEntry = {
      id: show.id,
      name: show.name,
      image: show.image?.medium ?? null,
      rating: show.rating.average,
      status: show.status,
      genres: show.genres.slice(0, 3),
      addedAt: new Date().toISOString(),
    };
    const updated = [entry, ...this.watchlistSignal()];
    this.watchlistSignal.set(updated);
    this.writeStorage(WATCHLIST_STORAGE_KEY, updated);
    return true;
  }

  removeFromWatchlist(showId: number): void {
    const updated = this.watchlistSignal().filter((item) => item.id !== showId);
    this.watchlistSignal.set(updated);
    this.writeStorage(WATCHLIST_STORAGE_KEY, updated);
  }

  clearWatchlist(): void {
    this.watchlistSignal.set([]);
    this.writeStorage(WATCHLIST_STORAGE_KEY, []);
  }

  getWatchedEpisodeIds(showId: number): number[] {
    return this.watchedMapSignal()[String(showId)] ?? [];
  }

  isEpisodeWatched(showId: number, episodeId: number): boolean {
    return this.getWatchedEpisodeIds(showId).includes(episodeId);
  }

  toggleEpisodeWatched(showId: number, episodeId: number): void {
    const key = String(showId);
    const current = this.getWatchedEpisodeIds(showId);
    const exists = current.includes(episodeId);
    const nextList = exists
      ? current.filter((id) => id !== episodeId)
      : [...current, episodeId];

    const nextMap: WatchedMap = { ...this.watchedMapSignal(), [key]: nextList };
    this.watchedMapSignal.set(nextMap);
    this.writeStorage(WATCHED_STORAGE_KEY, nextMap);
  }

  setSeasonWatched(showId: number, episodeIds: number[], watched: boolean): void {
    const key = String(showId);
    const current = new Set(this.getWatchedEpisodeIds(showId));
    for (const id of episodeIds) {
      if (watched) {
        current.add(id);
      } else {
        current.delete(id);
      }
    }
    const nextMap: WatchedMap = { ...this.watchedMapSignal(), [key]: Array.from(current) };
    this.watchedMapSignal.set(nextMap);
    this.writeStorage(WATCHED_STORAGE_KEY, nextMap);
  }

  private readWatchlist(): WatchlistEntry[] {
    try {
      const raw = globalThis.localStorage?.getItem(WATCHLIST_STORAGE_KEY);
      if (!raw) return [];
      const parsed: unknown = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as WatchlistEntry[]) : [];
    } catch {
      return [];
    }
  }

  private readWatchedMap(): WatchedMap {
    try {
      const raw = globalThis.localStorage?.getItem(WATCHED_STORAGE_KEY);
      if (!raw) return {};
      const parsed: unknown = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        return parsed as WatchedMap;
      }
      return {};
    } catch {
      return {};
    }
  }

  private writeStorage(key: string, value: unknown): void {
    try {
      globalThis.localStorage?.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore storage errors
    }
  }
}
