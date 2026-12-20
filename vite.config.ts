import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs/promises';
import path from 'path';
import { defineConfig, type Plugin } from 'vite';

function funmediaSeoPrerenderPlugin(): Plugin {
  let outDir = 'dist';

  return {
    name: 'funmedia-seo-prerender',
    apply: 'build',
    configResolved(config) {
      outDir = config.build.outDir || 'dist';
    },
    async closeBundle() {
      const distDir = path.resolve(import.meta.dirname, outDir);
      const indexPath = path.join(distDir, 'index.html');
      let templateHtml: string;
      try {
        templateHtml = await fs.readFile(indexPath, 'utf-8');
      } catch {
        return;
      }

      const { buildSitemapXml, getNotFoundRouteSpec, getPrerenderRoutes, injectSeoIntoHtml } =
        await import('./src/utils/seoPrerender.ts');

      const gscVerification = process.env.VITE_GSC_VERIFICATION;
      const routes = getPrerenderRoutes();

      await Promise.all(
        routes.map(async (route) => {
          const rendered = injectSeoIntoHtml(templateHtml, route, gscVerification);
          if (route.routePath === '/') {
            await fs.writeFile(indexPath, rendered, 'utf-8');
            return;
          }
          const relativeDir = route.routePath.replace(/^\/+|\/+$/g, '');
          const targetDir = path.join(distDir, relativeDir);
          await fs.mkdir(targetDir, { recursive: true });
          await fs.writeFile(path.join(targetDir, 'index.html'), rendered, 'utf-8');
        }),
      );

      const notFoundHtml = injectSeoIntoHtml(
        templateHtml,
        getNotFoundRouteSpec(),
        gscVerification,
      );
      await fs.writeFile(path.join(distDir, '404.html'), notFoundHtml, 'utf-8');
      await fs.writeFile(path.join(distDir, 'sitemap.xml'), buildSitemapXml(), 'utf-8');
      console.log(
        `[seo-prerender] Generated ${routes.length} route HTML files, 404.html, and sitemap.xml`,
      );
    },
  };
}

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss(), funmediaSeoPrerenderPlugin()],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules/react-dom') || id.includes('node_modules/react-router')) {
              return 'react-vendor';
            }
            if (id.includes('node_modules/motion')) {
              return 'motion-vendor';
            }
            return undefined;
          },
        },
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
