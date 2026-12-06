import { TestBed } from '@angular/core/testing';

import { StaticContentRepository } from './static-content.repository';
import { STATIC_SETTINGS } from './static-content.data';

describe('StaticContentRepository', () => {
  let repository: StaticContentRepository;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    repository = TestBed.inject(StaticContentRepository);
  });

  it('carries the business-confirmed WhatsApp number and kit tagline', () => {
    const settings = repository.getSettings();
    expect(settings.whatsappNumber).toBe('918588809456');
    expect(settings.tagline).toBe('Yours, By Design.');
  });

  it('makes no delivery-time promises anywhere in content', () => {
    const everything = JSON.stringify([
      repository.getSettings(),
      repository.getDesigns(),
      repository.getFaq(),
    ]);
    expect(everything).not.toContain('15–25');
    expect(everything).not.toContain('15-25');
  });

  it('never exposes a price in design content', () => {
    for (const design of repository.getDesigns()) {
      expect(design.priceLine).toBe('Price on consultation');
      expect(JSON.stringify(design)).not.toMatch(/₹|\b(?:rs\.?)\s?\d|\b\d{5,}\b/);
    }
  });

  it('resolves designs by slug with all three gold colours', () => {
    const design = repository.getDesignBySlug('floral-halo-ring');
    expect(design).toBeDefined();
    expect(design!.reference).toBe('KM-D-001');
    expect(design!.colours.map((c) => c.colour)).toEqual([
      'yellow_gold',
      'white_gold',
      'rose_gold',
    ]);
    expect(design!.colours.filter((c) => c.isDefault).length).toBe(1);
  });

  it('returns undefined for unknown slugs', () => {
    expect(repository.getDesignBySlug('nope')).toBeUndefined();
  });

  it('falls back to WhatsApp when release PDFs are absent', () => {
    // Generated flags are false in the repository (no real PDFs committed).
    const download = repository.getDownloadLink('catalogue');
    expect(download.href).toBeNull();
    expect(download.label).toContain('Designs Delivered');
  });

  it('keeps settings aligned with the approved brand name', () => {
    expect(STATIC_SETTINGS.brandName).toBe('Kiamora');
    expect(JSON.stringify(STATIC_SETTINGS)).not.toContain('DT');
  });
});
