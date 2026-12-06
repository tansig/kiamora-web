import { TestBed } from '@angular/core/testing';

import { CONTENT_REPOSITORY } from '../content/content-adapter';
import { StaticContentRepository } from '../content/static-content.repository';
import { WhatsAppService } from './whatsapp';

describe('WhatsAppService', () => {
  let service: WhatsAppService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [{ provide: CONTENT_REPOSITORY, useClass: StaticContentRepository }],
    });
    service = TestBed.inject(WhatsAppService);
  });

  it('targets the business number over https wa.me', () => {
    const link = service.buildEnquiryLink();
    expect(link.startsWith('https://wa.me/918588809456?text=')).toBe(true);
  });

  it('URL-encodes the message', () => {
    const link = service.buildEnquiryLink();
    const query = link.split('?text=')[1]!;
    expect(() => decodeURIComponent(query)).not.toThrow();
    expect(decodeURIComponent(query)).toContain('Hello Kiamora');
  });

  it('includes design reference, name and selected colour in design enquiries', () => {
    const link = service.buildEnquiryLink({
      reference: 'KM-D-001',
      designName: 'Floral Halo Ring',
      goldColour: 'Rose Gold',
    });
    const message = decodeURIComponent(link.split('?text=')[1]!);
    expect(message).toContain('Floral Halo Ring');
    expect(message).toContain('KM-D-001');
    expect(message).toContain('Rose Gold');
  });

  it('supports catalogue-style topic requests', () => {
    const link = service.buildEnquiryLink({ topic: 'the Designs Delivered catalogue' });
    const message = decodeURIComponent(link.split('?text=')[1]!);
    expect(message).toContain('Designs Delivered catalogue');
  });
});
