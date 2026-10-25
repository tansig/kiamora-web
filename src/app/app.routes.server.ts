import { RenderMode, ServerRoute } from '@angular/ssr';

// Hybrid rendering (UI_SPECS.md section 1):
// - public routes render on the server so catalogue data is crawlable,
// - protected admin routes render on the client only.
// Prerendering for stable policy/editorial pages is layered in at Milestone 3.
export const serverRoutes: ServerRoute[] = [
  { path: 'admin', renderMode: RenderMode.Client },
  { path: 'admin/**', renderMode: RenderMode.Client },
  { path: '**', renderMode: RenderMode.Server },
];
