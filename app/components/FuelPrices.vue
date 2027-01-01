<script setup lang="ts">
import { Fuel, RefreshCw } from "@lucide/vue";
const props = defineProps<{ active: boolean }>();
const grades = {
  gasoline_92: "92 号汽油",
  gasoline_95: "95 号汽油",
  gasoline_98: "98 号汽油",
  diesel_0: "0 号柴油",
} as const;
type Grade = keyof typeof grades;
type Region = {
  alias: string;
  province: string;
  date: string;
  prices: Record<Grade, number | null>;
};
const regions = shallowRef<Region[]>([]);
const province = ref("beijing"),
  grade = ref<Grade>("gasoline_92"),
  litres = ref<number | string>(40);
const busy = ref(false),
  error = ref(false),
  cooldown = ref(false);
const current = computed(() =>
  regions.value.find((row) => row.alias === province.value),
);
const commonDate = computed(
  () => new Set(regions.value.map((row) => row.date)).size === 1,
);
const valid = (n: unknown): n is number =>
  typeof n === "number" && Number.isFinite(n) && n > 0;
const display = (n: number | null) => (valid(n) ? n.toFixed(2) : "—");
const price = computed(() => current.value?.prices[grade.value]);
const total = computed(() => {
  const n = Number(litres.value),
    p = price.value;
  if (!valid(p) || !valid(n) || !Number.isFinite(n * p)) return "—";
  return "¥" + (Math.round(Math.round(p * 100) * n) / 100).toFixed(2);
});
function choose(value: string) {
  province.value = value;
  try {
    localStorage.setItem("fuel-province", value);
  } catch {}
}
let controller: AbortController | undefined,
  lastSuccess = 0,
  timeout: ReturnType<typeof setTimeout>,
  coolTimer: ReturnType<typeof setTimeout>;
async function load() {
  if (busy.value || cooldown.value) return;
  busy.value = true;
  error.value = false;
  cooldown.value = true;
  coolTimer = setTimeout(() => (cooldown.value = false), 1500);
  const request = new AbortController();
  controller = request;
  timeout = setTimeout(() => request.abort(), 12000);
  try {
    const response = await fetch("https://www.youjiacha.com/api/v1/prices", {
      signal: request.signal,
      credentials: "omit",
    });
    if (!response.ok) throw Error("Price feed unavailable");
    const json = await response.json();
    if (json.unit !== "元/升" || !Array.isArray(json.data))
      throw Error("Unexpected units");
    const rows: Region[] = json.data.filter(
      (x: Region) =>
        x &&
        typeof x.province === "string" &&
        typeof x.alias === "string" &&
        /^\d{4}-\d{2}-\d{2}$/.test(x.date) &&
        x.prices &&
        Object.keys(grades).some((k) => valid(x.prices[k as Grade])),
    );
    if (!rows.length) throw Error("Missing quotes");
    regions.value = rows.sort((a, b) =>
      a.province.localeCompare(b.province, "zh-CN"),
    );
    if (!current.value) province.value = rows[0]!.alias;
    lastSuccess = Date.now();
  } catch {
    error.value = true;
  } finally {
    clearTimeout(timeout);
    busy.value = false;
  }
}
onMounted(() => {
  try {
    province.value = localStorage.getItem("fuel-province") || "beijing";
  } catch {}
  if (props.active) load();
});
watch(
  () => props.active,
  (visible) => {
    if (visible && Date.now() - lastSuccess >= 300000) load();
  },
);
onBeforeUnmount(() => {
  controller?.abort();
  clearTimeout(timeout);
  clearTimeout(coolTimer);
});
</script>
<template>
  <section class="tool-panel space-y-5" id="fuel" lang="zh-CN">
    <div class="flex items-center justify-between gap-3 flex-wrap">
      <h2 class="flex items-center gap-2 text-xl font-bold">
        <Fuel :size="21" class="text-primary" />国内油价
      </h2>
      <button
        class="btn btn-sm btn-ghost"
        @click="load"
        :disabled="busy || cooldown"
      >
        <RefreshCw :size="15" />{{ busy ? "更新中…" : error ? "重试" : "刷新" }}
      </button>
    </div>
    <p role="status" v-if="error || !current" class="text-sm">
      {{
        error
          ? current
            ? "刷新失败，仍显示上次查询的数据。"
            : "暂时无法获取油价，请稍后重试。"
          : "正在读取各地油价…"
      }}
    </p>
    <template v-if="current">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <label class="grow sm:grow-0"
          ><span class="sr-only">选择省份</span
          ><select
            class="select w-full sm:w-52"
            :value="province"
            @change="choose(($event.target as HTMLSelectElement).value)"
          >
            <option
              v-for="item in regions"
              :key="item.alias"
              :value="item.alias"
            >
              {{ item.province }}
            </option>
          </select></label
        >
        <p class="text-sm text-base-content/75">
          数据日期：<time>{{ current.date }}</time> · 元/升
        </p>
      </div>
      <div
        class="grid grid-cols-2 md:grid-cols-4 gap-2"
        role="group"
        aria-label="选择油品"
      >
        <button
          v-for="(name, key) in grades"
          :key="key"
          :aria-pressed="key === grade"
          class="rounded-xl p-3 sm:p-4 text-left border cursor-pointer hover:border-primary transition-colors"
          :class="
            key === grade
              ? 'border-primary bg-primary/10'
              : 'border-base-content/15 bg-base-200'
          "
          @click="grade = key"
        >
          <span class="text-sm">{{ name }}</span
          ><strong
            class="block tabular-nums text-2xl mt-1"
            :class="{ 'text-primary': key === grade }"
            >{{ display(current.prices[key]) }}</strong
          >
        </button>
      </div>
      <div
        class="flex flex-wrap gap-4 items-end justify-between rounded-xl border border-base-content/15 p-4"
      >
        <label class="text-sm"
          >加油量（升）<input
            class="input w-full sm:w-40 block mt-2"
            v-model="litres"
            type="number"
            min="0"
            step="any"
            inputmode="decimal"
        /></label>
        <div>
          <p class="text-sm text-base-content/75">
            {{ current.province }} · {{ grades[grade] }} 预计费用
          </p>
          <output class="font-bold text-2xl tabular-nums break-all">{{
            total
          }}</output>
        </div>
      </div>
      <details class="rounded-xl border border-base-content/15">
        <summary class="p-4 cursor-pointer text-sm font-semibold">
          全国油价对比 · {{ regions.length }} 个地区
        </summary>
        <div class="overflow-x-auto">
          <table
            class="table table-sm tabular-nums whitespace-nowrap text-right"
          >
            <thead>
              <tr>
                <th class="text-left">地区</th>
                <th v-if="!commonDate">日期</th>
                <th v-for="(name, key) in grades" :key="key">{{ name }}</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="item in regions"
                :key="item.alias"
                :class="{ 'bg-primary/10': item.alias === province }"
              >
                <th scope="row" class="text-left">{{ item.province }}</th>
                <td v-if="!commonDate">{{ item.date }}</td>
                <td
                  v-for="(_, key) in grades"
                  :key="key"
                  :class="{ 'font-bold': grade === key }"
                >
                  {{ display(item.prices[key]) }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </details>
    </template>
    <p class="text-xs text-base-content/75 leading-relaxed">
      来源：<a
        href="https://www.youjiacha.com/"
        class="underline"
        target="_blank"
        rel="noopener"
        >油价查 youjiacha.com</a
      >。省级参考价仅供估算，实际价格以当地加油站为准。缺失报价以“—”表示。
    </p>
  </section>
</template>
