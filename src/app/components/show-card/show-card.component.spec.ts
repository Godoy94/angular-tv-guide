import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ShowCardComponent } from './show-card.component';

describe('ShowCardComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [ShowCardComponent],
      providers: [provideRouter([])],
    });
  });

  it('renders show title, stripped summary, and emits toggleSave', () => {
    const show = {
      id: 7,
      name: 'Silo',
      genres: ['Sci-Fi', 'Drama'],
      status: 'Running',
      premiered: '2023-05-05',
      ended: null,
      rating: { average: 8.3 },
      image: null,
      summary: '<p><b>Silo</b> subterrâneo.</p>',
    };
    const fixture = TestBed.createComponent(ShowCardComponent);
    fixture.componentRef.setInput('show', show);
    fixture.componentRef.setInput('saved', false);
    let emittedId: number | null = null;
    fixture.componentInstance.toggleSave.subscribe((s) => (emittedId = s.id));
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Silo subterrâneo.');
    expect(fixture.nativeElement.textContent).toContain('Em exibição');

    const btn: HTMLButtonElement = fixture.nativeElement.querySelector('button');
    btn.click();
    expect(emittedId).toBe(7);
  });

  it('renders poster fallback initials when show has no image', () => {
    const fixture = TestBed.createComponent(ShowCardComponent);
    fixture.componentRef.setInput('show', {
      id: 8,
      name: 'Lost',
      genres: [],
      status: 'Ended',
      premiered: null,
      ended: null,
      rating: { average: null },
      image: null,
      summary: null,
    });
    fixture.componentRef.setInput('saved', true);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.poster-fallback')?.textContent?.trim()).toBe('LO');
    expect(fixture.nativeElement.textContent).toContain('✓ Na lista');
    expect(fixture.nativeElement.textContent).toContain('Sinopse indisponível');
  });

  it('renders poster image when show has medium image', () => {
    const fixture = TestBed.createComponent(ShowCardComponent);
    fixture.componentRef.setInput('show', {
      id: 9,
      name: 'Dark',
      genres: ['Drama'],
      status: 'Ended',
      premiered: '2017-12-01',
      ended: null,
      rating: { average: 8.8 },
      image: { medium: 'https://example.com/dark.jpg', original: 'https://example.com/dark-o.jpg' },
      summary: '<p>Mistério</p>',
    });
    fixture.detectChanges();

    const img: HTMLImageElement | null = fixture.nativeElement.querySelector('img.poster');
    expect(img?.getAttribute('src')).toBe('https://example.com/dark.jpg');
  });
});
