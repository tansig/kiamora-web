import { ChangeDetectionStrategy, Component } from '@angular/core';

/**
 * Milestone 1 homepage placeholder. The database-driven editorial homepage
 * (carousel, category discovery, featured products, consultation panel) is
 * delivered in Milestone 3 behind typed repositories.
 */
@Component({
  selector: 'km-home',
  imports: [],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeComponent {
  protected readonly upcoming = [
    { title: 'Editorial carousel', detail: 'Database-driven slides with desktop/mobile imagery' },
    { title: 'Category discovery', detail: 'Image-led navigation into the catalogue' },
    { title: 'Signature collection', detail: 'Editorial split with a single call to action' },
    { title: 'Private consultation', detail: 'WhatsApp conversion with prefilled enquiry' },
  ] as const;
}
