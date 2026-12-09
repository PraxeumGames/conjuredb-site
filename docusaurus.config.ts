import {themes as prismThemes} from 'prism-react-renderer';
import type {Config} from '@docusaurus/types';
import type * as Preset from '@docusaurus/preset-classic';

// This runs in Node.js - Don't use client-side code here (browser APIs, JSX...)

const config: Config = {
  title: 'Conjure',
  tagline: 'Game infrastructure for small and mid-size studios.',
  favicon: 'img/favicon.svg',

  // .ico fallback for browsers that don't take an SVG favicon.
  headTags: [
    {tagName: 'link', attributes: {rel: 'icon', href: '/img/favicon.ico', sizes: '48x48'}},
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
          blogTitle: 'Conjure Engineering Articles',
          blogDescription: 'Engineering notes on game economies, client/server synchronization and game infrastructure.',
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
            {to: '/how-it-works', label: 'Compiler'},
            {to: '/architecture', label: 'Feature modules'},
            {to: '/data-layer', label: 'Data layer'},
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
              html: '<div class="cdb-footer-brand"><span class="cdb-footer-mark" aria-hidden="true"></span><span class="cdb-footer-word">Conjure</span><p>Game infrastructure for small and mid-size studios, built on .NET.</p></div>',
            },
          ],
        },
        {
          title: 'Product',
          items: [
            {label: 'Platform', to: '/platform'},
            {label: 'Demos', to: '/demos'},
            {label: 'Articles', to: '/articles'},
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
          title: 'Contact Mstislav',
          items: [
            {label: 'mstislav@conjuredb.com', href: 'mailto:mstislav@conjuredb.com'},
            {label: 'LinkedIn', href: 'https://www.linkedin.com/in/mstislav-pavlov/'},
            {label: 'Privacy', to: '/privacy'},
          ],
        },
        {
          title: 'Engineering',
          items: [
            {label: 'Compiler', to: '/how-it-works'},
            {label: 'Feature modules', to: '/architecture'},
            {label: 'Data layer', to: '/data-layer'},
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
