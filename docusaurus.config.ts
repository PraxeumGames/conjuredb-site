import {themes as prismThemes} from 'prism-react-renderer';
import type {Config} from '@docusaurus/types';
import type * as Preset from '@docusaurus/preset-classic';

// This runs in Node.js - Don't use client-side code here (browser APIs, JSX...)

const config: Config = {
  title: 'Conjure',
  tagline: 'AOT Game-State Engine for .NET & Unity.',
  favicon: 'img/favicon.svg',

  // .ico fallback for browsers that don't take an SVG favicon + Google Fonts
  // (Bricolage Grotesque display + IBM Plex Sans body + IBM Plex Mono technical).
  headTags: [
    {tagName: 'link', attributes: {rel: 'icon', href: '/img/favicon.ico', sizes: '48x48'}},
    {tagName: 'link', attributes: {rel: 'preconnect', href: 'https://fonts.googleapis.com'}},
    {tagName: 'link', attributes: {rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: 'anonymous'}},
    {
      tagName: 'link',
      attributes: {
        rel: 'stylesheet',
        href: 'https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,600;12..96,700;12..96,800&family=IBM+Plex+Mono:wght@400;500;600&family=IBM+Plex+Sans:wght@400;500;600;700&display=swap',
      },
    },
  ],

  // Visit counter (GoatCounter: no cookies). count.js reports the first page load;
  // src/clientModules/goatcounter.ts reports in-site navigations.
  scripts: [
    {src: 'https://gc.zgo.at/count.js', async: true, 'data-goatcounter': 'https://conjuredb.goatcounter.com/count'},
  ],
  clientModules: ['./src/clientModules/goatcounter.ts'],

  future: {
    v4: true, // Improve compatibility with the upcoming Docusaurus v4
  },

  // Custom apex domain (see static/CNAME). The public URL is conjuredb.com.
  url: 'https://conjuredb.com',
  baseUrl: '/',
  organizationName: 'PraxeumGames',
  projectName: 'conjuredb-site',
  deploymentBranch: 'gh-pages',
  trailingSlash: false,

  onBrokenLinks: 'throw',

  markdown: {
    // 'detect' parses .md as CommonMark (safe for imported docs that contain
    // bare <T> / {..} in prose) and .mdx as MDX.
    format: 'detect',
    mermaid: true,
    hooks: {
      onBrokenMarkdownLinks: 'warn',
    },
  },
  themes: ['@docusaurus/theme-mermaid'],

  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
  },

  presets: [
    [
      'classic',
      {
        docs: {
          sidebarPath: './sidebars.ts',
          // No edit links: the source repo carries the internal codename, so we
          // do not expose it publicly.
        },
        blog: {
          path: 'articles',
          routeBasePath: 'articles',
          blogTitle: 'Engineering articles',
          blogDescription: 'Engineering notes on game economies, client/server state synchronization, and the Conjure AOT Game-State Engine.',
          blogSidebarCount: 0,
        },
        theme: {
          customCss: './src/css/custom.css',
        },
      } satisfies Preset.Options,
    ],
  ],

  themeConfig: {
    image: 'img/social-card.png',
    colorMode: {
      defaultMode: 'dark',
      respectPrefersColorScheme: false,
    },
    navbar: {
      title: 'Conjure',
      logo: {alt: 'Conjure', src: 'img/logo-light.svg', srcDark: 'img/logo.svg', width: 24, height: 24},
      items: [
        {to: '/tour', label: 'Tour', position: 'left'},
        {to: '/platform', label: 'Platform', position: 'left'},
        {to: '/demos', label: 'Demos', position: 'left'},
        {to: '/articles', label: 'Articles', position: 'left'},
        {
          type: 'docSidebar',
          sidebarId: 'docsSidebar',
          position: 'left',
          label: 'Docs',
        },
        {
          type: 'dropdown',
          label: 'Engineering',
          position: 'left',
          items: [
            {to: '/how-it-works', label: 'Under the hood'},
            {to: '/architecture', label: 'Feature modules'},
            {to: '/data-layer', label: 'Client runtime'},
          ],
        },
        // Call to action on every page; 'a^' never matches, so it is never styled as the active link.
        {to: '/#tech-demo', label: 'Get the tech demo', position: 'right', className: 'cdb-nav-cta', activeBaseRegex: 'a^'},
      ],
    },
    footer: {
      style: 'light',
      links: [
        {
          // Brand column: mark, wordmark and one line.
          items: [
            {
              html: '<div class="cdb-footer-brand"><span class="cdb-footer-mark" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22" fill="none"><path d="M2 6V2H6M18 2H22V6M2 18V22H6M18 22H22V18" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.35" stroke-linecap="square"/><polygon points="12,4.4 17.6,7.7 12,11 6.4,7.7" fill="var(--ifm-color-primary)"/><polygon points="5.8,9 11.2,12.2 11.2,19.1 5.8,15.9" fill="var(--ifm-color-primary-darker)"/><polygon points="18.2,9 12.8,12.2 12.8,19.1 18.2,15.9" fill="var(--cdb-server)"/></svg></span><span class="cdb-footer-word">Conjure</span><p>AOT Game-State Engine for .NET &amp; Unity. Define each rule once — client, sync, and self-hosted server.</p></div>',
            },
          ],
        },
        {
          title: 'Product',
          items: [
            {label: 'Interactive RPG Tour', to: '/tour'},
            {label: 'Platform', to: '/platform'},
            {label: 'Demos', to: '/demos'},
            {label: 'Articles', to: '/articles'},
            {label: 'Get the tech demo', to: '/#tech-demo'},
          ],
        },
        {
          title: 'Engineering',
          items: [
            {label: 'Under the hood', to: '/how-it-works'},
            {label: 'Feature modules', to: '/architecture'},
            {label: 'Client runtime', to: '/data-layer'},
          ],
        },
        {
          title: 'Docs',
          items: [
            {label: 'Getting Started', to: '/docs/getting-started'},
            {label: 'Query Language', to: '/docs/query-language/reference'},
            {label: 'Examples', to: '/docs/examples/leaderboard'},
          ],
        },
        {
          title: 'Contact',
          items: [
            {label: 'mstislav@conjuredb.com', href: 'mailto:mstislav@conjuredb.com'},
            {label: 'LinkedIn', href: 'https://www.linkedin.com/in/mstislav-pavlov/'},
            {label: 'Privacy', to: '/privacy'},
          ],
        },
      ],
      copyright: `© ${new Date().getFullYear()} Conjure`,
    },
    prism: {
      theme: prismThemes.oneLight,
      darkTheme: prismThemes.oneDark,
      additionalLanguages: ['csharp', 'bash', 'json', 'sql', 'diff', 'ebnf'],
    },
  } satisfies Preset.ThemeConfig,
};

export default config;
