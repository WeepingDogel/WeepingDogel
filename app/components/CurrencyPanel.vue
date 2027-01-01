<script setup lang="ts">
import { ArrowLeftRight, RefreshCw } from "@lucide/vue";
import { historyFor, currencies, cryptoIds } from "~/lib/rates.mjs";
const props = defineProps<{ active: boolean }>();
const groups = {
  "Fiat currencies": Object.entries(currencies).filter(
    ([k]) => !(k in cryptoIds),
  ),
  Cryptocurrencies: Object.entries(currencies).filter(([k]) => k in cryptoIds),
};
const from = ref("USD"),
  to = ref("EUR"),
  amount = ref<number | string>(1),
  period = ref(30),
  retry = ref(0);
const hasCrypto = computed(() =>
  [from.value, to.value].some((c) => c in cryptoIds),
);
const hasFiat = computed(() =>
  [from.value, to.value].some((c) => c !== "USD" && !(c in cryptoIds)),
);
const quotes = shallowRef<{ date: string; value: number }[]>([]),
  loading = ref(false),
  failure = ref(false),
  cursor = ref<number | null>(null);
function swap() {
  [from.value, to.value] = [to.value, from.value];
}
watch(
  [() => props.active, from, to, retry],
  async (_, __, cleanup) => {
    if (!props.active) return;
    const controller = new AbortController();
    let stale = false;
    const timer = setTimeout(() => controller.abort(), 14000);
    cleanup(() => {
      stale = true;
      clearTimeout(timer);
      controller.abort();
    });
    loading.value = true;
    failure.value = false;
    quotes.value = [];
    cursor.value = null;
    try {
      const data = await historyFor(from.value, to.value, controller.signal);
      if (!stale) quotes.value = data;
    } catch {
      if (!stale) failure.value = true;
    } finally {
      clearTimeout(timer);
      if (!stale) loading.value = false;
    }
  },
  { immediate: true },
);
const latest = computed(() => quotes.value.at(-1));
const format = (v: number) =>
  new Intl.NumberFormat("en-US", { maximumSignificantDigits: 8 }).format(v);
const result = computed(() =>
  latest.value &&
  amount.value !== "" &&
  Number.isFinite(Number(amount.value) * latest.value.value)
    ? format(Number(amount.value) * latest.value.value)
    : "",
);
const series = computed(() => {
  const end = Date.parse(latest.value?.date ?? "");
  const data = quotes.value.filter(
    (q) => end - Date.parse(q.date) <= period.value * 86400000,
  );
  const values = data.map((q) => q.value),
    lo = Math.min(...values),
    hi = Math.max(...values),
    start = Date.parse(data[0]?.date ?? "");
  return data.map((q) => ({
    ...q,
    x: 8 + (584 * (Date.parse(q.date) - start)) / (end - start || 1),
    y: hi === lo ? 90 : 164 - (148 * (q.value - lo)) / (hi - lo),
  }));
});
const ticks = computed(() => {
  const values = series.value.map((p) => p.value);
  const min = Math.min(...values),
    max = Math.max(...values);
  return max === min ? [min] : [max, (min + max) / 2, min];
});
const line = computed(() =>
  series.value.map(({ x, y }, i) => `${i ? "L" : "M"}${x},${y}`).join(" "),
);
const change = computed(
  () => ((latest.value?.value ?? 0) / series.value[0]!.value - 1) * 100,
);
const point = computed(
  () =>
    series.value[cursor.value ?? series.value.length - 1] ??
    series.value.at(-1),
);
watch(period, () => (cursor.value = null));
function inspect(e: PointerEvent) {
  const rect = (e.currentTarget as SVGElement).getBoundingClientRect();
  const x = ((e.clientX - rect.left) * 600) / rect.width;
  cursor.value = series.value.reduce(
    (best, p, i) =>
      Math.abs(p.x - x) < Math.abs(series.value[best]!.x - x) ? i : best,
    0,
  );
}
function step(delta: number) {
  const last = series.value.length - 1;
  cursor.value = Math.max(0, Math.min(last, (cursor.value ?? last) + delta));
}
</script>
<template>
  <section id="currency" class="tool-panel space-y-6">
    <h2 class="font-bold text-xl">Currency Conversion</h2>
    <div class="grid items-end gap-2 sm:grid-cols-[1fr_auto_1fr]">
      <div class="min-w-0">
        <label class="text-sm font-semibold" for="currency-from">From</label
        ><select id="currency-from" class="select w-full my-2" v-model="from">
          <optgroup v-for="(list, title) in groups" :key="title" :label="title">
            <option v-for="[id, label] in list" :key="id" :value="id">
              {{ label }}
            </option>
          </optgroup></select
        ><input
          class="input w-full tabular-nums"
          aria-label="Amount"
          type="number"
          step="any"
          v-model="amount"
          id="currency-amount"
        />
      </div>
      <button
        class="btn btn-circle justify-self-center sm:mb-6"
        @click="swap"
        aria-label="Swap currencies"
      >
        <ArrowLeftRight class="rotate-90 sm:rotate-0" :size="17" />
      </button>
      <div class="min-w-0">
        <label class="text-sm font-semibold" for="currency-to">To</label
        ><select id="currency-to" class="select w-full my-2" v-model="to">
          <optgroup v-for="(list, title) in groups" :key="title" :label="title">
            <option v-for="[id, label] in list" :key="id" :value="id">
              {{ label }}
            </option>
          </optgroup></select
        ><input
          id="currency-result"
          class="input w-full tabular-nums font-semibold bg-base-200"
          aria-label="Converted amount"
          readonly
          :value="result"
          :placeholder="loading ? 'Loading…' : '—'"
        />
      </div>
    </div>
    <div
      role="status"
      id="currency-status"
      v-if="loading || failure"
      class="py-12 text-center text-sm"
    >
      <p>
        {{
          loading
            ? "Loading daily rates…"
            : "Rates unavailable for this pair. Try again or choose another currency."
        }}
      </p>
      <button v-if="failure" @click="retry++" class="btn btn-sm mt-4">
        <RefreshCw :size="14" />Retry
      </button>
    </div>
    <div
      v-else-if="latest"
      class="rounded-xl border border-base-content/15 p-4 sm:p-5"
    >
      <div class="flex flex-wrap gap-3 justify-between items-center">
        <div>
          <p class="font-semibold text-lg break-words tabular-nums">
            1 {{ from }} = {{ format(latest.value) }} {{ to }}
          </p>
          <p v-if="from !== to" class="text-xs text-base-content/70 mt-1">
            Latest daily rate · {{ latest.date }} UTC
          </p>
        </div>
        <div v-if="from !== to" class="flex gap-1 bg-base-200 rounded-lg p-1">
          <button
            v-for="n in [7, 30, 90]"
            :key="n"
            class="btn btn-sm min-h-9"
            :class="n === period ? 'btn-primary' : 'btn-ghost'"
            :aria-pressed="n === period"
            @click="period = n"
          >
            {{ n }}D
          </button>
        </div>
      </div>
      <p v-if="from === to" class="mt-4 text-sm">
        Same currency · fixed at 1:1
      </p>
      <div v-else-if="series.length > 1 && point" class="mt-5">
        <div class="flex flex-wrap justify-between text-sm gap-2 tabular-nums">
          <strong
            >{{ change > 0 ? "+" : "" }}{{ change.toFixed(2) }}% ·
            {{ period }}D</strong
          ><output
            >{{ point.date }} · {{ format(point.value) }} {{ to }}</output
          >
        </div>
        <div
          class="grid grid-cols-[minmax(0,1fr)_auto] items-stretch gap-2 my-3"
        >
          <svg
            viewBox="0 0 600 180"
            preserveAspectRatio="none"
            class="w-full h-44 sm:h-56 touch-pan-y cursor-crosshair text-primary"
            tabindex="0"
            role="slider"
            :aria-label="`${from} to ${to} daily rate history`"
            :aria-valuemin="0"
            :aria-valuemax="series.length - 1"
            :aria-valuenow="cursor ?? series.length - 1"
            :aria-valuetext="`${point.date}: ${format(point.value)} ${to}`"
            @pointerdown="inspect"
            @pointermove="inspect"
            @pointerleave="cursor = null"
            @keydown.left.prevent="step(-1)"
            @keydown.right.prevent="step(1)"
            @keydown.home.prevent="cursor = 0"
            @keydown.end.prevent="cursor = null"
            @blur="cursor = null"
          >
            <defs>
              <linearGradient id="shade" x1="0" x2="0" y1="0" y2="1">
                <stop stop-color="currentColor" stop-opacity=".26" />
                <stop offset="1" stop-color="currentColor" stop-opacity="0" />
              </linearGradient>
            </defs>
            <path
              v-for="y in [16, 90, 164]"
              :key="y"
              :d="`M8 ${y}H592`"
              stroke="currentColor"
              stroke-dasharray="4 4"
              opacity=".4"
            />
            <path :d="line + ' L592 180 H8 Z'" fill="url(#shade)" />
            <path
              :d="line"
              fill="none"
              stroke="currentColor"
              stroke-width="2.5"
              stroke-linejoin="round"
              vector-effect="non-scaling-stroke"
            />
            <path :d="`M${point.x} 0V180`" stroke="currentColor" opacity=".5" />
            <circle :cx="point.x" :cy="point.y" r="5" fill="currentColor" />
          </svg>
          <div
            class="relative text-xs tabular-nums text-base-content/75"
            aria-hidden="true"
          >
            <span class="invisible block" v-for="(tick, i) in ticks" :key="i">{{
              format(tick)
            }}</span
            ><span
              v-for="(tick, i) in ticks"
              :key="'tick' + i"
              class="absolute right-0 -translate-y-1/2"
              :style="{
                top: (ticks.length === 1 ? 50 : (16 + i * 74) / 1.8) + '%',
              }"
              >{{ format(tick) }}</span
            >
          </div>
        </div>
        <div class="flex justify-between text-xs text-base-content/70">
          <span>{{ series[0]?.date }}</span><span>{{ latest.date }}</span>
        </div>
        <div
          class="flex flex-wrap gap-2 mt-4 justify-between text-sm tabular-nums"
        >
          <span
            >Low · {{ format(Math.min(...series.map((p) => p.value))) }}</span
          ><span
            >High · {{ format(Math.max(...series.map((p) => p.value))) }}</span
          >
        </div>
      </div>
      <p v-else>Not enough history to plot this period.</p>
      <p v-if="from !== to" class="text-xs mt-4 text-base-content/75">
        Daily reference rates ·
        <a class="underline" v-if="hasFiat" href="https://frankfurter.dev/"
          >Frankfurter</a
        >{{ hasFiat && hasCrypto ? " + " : ""
        }}<a
          v-if="hasCrypto"
          class="underline"
          href="https://www.coingecko.com/"
          >CoinGecko</a
        >
        · Only dates with both quotes are shown.
      </p>
    </div>
  </section>
</template>
