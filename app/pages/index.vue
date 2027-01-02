<script setup lang="ts">
import {
  ArrowUpRight,
  ArrowDown,
  Mail,
  Send,
  AtSign,
  Images,
  Database,
  MessagesSquare,
  Gamepad2,
  Orbit,
  Terminal,
  Network,
  Server,
  PanelsTopLeft,
  BookOpen,
  Monitor,
  Smartphone,
} from "@lucide/vue";
import p from "~/data/profile.json";
function skillLogo(name: string) {
  return `/skills/${name.toLowerCase().replace(/[^a-z0-9]/g, "")}.svg`;
}
useHead({
  title: "WeepingDogel | Full-Stack Developer & Operations Engineer",
  meta: [
    {
      name: "description",
      content:
        "WeepingDogel — Full-Stack Developer, Operations Engineer, and Arch/NixOS Linux enthusiast. Explore projects, skills, tools, and GitHub stats.",
    },
    {
      name: "keywords",
      content:
        "WeepingDogel, developer, operations engineer, full-stack, CI/CD, Arch Linux, NixOS, Python, Vue.js, FastAPI",
    },
    {
      name: "author",
      content: "WeepingDogel",
    },
    {
      property: "og:title",
      content: "WeepingDogel | Full-Stack Developer & Operations Engineer",
    },
    {
      property: "og:description",
      content:
        "Full-Stack Developer, Operations Engineer, and Linux enthusiast. Explore my projects, skills, and tools.",
    },
    {
      property: "og:type",
      content: "website",
    },
    {
      property: "og:url",
      content: "https://profile.weepingdogel.vip/",
    },
    {
      property: "og:image",
      content:
        "https://www.gravatar.com/avatar/89324749a6b918c319554298ed4fae42093f22b1a0c4e552af1ef39915647d59?s=736&d=retro",
    },
    {
      name: "twitter:card",
      content: "summary",
    },
    {
      name: "twitter:title",
      content: "WeepingDogel | Full-Stack Developer & Operations Engineer",
    },
    {
      name: "twitter:description",
      content:
        "Full-Stack Developer, Operations Engineer, and Linux enthusiast. Explore my projects, skills, and tools.",
    },
  ],
});
const icons = [
  Images,
  Database,
  MessagesSquare,
  Gamepad2,
  Orbit,
  Terminal,
  Network,
  Server,
  PanelsTopLeft,
  BookOpen,
];
const group = ref("Personal");
const home = ref<HTMLElement>();
const paused = ref(false);
const section = useState("profile-section", () => "");
let spy: IntersectionObserver | undefined;
function observeSections() {
  spy?.disconnect();
  if (!home.value) return;
  // Track a narrow reading line below the sticky header, including on short screens.
  const line = Math.max(82, Math.round(innerHeight * 0.23));
  spy = new IntersectionObserver(
    (entries) => {
      for (const e of entries)
        if (e.isIntersecting) section.value = "/#" + e.target.id;
    },
    {
      rootMargin: `-${line}px 0px -${Math.max(0, innerHeight - line - 2)}px 0px`,
    },
  );
  home.value
    .querySelectorAll(":scope > section")
    .forEach((s) => spy!.observe(s));
}
let motion: { revert: () => void } | undefined;
onMounted(async () => {
  observeSections();
  window.addEventListener("resize", observeSections, { passive: true });
  const [{ gsap }, { attachDepth, revealSections }] = await Promise.all([
    import("gsap"),
    import("~/lib/homeMotion"),
  ]);
  const root = home.value;
  if (!root) return;
  gsap.config({ autoSleep: 12 });
  const portrait = root.querySelector<HTMLElement>(".portrait")!;
  motion = gsap
    .matchMedia()
    .add(
      "(prefers-reduced-motion:no-preference) and (hover:hover) and (pointer:fine) and (min-width:761px)",
      () => attachDepth(portrait, gsap),
      root,
    )
    .add(
      "(prefers-reduced-motion: no-preference)",
      () => {
        const disconnect = revealSections(root);
        if (
          !portrait.classList.contains("still") &&
          portrait.getBoundingClientRect().bottom > 72
        )
          gsap.from(".orbit-hover", {
            rotation: -19,
            scale: 0.88,
            duration: 1.1,
            ease: "power3.out",
            clearProps: "transform",
          });
        gsap.from(".enter", {
          y: 14,
          opacity: 0.65,
          duration: 0.55,
          stagger: 0.065,
          ease: "power3.out",
          clearProps: "transform,opacity",
        });
        const stop = watch(
          group,
          (_, __, onCleanup) => {
            const cards = Array.from(
              home.value?.querySelectorAll<HTMLElement>(".repo") ?? [],
            ).filter((card) => !card.hidden && card.offsetWidth);
            if (!cards?.length) return;
            const tween = gsap.from(cards, {
              y: 12,
              opacity: 0.45,
              duration: 0.33,
              stagger: 0.045,
              overwrite: true,
              clearProps: "transform,opacity",
            });
            onCleanup(() => tween.revert());
          },
          { flush: "post" },
        );
        return () => {
          stop();
          disconnect();
        };
      },
      home.value,
    );
});
onBeforeUnmount(() => {
  spy?.disconnect();
  window.removeEventListener("resize", observeSections);
  section.value = "";
  motion?.revert();
});
const failed = ref<string[]>([]);
</script>
<template>
  <main ref="home" class="wrap">
    <section id="hero" class="mast">
      <div class="copy">
        <div class="enter kicker">
          <i></i>INFP-T · Arch / NixOS · Full-Stack &amp; Ops
        </div>
        <ProfileName :paused="paused" />
        <p class="enter alias">狗子 · Goz</p>
        <p class="enter bio">{{ p.bio }}</p>
        <div class="enter flex flex-wrap items-center gap-3 mt-7">
          <a class="btn btn-primary px-5" href="https://github.com/WeepingDogel"
            ><svg
              viewBox="0 0 24 24"
              width="18"
              fill="currentColor"
              aria-hidden="true"
            >
              <path
                d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"
              ></path></svg
            >GitHub<ArrowUpRight :size="16" /></a
          ><a class="btn btn-ghost border-base-content/20 px-5" href="#projects"
            >My Projects <ArrowDown :size="16"
          /></a>
        </div>
        <div class="enter socials">
          <a
            v-for="(a, i) in p.social"
            :key="a.url"
            :href="a.url"
            :rel="i === 3 ? 'me' : 'noopener'"
            target="_blank"
            ><component
              :is="[Send, Mail, ArrowUpRight, AtSign][i]"
              :size="15"
            />{{ a.label }}</a
          >
        </div>
      </div>
      <OrbitPortrait v-model:paused="paused" />
    </section>
    <section id="projects" class="block-section">
      <div class="flex items-center flex-wrap justify-between gap-5 mb-7">
        <h2 class="heading">My Projects</h2>
        <div class="flex gap-1 rounded-xl bg-base-200 p-1">
          <button
            v-for="g in ['Personal', 'Collaborations']"
            :key="g"
            class="btn btn-sm rounded-lg"
            :class="
              group === g
                ? 'bg-base-100 border-base-content/15'
                : 'btn-ghost text-base-content/70'
            "
            :aria-pressed="group === g"
            @click="group = g"
          >
            {{ g }}
          </button>
        </div>
      </div>
      <div class="grid sm:grid-cols-2 gap-4" aria-live="polite">
        <a
          v-for="(item, i) in p.projects"
          v-show="item.group === group"
          :key="item.url"
          :href="item.url"
          target="_blank"
          rel="noopener"
          class="repo card card-border"
          :class="{ 'sm:col-span-2': i % 5 === 4 }"
          ><div class="card-body">
            <div class="flex items-center gap-3">
              <div class="glyph"><component :is="icons[i]" :size="21" /></div>
              <h3 class="card-title">{{ item.name }}</h3>
              <ArrowUpRight class="out" :size="20" />
            </div>
            <p>{{ item.desc }}</p>
            <div class="flex items-center gap-4 mt-2 font-mono text-xs">
              <span v-for="tag in item.tags" :key="tag">{{ tag }}</span><img
                class="ml-auto"
                v-if="!failed.includes(item.stars)"
                :src="item.stars"
                loading="lazy"
                height="20"
                alt="stars"
                @error="failed.push(item.stars)"
              /><span class="sr-only">View on GitHub →</span>
            </div>
          </div></a
        >
      </div>
    </section>
    <section class="block-section split" id="intro">
      <h2 class="heading">My Intro</h2>
      <div>
        <p class="text-lg leading-relaxed">{{ p.intro }}</p>
        <div class="grid md:grid-cols-2 gap-3 mt-6 text-sm">
          <a
            v-for="a in p.contacts"
            :key="a.url"
            :href="a.url"
            class="inline-flex gap-1 items-center"
            >{{ a.label }} <ArrowUpRight :size="15"
          /></a>
        </div>
      </div>
    </section>
    <section class="block-section split" id="skills">
      <h2 class="heading">Skills &amp; Tools</h2>
      <div>
        <ul class="flex flex-wrap gap-2 mb-6" aria-label="Technologies">
          <li
            v-for="s in p.tech"
            :key="s"
            class="inline-flex items-center gap-2 bg-base-200 px-3 py-2 rounded-lg text-sm"
          >
            <img
              :src="skillLogo(s)"
              alt=""
              loading="lazy"
              class="skill-icon"
              width="22"
              height="22"
            />{{ s }}
          </li>
        </ul>
        <div
          v-for="(items, name) in p.skills"
          :key="name"
          class="spec skill-group"
        >
          <strong>{{ name }}</strong>
          <ul class="grid grid-cols-2 sm:grid-cols-3 gap-x-3 gap-y-4">
            <li
              v-for="item in items"
              :key="item"
              class="flex items-center gap-2 text-sm"
            >
              <img
                :src="skillLogo(item)"
                alt=""
                loading="lazy"
                class="skill-icon"
                width="28"
                height="28"
              />{{ item }}
            </li>
          </ul>
        </div>
      </div>
    </section>
    <section class="block-section split" id="devices">
      <h2 class="heading">My Devices</h2>
      <div>
        <h3><Smartphone />Mobile</h3>
        <p class="my-5">{{ p.mobile.join(" · ") }}</p>
        <h3 class="mt-8 mb-3"><Monitor />Computers</h3>
        <div class="spec" v-for="(items, name) in p.computers" :key="name">
          <strong>{{ name }}</strong>
          <p>{{ items.join(" · ") }}</p>
        </div>
      </div>
    </section>
    <section class="block-section" id="gh-stats">
      <h2 class="heading mb-8">GitHub Stats</h2>
      <div class="grid sm:grid-cols-2 gap-4">
        <a
          v-for="s in p.stats"
          :key="s.src"
          :href="
            failed.includes(s.src) ? 'https://github.com/WeepingDogel' : s.src
          "
          class="rounded-xl bg-base-200 p-2 grid place-items-center first:sm:col-span-2"
          ><span v-if="failed.includes(s.src)">{{ s.alt }} ↗</span
          ><img v-else v-bind="s" loading="lazy" @error="failed.push(s.src)"
        /></a>
      </div>
      <img
        class="mt-6 mx-auto max-h-20"
        src="https://count.getloli.com/@:WeepingDogel?theme=moebooru"
        alt="views"
        @error="($event.target as HTMLImageElement).hidden = true"
        loading="lazy"
      />
    </section>
  </main>
</template>
