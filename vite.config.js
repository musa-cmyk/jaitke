import { defineConfig } from 'vite';
import { resolve } from 'node:path';
import { DASAR } from './src/konfigurasi.js';
const hal = p => resolve(import.meta.dirname, p);
export default defineConfig({ base: DASAR, build: { target: 'es2022', assetsInlineLimit: 0, modulePreload: { polyfill: false }, rollupOptions: { input: { beranda: hal('index.html'), katalog: hal('katalog/index.html'), kelola: hal('kelola/index.html'), panduan: hal('panduan/index.html') } } } });
