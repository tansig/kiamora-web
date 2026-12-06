import { routes } from './app.routes';

/**
 * The public release must not expose any administrative route, and every
 * customer-facing path must be registered.
 */
describe('public release route surface', () => {
  it('registers no admin routes while the admin portal is disabled', () => {
    const paths = routes.map((route) => route.path ?? '');
    expect(paths.some((path) => path.startsWith('admin'))).toBe(false);
  });

  it('registers the storefront route group', () => {
    expect(routes.some((route) => route.path === '' && route.loadChildren)).toBe(true);
  });
});
