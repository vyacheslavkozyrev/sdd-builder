/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { devProxy } from './dev-proxy.js';

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: devProxy(process.env),
  },
  // The UI tests render the whole step in jsdom. Under the load of the full workspace run some take longer than the
  // 5-second default, so the web tests get 20 seconds.
  test: {
    testTimeout: 20_000,
  },
});
