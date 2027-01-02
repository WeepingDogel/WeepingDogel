<script setup lang="ts">
import { PawPrint, ArrowUp, Palette, Menu, X, ArrowUpRight } from "@lucide/vue";
import themes from "~/data/themes.json";
const theme = ref(""),
  open = ref(false),
  up = ref(false);
const route = useRoute();
const year = ref(new Date().getFullYear());
const links = {
  Projects: "/#projects",
  About: "/#intro",
  Skills: "/#skills",
  Devices: "/#devices",
  Tools: "/tools/",
  Donate: "/donate/",
};
const section = useState("profile-section", () => "");
const bar = ref<HTMLElement>();
const fallbackProgress = ref(false);
function scroll() {
  const y = window.scrollY;
  up.value = y > 400;
  if (fallbackProgress.value && bar.value) {
    const range = document.documentElement.scrollHeight - innerHeight;
    bar.value.style.transform = `scaleX(${range ? Math.max(0, Math.min(1, y / range)) : 0})`;
  }
}
onMounted(() => {
  year.value = new Date().getFullYear();
  theme.value = document.documentElement.dataset.theme || "";
  fallbackProgress.value = !CSS.supports("animation-timeline:scroll()");
  scroll();
  window.addEventListener("scroll", scroll, { passive: true });
});
onUnmounted(() => window.removeEventListener("scroll", scroll));
function change() {
  const el = document.documentElement;
  if (theme.value) el.dataset.theme = theme.value;
  else delete el.dataset.theme;
  try {
    if (theme.value) localStorage.setItem("theme", theme.value);
    else localStorage.removeItem("theme");
  } catch {}
}
</script>
<template>
  <div id="top" @keydown.esc="open = false">
    <div
      v-if="route.path === '/'"
      ref="bar"
      class="read-progress"
      aria-hidden="true"
    ></div>
    <header>
      <div class="wrap flex items-center justify-between gap-3 h-18">
        <NuxtLink
          to="/"
          class="brand flex items-center gap-2"
          @click="open = false"
          ><PawPrint
            class="text-primary -rotate-12"
            :size="25"
          />WeepingDogel</NuxtLink
        >
        <nav id="navigation" :class="{ expanded: open }">
          <NuxtLink v-if="route.path !== '/'" to="/" @click="open = false"
            >Home</NuxtLink
          ><NuxtLink
            v-for="(url, name) of links"
            :key="name"
            :to="url"
            :class="{ current: section === url }"
            :aria-current="section === url ? 'location' : undefined"
            @click="open = false"
            >{{ name }}</NuxtLink
          ><a
            href="https://blog.weepingdogel.vip"
            target="_blank"
            rel="noopener"
            >Blog <ArrowUpRight :size="14"
          /></a>
        </nav>
        <div class="flex gap-1 items-center">
          <label
            class="btn btn-circle btn-ghost relative focus-within:outline"
            title="Theme"
            ><Palette :size="19" /><select
              class="select absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              v-model="theme"
              aria-label="Theme"
              @change="change"
            >
              <option v-for="(name, id) in themes" :key="id" :value="id">
                {{ name }}
              </option>
            </select></label
          ><button
            class="btn btn-circle btn-ghost lg:hidden"
            aria-controls="navigation"
            :aria-expanded="open"
            aria-label="Navigation"
            @click="open = !open"
          >
            <component :is="open ? X : Menu" :size="21" />
          </button>
        </div>
      </div>
    </header>
    <NuxtPage />
    <footer
      class="wrap flex flex-wrap items-center gap-5 py-9 text-sm text-base-content/70 border-t border-base-content/15"
    >
      <span>Built with ❤️ by WeepingDogel · Copyright © {{ year }}</span>
      <div class="flex gap-4 sm:ml-auto">
        <a href="https://github.com/WeepingDogel">GitHub</a
        ><a href="https://x.com/weepingdogel_me">X</a
        ><a href="mailto:weepingdogel@gmail.com">Email</a>
      </div>
    </footer>
    <a
      v-show="up"
      href="#top"
      aria-label="Scroll to top"
      class="btn btn-circle fixed right-4 bottom-5 z-10"
      ><ArrowUp :size="18"
    /></a>
  </div>
</template>
