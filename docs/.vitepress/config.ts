import { defineConfig } from "vitepress";

// ---- English ----------------------------------------------------------
const sidebarEn = [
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
      { text: "GitHub repo", link: "https://github.com/bmarcella/Damba" },
      { text: "Starter template", link: "https://github.com/bmarcella/damba-starter" },
    ],
  },
];

const navEn = [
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

// ---- French -----------------------------------------------------------
const sidebarFr = [
  {
    text: "Démarrage",
    items: [
      { text: "Introduction", link: "/fr/" },
      { text: "Installation", link: "/fr/installation" },
      { text: "Démarrage rapide", link: "/fr/quickstart" },
    ],
  },
  {
    text: "Concepts de base",
    items: [
      { text: "Services", link: "/fr/concepts/services" },
      { text: "Routes", link: "/fr/concepts/routes" },
      { text: "Base de données", link: "/fr/concepts/database" },
      { text: "Politiques", link: "/fr/concepts/policies" },
      { text: "Sockets", link: "/fr/concepts/sockets" },
      { text: "Files d'attente", link: "/fr/concepts/queues" },
    ],
  },
  {
    text: "Recettes",
    items: [
      { text: "Pagination", link: "/fr/recipes/pagination" },
      { text: "Soft delete", link: "/fr/recipes/soft-delete" },
      { text: "Requêtes multi-tenant", link: "/fr/recipes/multi-tenant" },
      { text: "Émission dans une room socket", link: "/fr/recipes/socket-room-emit" },
      { text: "Worker BullMQ", link: "/fr/recipes/bullmq-worker" },
    ],
  },
  {
    text: "Référence",
    items: [
      { text: "Changelog", link: "/fr/changelog" },
      { text: "Dépôt GitHub", link: "https://github.com/bmarcella/Damba" },
      { text: "Modèle starter", link: "https://github.com/bmarcella/damba-starter" },
    ],
  },
];

const navFr = [
  { text: "Docs", link: "/fr/", activeMatch: "^/fr/$" },
  { text: "Recettes", link: "/fr/recipes/pagination" },
  { text: "Changelog", link: "/fr/changelog" },
  {
    text: "v2.0.0",
    items: [
      { text: "npm", link: "https://www.npmjs.com/package/damba-v2" },
      { text: "Source", link: "https://github.com/bmarcella/Damba" },
      { text: "Starter", link: "https://github.com/bmarcella/damba-starter" },
    ],
  },
];

// ---- Other locales — share the English sidebar/nav until translated --
const sidebarShared = sidebarEn;
const navShared = navEn;

export default defineConfig({
  title: "Damba",
  description:
    "Schema-driven Express framework with auto-generated CRUD, behaviors, policies, queues, and realtime.",

  locales: {
    root: {
      label: "English",
      lang: "en",
      themeConfig: { nav: navEn, sidebar: sidebarEn },
    },
    fr: {
      label: "Français",
      lang: "fr",
      link: "/fr/",
      themeConfig: { nav: navFr, sidebar: sidebarFr },
    },
    es: {
      label: "Español",
      lang: "es",
      link: "/es/",
      themeConfig: { nav: navShared, sidebar: sidebarShared },
    },
    pt: {
      label: "Português",
      lang: "pt",
      link: "/pt/",
      themeConfig: { nav: navShared, sidebar: sidebarShared },
    },
    zh: {
      label: "中文",
      lang: "zh",
      link: "/zh/",
      themeConfig: { nav: navShared, sidebar: sidebarShared },
    },
  },

  themeConfig: {
    socialLinks: [{ icon: "github", link: "https://github.com/bmarcella/Damba" }],
    editLink: {
      pattern: "https://github.com/bmarcella/damba-doc/edit/main/docs/:path",
      text: "Edit this page on GitHub",
    },
    outline: { level: [2, 3] },
    footer: {
      message: "Released under the MIT License.",
      copyright: "Copyright © 2026 bmarcella",
    },
  },

  srcDir: ".",
  cleanUrls: true,
  lastUpdated: false,
});
