import path from 'path';
import { fileURLToPath } from 'url';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default defineConfig(async ({ mode }) => {
    const env = loadEnv(mode, '.', '');
    const plugins: any[] = [
      react(),
      tailwindcss(),
    ];

    if (mode === 'production' && !process.env.VERCEL) {
      const Prerenderer = (await import('@prerenderer/rollup-plugin')).default;
      const PuppeteerRenderer = (await import('@prerenderer/renderer-puppeteer')).default;
      plugins.push(
        Prerenderer({
          renderer: new PuppeteerRenderer(),
          //@ts-ignore
          staticDir: path.join(__dirname, 'dist'),
          routes: [
            '/',
            '/creative-projects',
            '/projects/smart-ai-trading-journal',
            '/projects/smart-restaurant',
            '/projects/depthflow',
            '/projects/employee-management'
          ]
        })
      );
    }

    return {
      server: {
        port: 3000,
        host: '0.0.0.0',
      },
      plugins,
      define: {
        'process.env.API_KEY': JSON.stringify(env.GEMINI_API_KEY),
        'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY)
      },
      build: {
        rollupOptions: {
          output: {
            manualChunks: {
              'three-vendor': ['three', '@react-three/fiber', '@react-three/drei'],
              'motion-vendor': ['gsap', 'lenis', 'motion'],
            },
          },
        },
      },
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        }
      }
    };
});
