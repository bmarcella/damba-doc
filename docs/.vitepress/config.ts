import { defineConfig } from "vitepress";

const sidebar = [
  {
    text: "Getting started",
    items: [
      { text: "Introduction", link: "/" },
      { text: "Installation", link: "/installation" },
      { text: "Quickstart", link: "/quickstart" },
    ],
  },
  {
    text: "Core concepts",
    items: [
      { text: "Services", link: "/concepts/services" },
      { text: "Routes", link: "/concepts/routes" },
      { text: "Database", link: "/concepts/database" },
      { text: "Policies", link: "/concepts/policies" },
      { text: "Sockets", link: "/concepts/sockets" },
      { text: "Queues", link: "/concepts/queues" },
    ],
  },
  {
    text: "Recipes",
    items: [
      { text: "Pagination", link: "/recipes/pagination" },
      { text: "Soft delete", link: "/recipes/soft-delete" },
      { text: "Multi-tenant queries", link: "/recipes/multi-tenant" },
      { text: "Socket room emit", link: "/recipes/socket-room-emit" },
      { text: "BullMQ worker", link: "/recipes/bullmq-worker" },
    ],
  },
  {
    text: "Reference",
    items: [
      { text: "Changelog", link: "/changelog" },
      {
        text: "GitHub repo",
        link: "https://github.com/bmarcella/Damba",
      },
      {
        text: "Starter template",
        link: "https://github.com/bmarcella/damba-starter",
      },
    ],
  },
];

const nav = [
  { text: "Docs", link: "/", activeMatch: "^/$" },
  { text: "Recipes", link: "/recipes/pagination" },
  { text: "Changelog", link: "/changelog" },
  {
    text: "v2.0.0",
    items: [
      { text: "npm", link: "https://www.npmjs.com/package/damba-v2" },
      { text: "Source", link: "https://github.com/bmarcella/Damba" },
      { text: "Starter", link: "https://github.com/bmarcella/damba-starter" },
    ],
  },
];

export default defineConfig({
  title: "Damba",
  description:
    "Schema-driven Express framework with auto-generated CRUD, behaviors, policies, queues, and realtime.",

  // ---- Locales ----------------------------------------------------------
  // VitePress: `root` is the default locale served at `/`; other locales
  // get prefixed routes (/fr, /es, /pt, /zh).
  locales: {
    root: {
      label: "English",
      lang: "en",
      themeConfig: { nav, sidebar },
    },
    fr: {
      label: "Français",
      lang: "fr",
      link: "/fr/",
      themeConfig: { nav, sidebar },
    },
    es: {
      label: "Español",
      lang: "es",
      link: "/es/",
      themeConfig: { nav, sidebar },
    },
    pt: {
      label: "Português",
      lang: "pt",
      link: "/pt/",
      themeConfig: { nav, sidebar },
    },
    zh: {
      label: "中文",
      lang: "zh",
      link: "/zh/",
      themeConfig: { nav, sidebar },
    },
  },

  themeConfig: {
    socialLinks: [
      { icon: "github", link: "https://github.com/bmarcella/Damba" },
    ],
    editLink: {
      pattern:
        "https://github.com/bmarcella/damba-doc/edit/main/docs/:path",
      text: "Edit this page on GitHub",
    },
    outline: { level: [2, 3] },
    footer: {
      message: "Released under the MIT License.",
      copyright: "Copyright © 2026 bmarcella",
    },
  },

  // Sub-folder safety: VitePress treats `.vitepress/cache` and `.vitepress/dist`
  // as build outputs. Leave them gitignored.
  srcDir: ".",
  cleanUrls: true,
  lastUpdated: true,
});
