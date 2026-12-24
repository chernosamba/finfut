import { defineConfig } from 'astro/config';
// SITE e BASE vêm do GitHub Pages. Com domínio próprio, basta trocar as duas variáveis.
export default defineConfig({ site: process.env.SITE || 'http://localhost:4321', base: process.env.BASE || '/', trailingSlash: 'always', build: { format: 'directory' }, devToolbar: { enabled: false } });
