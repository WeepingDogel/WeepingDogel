<script setup lang="ts">
import { Copy, ArrowLeftRight, Undo2, LockKeyhole } from "@lucide/vue";
import { transform, methods } from "~/lib/text.mjs";
const modes = ["encode", "decode", "encrypt", "decrypt", "hash"] as const;
type Mode = (typeof modes)[number];
const reverse: Partial<Record<Mode, Mode>> = {
  encode: "decode",
  decode: "encode",
  encrypt: "decrypt",
  decrypt: "encrypt",
};
const mode = ref<Mode>("encode");
const family = computed(() =>
  mode.value === "decode"
    ? "encode"
    : mode.value === "decrypt"
      ? "encrypt"
      : mode.value,
);
const selected = reactive({
  encode: "base64",
  encrypt: "caesar",
  hash: "sha256",
});
const method = computed(() => selected[family.value]);
const keys = reactive<Record<string, string>>({
  caesar: "3",
  railfence: "3",
  vigenere: "",
  xor: "",
});
const keyLabel: Record<string, string> = {
  caesar: "Shift · 1–25",
  railfence: "Rails · 2–64",
  vigenere: "Key · letters A–Z",
  xor: "Key",
};
const input = ref(""),
  result = ref(""),
  expected = ref(""),
  error = ref(""),
  notice = ref("");
const previous = ref<{ input: string; mode: Mode } | null>(null);
const output = ref<HTMLTextAreaElement>();
let copyTimer: ReturnType<typeof setTimeout>;
watch([mode, method, input, () => keys[method.value]], (_, __, cleanup) => {
  result.value = "";
  error.value = "";
  notice.value = "";
  if (!input.value) return;
  let cancelled = false;
  const timer = setTimeout(async () => {
    try {
      const value = await transform(
        mode.value,
        method.value,
        input.value,
        keys[method.value],
      );
      if (!cancelled) result.value = value;
    } catch (e) {
      if (!cancelled)
        error.value =
          mode.value === "decode"
            ? "Invalid input. Check the format and selected method."
            : e instanceof Error
              ? e.message
              : "Could not transform text.";
    }
  }, 120);
  cleanup(() => {
    cancelled = true;
    clearTimeout(timer);
  });
});
function useResult(invert = false) {
  if (!result.value) return;
  previous.value = { input: input.value, mode: mode.value };
  input.value = result.value;
  if (invert) mode.value = reverse[mode.value] ?? mode.value;
}
function undo() {
  if (!previous.value) return;
  input.value = previous.value.input;
  mode.value = previous.value.mode;
  previous.value = null;
}
function clear() {
  input.value = "";
  expected.value = "";
  previous.value = null;
  keys.xor = "";
  keys.vigenere = "";
  keys.caesar = "3";
  keys.railfence = "3";
}
async function copy() {
  try {
    await navigator.clipboard.writeText(result.value);
    notice.value = "Copied";
  } catch {
    output.value?.select();
    notice.value = "Selected — copy manually";
  }
  clearTimeout(copyTimer);
  copyTimer = setTimeout(() => (notice.value = ""), 2400);
}
onUnmounted(() => clearTimeout(copyTimer));
</script>
<template>
  <section id="text" class="tool-panel space-y-5">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <h2 class="text-xl font-bold">Text Toolkit</h2>
      <span class="inline-flex items-center gap-1 text-xs text-base-content/70"
        ><LockKeyhole :size="14" />Processed in your browser</span
      >
    </div>
    <div
      class="flex flex-wrap gap-1 rounded-xl bg-base-200 p-1"
      role="group"
      aria-label="Operation"
    >
      <button
        v-for="op in modes"
        :key="op"
        :id="op"
        class="btn btn-sm capitalize grow"
        :class="op === mode ? 'btn-primary' : 'btn-ghost'"
        :aria-pressed="op === mode"
        @click="mode = op"
      >
        {{ op }}
      </button>
    </div>
    <div class="flex flex-wrap gap-4">
      <label class="grow basis-44 text-sm font-semibold"
        >Method<select
          aria-label="Method"
          class="select w-full mt-2"
          v-model="selected[family]"
        >
          <option v-for="(label, id) in methods[family]" :key="id" :value="id">
            {{ label }}
          </option>
        </select></label
      >
      <label v-if="keyLabel[method]" class="grow basis-36 text-sm font-semibold"
        >{{ keyLabel[method]
        }}<input
          class="input w-full mt-2"
          v-model="keys[method]"
          autocomplete="off"
          spellcheck="false"
          :type="['caesar', 'railfence'].includes(method) ? 'number' : 'text'"
      /></label>
    </div>
    <p v-if="family === 'encrypt'" class="text-sm text-base-content/75">
      Classic ciphers for learning only. Don’t use these for sensitive data.
    </p>
    <p v-if="mode === 'hash'" class="text-sm text-base-content/75">
      Hashes are one-way. Compare a known digest below to verify the text.
    </p>
    <div class="grid md:grid-cols-2 gap-4">
      <div class="min-w-0">
        <div class="flex items-center justify-between h-9 mb-1">
          <label for="text-in" class="font-semibold text-sm">Input</label
          ><button class="btn btn-xs btn-ghost" @click="clear">Clear</button>
        </div>
        <textarea
          id="text-in"
          class="textarea w-full h-36 md:h-44 font-mono border-base-content/30"
          v-model="input"
          :placeholder="
            mode === 'decode'
              ? 'Paste encoded text…'
              : mode === 'decrypt'
                ? 'Paste ciphertext…'
                : 'Type or paste text…'
          "
          spellcheck="false"
          autocapitalize="off"
        />
      </div>
      <div class="min-w-0">
        <div class="flex items-center justify-between h-9 mb-1">
          <label class="font-semibold text-sm" for="text-out">Result</label
          ><button
            class="btn btn-sm btn-soft btn-primary"
            @click="copy"
            :disabled="!result"
          >
            <Copy :size="14" />Copy
          </button>
        </div>
        <textarea
          id="text-out"
          ref="output"
          class="textarea bg-base-200 w-full h-36 md:h-44 font-mono border-base-content/30"
          readonly
          :value="result"
          placeholder="Updates as you type…"
          spellcheck="false"
        />
      </div>
    </div>
    <div
      aria-live="polite"
      class="text-sm"
      v-if="error || notice"
      :class="{ 'text-error': error }"
    >
      {{ error || notice }}
    </div>
    <div class="flex flex-wrap gap-2">
      <button
        v-if="reverse[mode]"
        class="btn btn-sm btn-primary"
        :disabled="!result"
        @click="useResult(true)"
      >
        <ArrowLeftRight :size="15" />Swap &amp; {{ reverse[mode] }}</button
      ><button
        class="btn btn-sm btn-outline"
        :disabled="!result"
        @click="useResult()"
      >
        Use result as input</button
      ><button v-if="previous" class="btn btn-sm btn-ghost" @click="undo">
        <Undo2 :size="14" />Undo
      </button>
    </div>
    <div v-if="mode === 'hash'">
      <label class="text-sm font-semibold"
        >Verify hash (optional)<input
          class="input mt-2 w-full font-mono"
          placeholder="Paste expected hash"
          v-model="expected"
          spellcheck="false"
      /></label>
      <p
        class="mt-2 text-sm font-semibold"
        role="status"
        v-if="expected.trim() && result"
      >
        {{
          result === expected.trim().toLowerCase()
            ? "✓ Hash matches"
            : "✕ Hash does not match"
        }}
      </p>
    </div>
  </section>
</template>
