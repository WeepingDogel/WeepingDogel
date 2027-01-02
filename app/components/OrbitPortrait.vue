<script setup lang="ts">
const frame = ref<HTMLElement>();
const paused = defineModel<boolean>("paused", { required: true });
const visible = ref(false);
let dispose: () => void;
onMounted(() => {
  const el = frame.value!;
  let inView = false;
  try {
    paused.value = localStorage.getItem("pause-orbit") === "1";
  } catch {}
  const sync = () => {
    visible.value = inView && !document.hidden;
  };
  const observer = new IntersectionObserver(
    ([entry]) => {
      inView = !!entry?.isIntersecting;
      sync();
    },
    { rootMargin: "-72px 0px 0px" },
  );
  observer.observe(el);
  document.addEventListener("visibilitychange", sync);
  dispose = () => {
    observer.disconnect();
    document.removeEventListener("visibilitychange", sync);
  };
});
onBeforeUnmount(() => dispose?.());
function toggle() {
  const next = !paused.value;
  paused.value = next;
  try {
    localStorage.setItem("pause-orbit", next ? "1" : "0");
  } catch {}
}
</script>
<template>
  <div
    class="portrait"
    ref="frame"
    :class="{ running: visible && !paused, still: paused }"
  >
    <div class="depth">
      <div class="sky" aria-hidden="true"><div class="halo ambient"></div></div>
      <div class="orbit" aria-hidden="true">
        <div class="orbit-hover">
          <svg class="star-track ambient" viewBox="0 0 440 440" fill="none">
            <circle
              cx="220"
              cy="220"
              r="184"
              stroke="currentColor"
              stroke-dasharray="2 6"
              opacity=".58"
            />
            <circle cx="220" cy="36" r="4" fill="var(--color-secondary)" />
            <circle cx="90" cy="350" r="5" fill="currentColor" />
            <path
              d="M38 166 76 101 148 62M337 380 381 345 410 281"
              stroke="currentColor"
              opacity=".45"
            />
            <g fill="currentColor">
              <circle cx="76" cy="101" r="4" />
              <circle cx="148" cy="62" r="3" />
              <circle cx="381" cy="345" r="4" />
              <circle cx="337" cy="380" r="2" />
            </g>
          </svg>
          <svg
            class="star-track inner ambient"
            viewBox="0 0 440 440"
            fill="none"
          >
            <circle
              cx="220"
              cy="220"
              r="162"
              stroke="currentColor"
              opacity=".35"
            />
            <g transform="rotate(-34 220 220)">
              <ellipse
                cx="220"
                cy="220"
                rx="215"
                ry="109"
                stroke="currentColor"
                opacity=".65"
              />
              <circle cx="435" cy="220" r="5" fill="var(--color-secondary)" />
              <circle cx="5" cy="220" r="3" fill="currentColor" />
            </g>
          </svg>
        </div>
      </div>
      <div class="face">
        <div class="float ambient">
          <img
            src="/avatar.webp"
            width="736"
            height="736"
            alt="WeepingDogel Gravatar"
            fetchpriority="high"
          />
        </div>
      </div>
      <div class="starlight" aria-hidden="true">
        <i v-for="n in 3" :key="n" class="twinkle ambient"></i
        ><i class="meteor ambient"></i>
      </div>
    </div>
    <button
      class="orbit-control btn btn-circle btn-ghost btn-sm"
      :aria-label="paused ? 'Play hero motion' : 'Pause hero motion'"
      :title="paused ? 'Play hero motion' : 'Pause hero motion'"
      @click="toggle"
    >
      <svg
        width="14"
        height="14"
        viewBox="0 0 16 16"
        fill="currentColor"
        aria-hidden="true"
      >
        <path :d="paused ? 'M4 2L14 8 4 14Z' : 'M3 2H6V14H3ZM10 2H13V14H10Z'" />
      </svg>
    </button>
  </div>
</template>
<style scoped>
.depth,
.sky,
.halo,
.orbit,
.orbit-hover,
.star-track,
.starlight {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}
.depth {
  display: grid;
  place-items: center;
}
.halo {
  background:
    radial-gradient(currentColor 1px, transparent 1.4px) center/23px 23px,
    radial-gradient(closest-side, currentColor, transparent);
  mask-image: radial-gradient(ellipse, black 35%, transparent 71%);
  opacity: 0.32;
  transform: scale(1.15);
}
.face {
  position: relative;
  width: 68%;
  pointer-events: none;
}
img {
  border-radius: 50%;
  box-shadow: 0 20px 65px #27174433;
}
.twinkle {
  position: absolute;
  display: block;
  width: 5%;
  aspect-ratio: 1;
  clip-path: polygon(
    50% 0,
    62% 38%,
    100% 50%,
    62% 62%,
    50% 100%,
    38% 62%,
    0 50%,
    38% 38%
  );
  background: currentColor;
  top: 15%;
  left: 81%;
}
.twinkle:nth-child(2) {
  top: 78%;
  left: 12%;
  width: 4%;
  --tempo: 5.6s;
  --offset: -2s;
  color: var(--color-secondary);
}
.twinkle:nth-child(3) {
  top: 63%;
  left: 92%;
  width: 3.5%;
  --tempo: 3.6s;
  --offset: -1s;
}
.meteor {
  position: absolute;
  top: 2%;
  left: 68%;
  width: 19%;
  height: 2px;
  border-radius: 100%;
  background: linear-gradient(90deg, var(--color-secondary), transparent);
  opacity: 0;
}
.orbit-control {
  position: absolute;
  bottom: 0;
  right: 0;
  color: var(--muted);
}
@keyframes turn {
  to {
    transform: rotate(360deg);
  }
}
@keyframes suspend {
  50% {
    transform: translateY(-6px);
  }
}
@keyframes pulse {
  from {
    opacity: 0.21;
  }
  to {
    opacity: 0.43;
  }
}
@keyframes shimmer {
  0%,
  100% {
    opacity: 0.5;
    transform: scale(0.76);
  }
  50% {
    opacity: 1;
    transform: scale(1.1);
  }
}
@keyframes shoot {
  0%,
  93% {
    opacity: 0;
    transform: rotate(-31deg) translateX(0);
  }
  94% {
    opacity: 0.9;
  }
  98%,
  100% {
    opacity: 0;
    transform: rotate(-31deg) translateX(-350%);
  }
}
@media (prefers-reduced-motion: no-preference) {
  .star-track {
    animation: turn 90s linear infinite;
  }
  .inner {
    animation: turn 60s linear infinite reverse;
  }
  .float {
    animation: suspend 6s ease-in-out infinite;
  }
  .halo {
    animation: pulse 4s ease-in-out infinite alternate;
  }
  .twinkle {
    animation: shimmer var(--tempo, 4.8s) var(--offset, 0s) ease-in-out infinite;
  }
  .meteor {
    animation: shoot 22s -14s linear infinite;
  }
  .portrait:not(.running) .ambient {
    animation-play-state: paused;
  }
  @media (hover: hover) and (pointer: fine) {
    img,
    .orbit-hover,
    .sky,
    .starlight {
      transition:
        scale 0.45s ease,
        opacity 0.4s ease;
    }
    .running:hover img {
      scale: 1.035;
    }
    .running:hover .orbit-hover {
      scale: 1.045;
    }
    .sky,
    .starlight {
      opacity: 0.83;
    }
    .running:hover .sky,
    .running:hover .starlight {
      opacity: 1;
    }
  }
  @media (max-width: 760px) {
    .inner,
    .halo,
    .twinkle:nth-child(n + 2),
    .meteor {
      animation: none;
    }
    .meteor {
      display: none;
    }
  }
}
@media (prefers-reduced-motion: reduce) {
  .orbit-control {
    display: none;
  }
}
</style>
