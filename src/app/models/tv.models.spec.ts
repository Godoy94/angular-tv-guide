import {
  TvMazeEpisode,
  groupEpisodesBySeason,
  stripHtml,
  translateStatus,
} from './tv.models';

describe('tv.models helpers', () => {
  it('strips HTML tags and decodes common entities safely', () => {
    expect(stripHtml('<p><b>Dark</b> &amp; &quot;Time&quot;</p>')).toBe('Dark & "Time"');
    expect(stripHtml(null)).toBe('');
  });

  it('translates TVmaze status values to Portuguese', () => {
    expect(translateStatus('Running')).toBe('Em exibição');
    expect(translateStatus('Ended')).toBe('Finalizada');
    expect(translateStatus('To Be Determined')).toBe('A definir');
    expect(translateStatus('Custom')).toBe('Custom');
  });

  it('groups and sorts episodes by season and episode number', () => {
    const episodes: TvMazeEpisode[] = [
      { id: 3, name: 'S2E1', season: 2, number: 1, airdate: '2020-01-01', runtime: 50, rating: { average: 8 }, summary: null },
      { id: 2, name: 'S1E2', season: 1, number: 2, airdate: '2019-01-08', runtime: 45, rating: { average: 7.5 }, summary: null },
      { id: 1, name: 'S1E1', season: 1, number: 1, airdate: '2019-01-01', runtime: 45, rating: { average: 8.2 }, summary: null },
    ];
    const groups = groupEpisodesBySeason(episodes);
    expect(groups).toHaveLength(2);
    expect(groups[0].season).toBe(1);
    expect(groups[0].episodes.map((e) => e.id)).toEqual([1, 2]);
    expect(groups[1].season).toBe(2);
  });
});
