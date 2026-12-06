import { ApplicationConfig, ErrorHandler, provideBrowserGlobalErrorListeners } from '@angular/core';
import {
  provideRouter,
  TitleStrategy,
  withComponentInputBinding,
  withInMemoryScrolling,
} from '@angular/router';

import { routes } from './app.routes';
import { CONTENT_REPOSITORY } from './core/content/content-adapter';
import { StaticContentRepository } from './core/content/static-content.repository';
import { GlobalErrorHandler } from './core/errors/global-error.handler';
import { KiamoraTitleStrategy } from './core/seo/kiamora-title-strategy';
import { provideSupabaseClient } from './core/supabase/supabase-client';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(
      routes,
      withComponentInputBinding(),
      withInMemoryScrolling({ scrollPositionRestoration: 'enabled', anchorScrolling: 'enabled' }),
    ),
    // Launch release: version-controlled content. Swap this provider for the
    // Supabase-backed repository when the live catalogue ships — no UI changes.
    { provide: CONTENT_REPOSITORY, useClass: StaticContentRepository },
    provideSupabaseClient(),
    { provide: ErrorHandler, useClass: GlobalErrorHandler },
    { provide: TitleStrategy, useExisting: KiamoraTitleStrategy },
  ],
};
