import tailwindcss from "@tailwindcss/vite";
export default defineNuxtConfig({
  compatibilityDate: "2025-07-15",
  devtools: { enabled: false },
  css: ["@fontsource-variable/space-grotesk/index.css", "~/assets/site.css"],
  vite: { plugins: [tailwindcss()] },
  nitro: { prerender: { routes: ["/", "/tools/", "/donate/"] } },
  app: {
    head: {
      htmlAttrs: { lang: "en" },
      link: [{ rel: "icon", href: "/avatar.webp" }],
      script: [
        {
          innerHTML: `try{const t=localStorage.getItem('theme');if(t)document.documentElement.dataset.theme=t}catch{}`,
        },
      ],
    },
  },
});
