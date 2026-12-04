/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import type { Plugin } from 'vite'

// Content-Security-Policy len pre produkčný build (GitHub Pages nevie posielať hlavičky).
const csp: Plugin = {
  name: 'najomko-csp',
  apply: 'build',
  transformIndexHtml: (html) =>
    html.replace(
      '<meta charset="UTF-8" />',
      `<meta charset="UTF-8" />
    <meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self'; manifest-src 'self'; base-uri 'self'; form-action 'none'; object-src 'none'" />
    <meta name="referrer" content="strict-origin-when-cross-origin" />`,
    ),
}

// base = názov repozitára na GitHub Pages (https://<účet>.github.io/najomko/)
export default defineConfig({
  base: process.env.VITE_BASE ?? '/najomko/',
  plugins: [react(), tailwindcss(), csp],
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
})
