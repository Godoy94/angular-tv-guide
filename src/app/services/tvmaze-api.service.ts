import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { map, Observable } from 'rxjs';
import { TvMazeSearchResult, TvMazeShow } from '../models/tv.models';

export const TVMAZE_API_BASE = 'https://api.tvmaze.com';

@Injectable({ providedIn: 'root' })
export class TvMazeApiService {
  private readonly http = inject(HttpClient);

  getShows(page = 0): Observable<TvMazeShow[]> {
    const params = new HttpParams().set('page', String(page));
    return this.http.get<TvMazeShow[]>(`${TVMAZE_API_BASE}/shows`, { params });
  }

  searchShows(query: string): Observable<TvMazeShow[]> {
    const params = new HttpParams().set('q', query.trim());
    return this.http
      .get<TvMazeSearchResult[]>(`${TVMAZE_API_BASE}/search/shows`, { params })
      .pipe(map((results) => results.map((entry) => entry.show)));
  }

  getShowDetail(id: number): Observable<TvMazeShow> {
    const params = new HttpParams().set('embed', 'episodes');
    return this.http.get<TvMazeShow>(`${TVMAZE_API_BASE}/shows/${id}`, { params });
  }
}
