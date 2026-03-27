import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import * as fs from 'fs';
import * as path from 'path';
import type { Plugin } from 'vite';

import { buildAssetIndex, buildFurnitureCatalog } from './shared/assets/build.ts';

function browserMockAssetsPlugin(): Plugin {
  const assetsDir = path.resolve(__dirname, 'public/assets');
  const distAssetsDir = path.resolve(__dirname, 'dist/assets');

  return {
    name: 'browser-mock-assets',
    configureServer(server) {
      const base = server.config.base.replace(/\/$/, '');

      server.middlewares.use(`${base}/assets/furniture-catalog.json`, (_req, res) => {
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify(buildFurnitureCatalog(assetsDir)));
      });
      server.middlewares.use(`${base}/assets/asset-index.json`, (_req, res) => {
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify(buildAssetIndex(assetsDir)));
      });
    },
    closeBundle() {
      fs.mkdirSync(distAssetsDir, { recursive: true });
      fs.writeFileSync(
        path.join(distAssetsDir, 'furniture-catalog.json'),
        JSON.stringify(buildFurnitureCatalog(assetsDir)),
      );
      fs.writeFileSync(
        path.join(distAssetsDir, 'asset-index.json'),
        JSON.stringify(buildAssetIndex(assetsDir)),
      );
    },
  };
}

export default defineConfig({
  plugins: [react(), browserMockAssetsPlugin()],
  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts'
  }
});
