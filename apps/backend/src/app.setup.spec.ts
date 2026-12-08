import { resolveFrontendOrigin } from './app.setup.js';

describe('resolveFrontendOrigin', () => {
  it('defaults to the local Vite origin', () => {
    expect(resolveFrontendOrigin({})).toBe('http://localhost:5173');
  });

  it('reads FRONTEND_ORIGIN from the environment', () => {
    expect(
      resolveFrontendOrigin({ FRONTEND_ORIGIN: 'http://127.0.0.1:4173' }),
    ).toBe('http://127.0.0.1:4173');
  });
});
