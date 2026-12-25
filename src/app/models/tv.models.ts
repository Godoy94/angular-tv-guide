export interface TvMazeImage {
  medium: string;
  original: string;
}

export interface TvMazeEpisode {
  id: number;
  name: string;
  season: number;
  number: number | null;
  airdate: string;
  runtime: number | null;
  rating: { average: number | null };
  summary: string | null;
}

export interface TvMazeShow {
  id: number;
  name: string;
  genres: string[];
  status: string;
  premiered: string | null;
  ended: string | null;
  rating: { average: number | null };
  image: TvMazeImage | null;
  summary: string | null;
  network?: { name: string } | null;
  webChannel?: { name: string } | null;
  schedule?: { time: string; days: string[] };
  _embedded?: {
    episodes?: TvMazeEpisode[];
  };
}

export interface TvMazeSearchResult {
  score: number;
  show: TvMazeShow;
}

export interface WatchlistEntry {
  id: number;
  name: string;
  image: string | null;
  rating: number | null;
  status: string;
  genres: string[];
  addedAt: string;
}

export interface SeasonGroup {
  season: number;
  episodes: TvMazeEpisode[];
}

export function stripHtml(html: string | null | undefined): string {
  if (!html) return '';
  return html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

export function translateStatus(status: string): string {
  switch (status) {
    case 'Running':
      return 'Em exibição';
    case 'Ended':
      return 'Finalizada';
    case 'To Be Determined':
      return 'A definir';
    case 'In Development':
      return 'Em produção';
    default:
      return status || 'Indefinido';
  }
}

export function groupEpisodesBySeason(episodes: TvMazeEpisode[]): SeasonGroup[] {
  const map = new Map<number, TvMazeEpisode[]>();
  for (const ep of episodes) {
    const list = map.get(ep.season) ?? [];
    list.push(ep);
    map.set(ep.season, list);
  }
  return Array.from(map.entries())
    .sort(([a], [b]) => a - b)
    .map(([season, list]) => ({
      season,
      episodes: list.sort((a, b) => (a.number ?? 0) - (b.number ?? 0)),
    }));
}
