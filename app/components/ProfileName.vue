<script setup lang="ts">
const props = defineProps<{ paused: boolean }>();
const name = "WeepingDogel";
const title = ref<HTMLHeadingElement>();
const visible = ref(false),
  entering = ref(false);
let first = true;
let dispose: () => void;
onMounted(() => {
  let inView = false;
  const sync = () => {
    visible.value = inView && !document.hidden;
    if (first) {
      first = false;
      entering.value = visible.value && !props.paused;
    } else if (!visible.value) entering.value = false;
  };
  const observer = new IntersectionObserver(
    ([entry]) => {
      inView = !!entry?.isIntersecting;
      sync();
    },
    { rootMargin: "-65px 0px 0px" },
  );
  observer.observe(title.value!);
  document.addEventListener("visibilitychange", sync);
  dispose = () => {
    observer.disconnect();
    document.removeEventListener("visibilitychange", sync);
  };
});
watch(
  () => props.paused,
  () => (entering.value = false),
);
onBeforeUnmount(() => dispose?.());
</script>
<template>
  <h1
    ref="title"
    class="wordmark"
    :class="{ live: visible && !props.paused, entering }"
    :aria-label="name"
  >
    <span aria-hidden="true" class="glyphs"
      ><span
        v-for="(letter, i) in name"
        :key="i"
        class="letter"
        :class="{ accent: i >= 7 }"
        :style="{ '--i': i }"
        >{{ letter }}</span
      ></span
    ><span class="gleam" aria-hidden="true" :data-name="name"></span>
  </h1>
</template>
<style scoped>
.wordmark {
  position: relative;
  width: max-content;
  white-space: nowrap;
  font-kerning: none;
  font-variant-ligatures: none;
}
.letter {
  display: inline-block;
}
.accent {
  color: var(--color-primary);
}
.gleam {
  position: absolute;
  inset: 0;
  pointer-events: none;
  user-select: none;
  display: none;
}
@media (prefers-reduced-motion: no-preference) {
  .entering .letter {
    animation: arrive 0.48s cubic-bezier(0.2, 0.8, 0.24, 1)
      calc(var(--i) * 38ms) backwards;
  }
  .live .gleam {
    display: block;
  }
  .gleam::before {
    content: attr(data-name);
    display: block;
    color: var(--color-secondary);
    animation: sweep 14s linear 1.15s infinite;
    opacity: 0;
  }
  .gleam::after {
    content: "";
    position: absolute;
    top: 4%;
    left: 99%;
    width: 0.23em;
    height: 0.23em;
    background: var(--color-secondary);
    clip-path: polygon(
      50% 0,
      61% 39%,
      100% 50%,
      61% 61%,
      50% 100%,
      39% 61%,
      0 50%,
      39% 39%
    );
    animation: spark 14s ease-out 1.15s infinite;
    opacity: 0;
  }
  @keyframes arrive {
    from {
      opacity: 0.42;
      transform: translateY(0.17em);
    }
    to {
      opacity: 1;
      transform: none;
    }
  }
  @keyframes sweep {
    0% {
      opacity: 0;
      clip-path: polygon(-15% 0, -4% 0, -10% 100%, -21% 100%);
    }
    1.6%,
    7.8% {
      opacity: 0.85;
    }
    9.5%,
    100% {
      opacity: 0;
      clip-path: polygon(110% 0, 121% 0, 115% 100%, 104% 100%);
    }
  }
  @keyframes spark {
    0%,
    7% {
      opacity: 0;
      transform: scale(0.2) rotate(-35deg);
    }
    8.6% {
      opacity: 1;
      transform: scale(1.15) rotate(0);
    }
    12%,
    100% {
      opacity: 0;
      transform: scale(0.2) rotate(50deg);
    }
  }
}
</style>
