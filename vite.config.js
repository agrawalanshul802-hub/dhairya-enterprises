import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

function cleanRouteRewrites() {
  const middleware = (req, _res, next) => {
    const [pathname, qs] = (req.url || '').split('?');
    const suffix = qs ? `?${qs}` : '';
    if (pathname === '/track' || pathname === '/track/') {
      req.url = `/track.html${suffix}`;
    } else if (pathname === '/owner' || pathname === '/owner/') {
      req.url = `/owner.html${suffix}`;
    }
    next();
  };

  return {
    name: 'dhairya-clean-route-rewrites',
    configureServer(server) {
      server.middlewares.use(middleware);
    },
    configurePreviewServer(server) {
      server.middlewares.use(middleware);
    }
  };
}

export default defineConfig({
  plugins: [react(), cleanRouteRewrites()],
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        owner: resolve(__dirname, 'owner.html'),
        track: resolve(__dirname, 'track.html')
      }
    }
  }
});
