import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnDestroy,
  effect,
  inject,
  input,
  signal,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { PLATFORM_ID } from '@angular/core';
import { RouterLink } from '@angular/router';

import { WhatsAppService } from '../../../../core/whatsapp/whatsapp';

interface CarouselSlide {
  eyebrow: string;
  heading: string;
  supportingText: string | null;
  imagePath: string;
  imageAlt: string;
  primaryCtaLabel: string;
  primaryCtaUrl: string;
  secondaryCtaLabel: string | null;
  secondaryCtaUrl: string | null;
}

const AUTOPLAY_MS = 6000;
const SWIPE_THRESHOLD_PX = 40;

/**
 * Full-width homepage carousel (UI_SPECS §4): arrows, dots, keyboard arrows,
 * touch swipe, autoplay at six seconds pausing on hover, focus, page
 * invisibility and reduced motion. The first slide is LCP-prioritised; later
 * slides are lazy-loaded.
 */
@Component({
  selector: 'km-hero-carousel',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section
      class="carousel"
      role="region"
      aria-roledescription="carousel"
      aria-label="Featured Kiamora designs"
      (keydown)="onKeydown($event)"
      (mouseenter)="hovering.set(true)"
      (mouseleave)="hovering.set(false)"
      (focusin)="hovering.set(true)"
      (focusout)="hovering.set(false)"
      (pointerdown)="onPointerDown($event)"
      (pointerup)="onPointerUp($event)"
      tabindex="0"
    >
      @for (slide of slides(); track slide.imagePath; let i = $index) {
        <div
          class="slide"
          [class.slide--active]="i === current()"
          role="group"
          aria-roledescription="slide"
          [attr.aria-label]="i + 1 + ' of ' + slides().length"
          [attr.aria-hidden]="i !== current()"
          [attr.inert]="i !== current() ? '' : null"
        >
          <img
            class="slide-image"
            [src]="slide.imagePath"
            [alt]="slide.imageAlt"
            [attr.fetchpriority]="i === 0 ? 'high' : null"
            [attr.loading]="i === 0 ? 'eager' : 'lazy'"
            decoding="async"
          />
          <div class="scrim" aria-hidden="true"></div>
          <div class="copy" [class.copy--right]="i % 2 === 1">
            <p class="eyebrow">{{ slide.eyebrow }}</p>
            <h2 class="heading">{{ slide.heading }}</h2>
            @if (slide.supportingText; as support) {
              <p class="support">{{ support }}</p>
            }
            <div class="actions">
              @if (slide.primaryCtaUrl === 'whatsapp') {
                <a class="cta cta--primary" [href]="whatsappLink" target="_blank" rel="noopener">
                  {{ slide.primaryCtaLabel }}
                </a>
              } @else {
                <a class="cta cta--primary" [routerLink]="slide.primaryCtaUrl">
                  {{ slide.primaryCtaLabel }}
                </a>
              }
              @if (slide.secondaryCtaLabel && slide.secondaryCtaUrl) {
                @if (slide.secondaryCtaUrl === 'whatsapp') {
                  <a
                    class="cta cta--secondary"
                    [href]="whatsappLink"
                    target="_blank"
                    rel="noopener"
                  >
                    {{ slide.secondaryCtaLabel }}
                  </a>
                } @else {
                  <a class="cta cta--secondary" [routerLink]="slide.secondaryCtaUrl">
                    {{ slide.secondaryCtaLabel }}
                  </a>
                }
              }
            </div>
          </div>
        </div>
      }

      <button
        type="button"
        class="arrow arrow--prev"
        (click)="go(-1)"
        aria-label="Previous slide"
      >
        <span aria-hidden="true">‹</span>
      </button>
      <button type="button" class="arrow arrow--next" (click)="go(1)" aria-label="Next slide">
        <span aria-hidden="true">›</span>
      </button>

      <div class="dots" role="tablist" aria-label="Choose slide">
        @for (slide of slides(); track $index; let i = $index) {
          <button
            type="button"
            role="tab"
            class="dot"
            [class.dot--active]="i === current()"
            [attr.aria-selected]="i === current()"
            [attr.aria-label]="'Go to slide ' + (i + 1)"
            (click)="goTo(i)"
          ></button>
        }
      </div>
    </section>
  `,
  styles: `
    .carousel {
      position: relative;
      height: clamp(520px, 72vh, 720px);
      overflow: hidden;
      background: var(--km-espresso-950);
      outline-offset: -2px;
    }

    .slide {
      position: absolute;
      inset: 0;
      opacity: 0;
      transition: opacity 0.6s ease;
      pointer-events: none;

      &.slide--active {
        opacity: 1;
        pointer-events: auto;
      }
    }

    .slide-image {
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: center;
    }

    .scrim {
      position: absolute;
      inset: 0;
      // Deliberate overlay keeps copy readable regardless of the photo (WCAG AA).
      background: linear-gradient(
        90deg,
        rgba(36, 23, 18, 0.78) 0%,
        rgba(36, 23, 18, 0.45) 55%,
        rgba(36, 23, 18, 0.15) 100%
      );
    }

    .copy {
      position: absolute;
      inset: 0;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: flex-start;
      padding: 24px;
      max-width: 640px;
      color: var(--km-ivory-50);

      &.copy--right {
        align-items: flex-start;
        margin-left: auto;
        padding-left: 24px;
        padding-right: 48px;
        text-align: left;
        background: linear-gradient(
          270deg,
          rgba(36, 23, 18, 0.75) 0%,
          rgba(36, 23, 18, 0.4) 60%,
          rgba(36, 23, 18, 0.1) 100%
        );
      }
    }

    .eyebrow {
      font-size: 12px;
      letter-spacing: 0.24em;
      text-transform: uppercase;
      color: var(--km-gold-300);
      margin: 0 0 12px;
    }

    .heading {
      font-size: clamp(38px, 6vw, 60px);
      margin: 0 0 16px;
      color: var(--km-ivory-50);
    }

    .support {
      font-size: 16px;
      color: rgba(251, 248, 241, 0.88);
      margin: 0 0 24px;
    }

    .actions {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
    }

    .cta {
      display: inline-flex;
      align-items: center;
      min-height: var(--km-tap-target);
      padding: 0 22px;
      border-radius: var(--km-radius-storefront);
      text-decoration: none;
      font-size: 13px;
      letter-spacing: 0.1em;
      text-transform: uppercase;

      &.cta--primary {
        background: var(--km-ivory-50);
        color: var(--km-espresso-950);

        &:hover {
          background: var(--km-champagne-100);
        }
      }

      &.cta--secondary {
        border: 1px solid rgba(251, 248, 241, 0.85);
        color: var(--km-ivory-50);

        &:hover {
          background: rgba(251, 248, 241, 0.16);
        }
      }
    }

    .arrow {
      position: absolute;
      top: 50%;
      transform: translateY(-50%);
      z-index: 5;
      width: var(--km-tap-target);
      height: var(--km-tap-target);
      display: flex;
      align-items: center;
      justify-content: center;
      background: rgba(36, 23, 18, 0.55);
      border: none;
      border-radius: 50%;
      color: var(--km-ivory-50);
      font-size: 26px;
      cursor: pointer;

      &:hover {
        background: rgba(36, 23, 18, 0.8);
      }

      &.arrow--prev {
        left: 12px;
      }

      &.arrow--next {
        right: 12px;
      }
    }

    .dots {
      position: absolute;
      bottom: 18px;
      left: 50%;
      transform: translateX(-50%);
      z-index: 5;
      display: flex;
      gap: 10px;
    }

    .dot {
      width: 14px;
      height: 14px;
      padding: 0;
      border-radius: 50%;
      border: 1px solid rgba(251, 248, 241, 0.9);
      background: transparent;
      cursor: pointer;

      &.dot--active {
        background: var(--km-gold-300);
      }
    }
  `,
})
export class HeroCarouselComponent implements OnDestroy {
  private readonly whatsapp = inject(WhatsAppService);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);

  readonly slides = input.required<CarouselSlide[]>();

  protected readonly current = signal(0);
  protected readonly hovering = signal(false);
  protected readonly whatsappLink = this.whatsapp.buildEnquiryLink();

  private timer: ReturnType<typeof setTimeout> | null = null;
  private pointerStartX: number | null = null;
  private reducedMotion = false;

  constructor() {
    if (isPlatformBrowser(this.platformId)) {
      this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      const onVisibility = () => {
        if (document.hidden) {
          this.stopTimer();
        } else {
          this.scheduleNext();
        }
      };
      document.addEventListener('visibilitychange', onVisibility);

      this.destroyRef.onDestroy(() => {
        document.removeEventListener('visibilitychange', onVisibility);
        this.stopTimer();
      });

      effect(() => {
        if (this.autoplayAllowed()) {
          this.scheduleNext();
        } else {
          this.stopTimer();
        }
      });
    }
  }

  private autoplayAllowed(): boolean {
    return !this.reducedMotion && !this.hovering() && this.slides().length > 1;
  }

  private scheduleNext(): void {
    this.stopTimer();
    if (!this.autoplayAllowed()) {
      return;
    }
    this.timer = setTimeout(() => {
      this.go(1);
      this.scheduleNext();
    }, AUTOPLAY_MS);
  }

  private stopTimer(): void {
    if (this.timer !== null) {
      clearTimeout(this.timer);
      this.timer = null;
    }
  }

  protected go(delta: number): void {
    const total = this.slides().length;
    if (total === 0) {
      return;
    }
    this.current.set((this.current() + delta + total) % total);
  }

  protected goTo(index: number): void {
    this.current.set(index);
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (event.key === 'ArrowLeft') {
      this.go(-1);
      event.preventDefault();
    } else if (event.key === 'ArrowRight') {
      this.go(1);
      event.preventDefault();
    }
  }

  protected onPointerDown(event: PointerEvent): void {
    this.pointerStartX = event.clientX;
  }

  protected onPointerUp(event: PointerEvent): void {
    if (this.pointerStartX === null) {
      return;
    }
    const delta = event.clientX - this.pointerStartX;
    this.pointerStartX = null;
    if (Math.abs(delta) >= SWIPE_THRESHOLD_PX) {
      this.go(delta < 0 ? 1 : -1);
    }
  }

  ngOnDestroy(): void {
    this.stopTimer();
  }
}
