import { defineConfig } from 'vite';
import path from 'path';
import fs from 'fs';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
  },
  resolve: {
    alias: {
      'ag-grid-community/styles/ag-grid.css': path.resolve(__dirname, 'node_modules/ag-grid-community/styles/ag-grid.css'),
      'ag-grid-community/styles/ag-theme-quartz.css': path.resolve(__dirname, 'node_modules/ag-grid-community/styles/ag-theme-quartz.css'),
    },
  },
  esbuild: {
    // Treat .js files in src as JSX so Vite can parse them before plugin transforms
    loader: 'jsx',
    include: /src\/.*\.js$/,
    exclude: [],
  },
  optimizeDeps: {
    entries: ['index.html'],
    esbuildOptions: {
      plugins: [
        {
          name: 'vite-src-jsx-loader',
          setup(build) {
            const srcDir = path.resolve(__dirname, 'src') + path.sep;
            build.onLoad({ filter: /\.js$/ }, (args) => {
              if (args.path.startsWith(srcDir)) {
                return {
                  contents: fs.readFileSync(args.path, 'utf8'),
                  loader: 'jsx',
                };
              }
              return null;
            });
          },
        },
      ],
    },
  },
  // Leave dependency pre-bundling loaders as default to avoid breaking CJS packages
});


