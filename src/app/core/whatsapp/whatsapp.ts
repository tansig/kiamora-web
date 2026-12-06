import { Injectable, inject } from '@angular/core';

import { CONTENT_REPOSITORY } from '../content/content-adapter';

export interface EnquiryContext {
  /** Design reference, e.g. KM-D-001 — included when set. */
  reference?: string;
  designName?: string;
  goldColour?: string;
  /** Free context line, e.g. "the Designs Delivered catalogue". */
  topic?: string;
}

/**
 * Builds click-to-chat links for the business WhatsApp number.
 * No payment, cart or checkout concept ever flows through here — enquiries only.
 */
@Injectable({ providedIn: 'root' })
export class WhatsAppService {
  private readonly content = inject(CONTENT_REPOSITORY);

  buildEnquiryLink(context: EnquiryContext = {}): string {
    const settings = this.content.getSettings();
    const lines: string[] = [];

    if (context.designName && context.reference) {
      lines.push(`Hello Kiamora! I am interested in customising the ${context.designName} (${context.reference}).`);
    } else if (context.designName) {
      lines.push(`Hello Kiamora! I am interested in the ${context.designName}.`);
    } else if (context.topic) {
      lines.push(`Hello Kiamora! I would like to receive ${context.topic}.`);
    } else {
      lines.push(settings.whatsappDefaultMessage);
    }

    if (context.goldColour) {
      lines.push(`Preferred gold colour: ${context.goldColour}.`);
    }

    lines.push('Please share the details and the quotation process.');

    return `https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(lines.join('\n'))}`;
  }
}
