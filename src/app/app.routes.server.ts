import { RenderMode, ServerRoute } from '@angular/ssr';

import { RELEASE_CONFIG } from './core/config/release-config';
import { STATIC_DESIGNS } from './core/content/static-content.data';

// Public static release: every route is prerendered so GitHub Pages serves real
// HTML for each deep link. Admin routes stay client-rendered and remain
// available for the future re-enable of the administrative portal.
export const serverRoutes: ServerRoute[] = [
  ...(RELEASE_CONFIG.adminEnabled
    ? ([
        { path: 'admin', renderMode: RenderMode.Client },
        { path: 'admin/**', renderMode: RenderMode.Client },
      ] as ServerRoute[])
    : []),
  {
    path: 'designs/:slug',
    renderMode: RenderMode.Prerender,
    getPrerenderParams: async () => STATIC_DESIGNS.map((design) => ({ slug: design.slug })),
  },
  { path: '**', renderMode: RenderMode.Prerender },
];
