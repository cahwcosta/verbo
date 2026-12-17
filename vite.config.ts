import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';

export default defineConfig(({ mode }) => {
  const apiUrl = loadEnv(mode, process.cwd()).VITE_API_URL;

  return {
    plugins: [
      react(),
      {
        name: 'preload-initial-collection',
        apply: 'build',
        transformIndexHtml() {
          if (!apiUrl) return;

          return [
            {
              tag: 'link',
              attrs: {
                rel: 'preload',
                as: 'fetch',
                crossorigin: 'anonymous',
                href: apiUrl.replace(/\/+$/, '') + '/ask',
              },
            },
          ];
        },
      },
    ],
    resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  };
});
