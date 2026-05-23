import { defineConfig } from "vocs";

export default defineConfig({
  title: "Damba",
  description:
    "Schema-driven Express framework with auto-generated CRUD, behaviors, policies, queues, and realtime.",
  rootDir: ".",
  baseUrl: "/",
  ogImageUrl: "/og.png",

  // ---- Locales ----------------------------------------------------------
  // Vocs serves the default locale at `/` and each other locale at
  // `/<locale>`. Translated content lives under docs/pages/<locale>/.
  locales: {
    en: { label: "English" },
    fr: { label: "Français" },
    es: { label: "Español" },
    pt: { label: "Português" },
    zh: { label: "中文" },
  },

  // ---- Navigation -------------------------------------------------------
  topNav: [
    { text: "Docs", link: "/", match: "/" },
    { text: "Recipes", link: "/recipes/pagination" },
    { text: "Changelog", link: "/changelog" },
    {
      text: "v2.0.0",
      items: [
        {
          text: "npm",
          link: "https://www.npmjs.com/package/damba-v2",
        },
        {
          text: "Source",
          link: "https://github.com/bmarcella/Damba",
        },
        {
          text: "Starter",
          link: "https://github.com/bmarcella/damba-starter",
        },
      ],
    },
  ],

  socials: [
    {
      icon: "github",
      link: "https://github.com/bmarcella/Damba",
    },
  ],

  sidebar: [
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
  ],

  editLink: {
    pattern:
      "https://github.com/bmarcella/damba-doc/edit/main/docs/pages/:path",
    text: "Edit this page on GitHub",
  },

  theme: {
    accentColor: {
      light: "#3b82f6",
      dark: "#60a5fa",
    },
  },
});
