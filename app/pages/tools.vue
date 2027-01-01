<script setup lang="ts">
import { mountTools } from "~/utils/toolkit";
useHead({ title: "Tools | WeepingDogel" });
const tools = {
  "world-clock": "World Clock",
  "year-progress": "Year Progress",
  calculator: "Calculator",
  currency: "Currency",
  temperature: "Temperature",
  weight: "Weight",
  length: "Length",
  text: "Text Toolkit",
};
const route = useRoute();
const active = ref("world-clock");
function syncTool() {
  const id = route.query.tool;
  active.value =
    typeof id === "string" && Object.hasOwn(tools, id) ? id : "world-clock";
}
watch(() => route.query.tool, syncTool);
const box = ref<HTMLElement>();
const actions = shallowRef<ReturnType<typeof mountTools>>();
onMounted(() => {
  syncTool();
  actions.value = mountTools(box.value, () => active.value);
});
watch(active, () => actions.value?.refresh(), { flush: "post" });
onBeforeUnmount(() => actions.value?.dispose());
</script>
<template>
  <main ref="box" class="wrap py-12">
    <h1 class="heading mb-8">Online Tools</h1>
    <div class="grid gap-6 lg:grid-cols-[13rem_1fr]">
      <nav
        class="flex flex-wrap gap-1 lg:flex-col lg:self-start"
        aria-label="Online Tools"
      >
        <button
          v-for="(label, id) in tools"
          :key="id"
          :aria-pressed="active === id"
          class="btn btn-sm lg:justify-start lg:h-auto lg:py-2"
          :class="active === id ? 'btn-primary' : 'btn-ghost'"
          @click="
            navigateTo(
              { path: route.path, query: { ...route.query, tool: id } },
              { replace: true },
            )
          "
        >
          <span
            >{{ label
            }}<small
              v-if="id === 'text'"
              class="hidden lg:block font-normal text-xs text-left"
              >Encode · Encrypt · Hash</small
            ></span
          >
        </button>
      </nav>
      <div id="tool-content" class="min-w-0">
        <!-- World Clock -->
        <div
          class="tool-panel"
          id="world-clock"
          v-show="active === 'world-clock'"
        >
          <h2 class="text-xl font-bold mb-4">World Clock</h2>
          <p class="text-sm text-base-content/70 mb-4">
            Current time in 20 US cities and 21 cities from other countries
            across major time zones.
          </p>
          <div class="overflow-x-auto">
            <table class="table table-zebra text-sm">
              <thead>
                <tr>
                  <th>City</th>
                  <th>Country/State</th>
                  <th>Time Zone</th>
                  <th>Current Time</th>
                </tr>
              </thead>
              <tbody id="world-clock-table">
                <!-- USA Cities -->
                <tr>
                  <td>New York</td>
                  <td>USA/NY</td>
                  <td>Eastern</td>
                  <td class="world-clock" data-tz="America/New_York"></td>
                </tr>
                <tr>
                  <td>Washington</td>
                  <td>USA/DC</td>
                  <td>Eastern</td>
                  <td class="world-clock" data-tz="America/New_York"></td>
                </tr>
                <tr>
                  <td>Miami</td>
                  <td>USA/FL</td>
                  <td>Eastern</td>
                  <td class="world-clock" data-tz="America/New_York"></td>
                </tr>
                <tr>
                  <td>Atlanta</td>
                  <td>USA/GA</td>
                  <td>Eastern</td>
                  <td class="world-clock" data-tz="America/New_York"></td>
                </tr>
                <tr>
                  <td>Boston</td>
                  <td>USA/MA</td>
                  <td>Eastern</td>
                  <td class="world-clock" data-tz="America/New_York"></td>
                </tr>
                <tr>
                  <td>Chicago</td>
                  <td>USA/IL</td>
                  <td>Central</td>
                  <td class="world-clock" data-tz="America/Chicago"></td>
                </tr>
                <tr>
                  <td>Houston</td>
                  <td>USA/TX</td>
                  <td>Central</td>
                  <td class="world-clock" data-tz="America/Chicago"></td>
                </tr>
                <tr>
                  <td>Dallas</td>
                  <td>USA/TX</td>
                  <td>Central</td>
                  <td class="world-clock" data-tz="America/Chicago"></td>
                </tr>
                <tr>
                  <td>Minneapolis</td>
                  <td>USA/MN</td>
                  <td>Central</td>
                  <td class="world-clock" data-tz="America/Chicago"></td>
                </tr>
                <tr>
                  <td>New Orleans</td>
                  <td>USA/LA</td>
                  <td>Central</td>
                  <td class="world-clock" data-tz="America/Chicago"></td>
                </tr>
                <tr>
                  <td>Denver</td>
                  <td>USA/CO</td>
                  <td>Mountain</td>
                  <td class="world-clock" data-tz="America/Denver"></td>
                </tr>
                <tr>
                  <td>Phoenix</td>
                  <td>USA/AZ</td>
                  <td>Mountain</td>
                  <td class="world-clock" data-tz="America/Phoenix"></td>
                </tr>
                <tr>
                  <td>Salt Lake City</td>
                  <td>USA/UT</td>
                  <td>Mountain</td>
                  <td class="world-clock" data-tz="America/Denver"></td>
                </tr>
                <tr>
                  <td>Albuquerque</td>
                  <td>USA/NM</td>
                  <td>Mountain</td>
                  <td class="world-clock" data-tz="America/Denver"></td>
                </tr>
                <tr>
                  <td>Boise</td>
                  <td>USA/ID</td>
                  <td>Mountain</td>
                  <td class="world-clock" data-tz="America/Boise"></td>
                </tr>
                <tr>
                  <td>Los Angeles</td>
                  <td>USA/CA</td>
                  <td>Pacific</td>
                  <td class="world-clock" data-tz="America/Los_Angeles"></td>
                </tr>
                <tr>
                  <td>San Francisco</td>
                  <td>USA/CA</td>
                  <td>Pacific</td>
                  <td class="world-clock" data-tz="America/Los_Angeles"></td>
                </tr>
                <tr>
                  <td>Seattle</td>
                  <td>USA/WA</td>
                  <td>Pacific</td>
                  <td class="world-clock" data-tz="America/Los_Angeles"></td>
                </tr>
                <tr>
                  <td>Portland</td>
                  <td>USA/OR</td>
                  <td>Pacific</td>
                  <td class="world-clock" data-tz="America/Los_Angeles"></td>
                </tr>
                <tr>
                  <td>San Diego</td>
                  <td>USA/CA</td>
                  <td>Pacific</td>
                  <td class="world-clock" data-tz="America/Los_Angeles"></td>
                </tr>
                <!-- Other Countries -->
                <tr>
                  <td>London</td>
                  <td>UK</td>
                  <td>GMT/BST</td>
                  <td class="world-clock" data-tz="Europe/London"></td>
                </tr>
                <tr>
                  <td>Paris</td>
                  <td>France</td>
                  <td>CET/CEST</td>
                  <td class="world-clock" data-tz="Europe/Paris"></td>
                </tr>
                <tr>
                  <td>Berlin</td>
                  <td>Germany</td>
                  <td>CET/CEST</td>
                  <td class="world-clock" data-tz="Europe/Berlin"></td>
                </tr>
                <tr>
                  <td>Madrid</td>
                  <td>Spain</td>
                  <td>CET/CEST</td>
                  <td class="world-clock" data-tz="Europe/Madrid"></td>
                </tr>
                <tr>
                  <td>Rome</td>
                  <td>Italy</td>
                  <td>CET/CEST</td>
                  <td class="world-clock" data-tz="Europe/Rome"></td>
                </tr>
                <tr>
                  <td>Moscow</td>
                  <td>Russia</td>
                  <td>MSK</td>
                  <td class="world-clock" data-tz="Europe/Moscow"></td>
                </tr>
                <tr>
                  <td>Beijing</td>
                  <td>China</td>
                  <td>CST</td>
                  <td class="world-clock" data-tz="Asia/Shanghai"></td>
                </tr>
                <tr>
                  <td>Tokyo</td>
                  <td>Japan</td>
                  <td>JST</td>
                  <td class="world-clock" data-tz="Asia/Tokyo"></td>
                </tr>
                <tr>
                  <td>Seoul</td>
                  <td>South Korea</td>
                  <td>KST</td>
                  <td class="world-clock" data-tz="Asia/Seoul"></td>
                </tr>
                <tr>
                  <td>Sydney</td>
                  <td>Australia</td>
                  <td>AEST/AEDT</td>
                  <td class="world-clock" data-tz="Australia/Sydney"></td>
                </tr>
                <tr>
                  <td>New Delhi</td>
                  <td>India</td>
                  <td>IST</td>
                  <td class="world-clock" data-tz="Asia/Kolkata"></td>
                </tr>
                <tr>
                  <td>Dubai</td>
                  <td>UAE</td>
                  <td>GST</td>
                  <td class="world-clock" data-tz="Asia/Dubai"></td>
                </tr>
                <tr>
                  <td>Singapore</td>
                  <td>Singapore</td>
                  <td>SGT</td>
                  <td class="world-clock" data-tz="Asia/Singapore"></td>
                </tr>
                <tr>
                  <td>Bangkok</td>
                  <td>Thailand</td>
                  <td>ICT</td>
                  <td class="world-clock" data-tz="Asia/Bangkok"></td>
                </tr>
                <tr>
                  <td>Johannesburg</td>
                  <td>South Africa</td>
                  <td>SAST</td>
                  <td class="world-clock" data-tz="Africa/Johannesburg"></td>
                </tr>
                <tr>
                  <td>Cairo</td>
                  <td>Egypt</td>
                  <td>EET</td>
                  <td class="world-clock" data-tz="Africa/Cairo"></td>
                </tr>
                <tr>
                  <td>Mexico City</td>
                  <td>Mexico</td>
                  <td>CST</td>
                  <td class="world-clock" data-tz="America/Mexico_City"></td>
                </tr>
                <tr>
                  <td>Buenos Aires</td>
                  <td>Argentina</td>
                  <td>ART</td>
                  <td
                    class="world-clock"
                    data-tz="America/Argentina/Buenos_Aires"
                  ></td>
                </tr>
                <tr>
                  <td>São Paulo</td>
                  <td>Brazil</td>
                  <td>BRT</td>
                  <td class="world-clock" data-tz="America/Sao_Paulo"></td>
                </tr>
                <tr>
                  <td>Toronto</td>
                  <td>Canada</td>
                  <td>Eastern</td>
                  <td class="world-clock" data-tz="America/Toronto"></td>
                </tr>
                <tr>
                  <td>Vancouver</td>
                  <td>Canada</td>
                  <td>Pacific</td>
                  <td class="world-clock" data-tz="America/Vancouver"></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        <!-- Year Progress -->
        <div
          class="tool-panel"
          id="year-progress"
          v-show="active === 'year-progress'"
        >
          <h2 class="text-xl font-bold mb-4">Year Progress</h2>
          <div class="card bg-base-200">
            <div class="card-body">
              <div class="text-center mb-4">
                <div class="text-4xl font-bold mb-2" id="year-progress-percent">
                  0%
                </div>
                <div
                  class="text-sm text-base-content/70"
                  id="year-progress-text"
                ></div>
              </div>
              <progress
                class="progress progress-primary w-full"
                id="year-progress-bar"
                max="100"
                value="0"
              ></progress>
              <div class="grid grid-cols-2 gap-4 mt-4 text-sm">
                <div>
                  <div class="text-base-content/70">Days Passed</div>
                  <div class="font-bold" id="days-passed">0</div>
                </div>
                <div>
                  <div class="text-base-content/70">Days Remaining</div>
                  <div class="font-bold" id="days-remaining">365</div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <!-- Calculator -->
        <div
          class="tool-panel"
          id="calculator"
          v-show="active === 'calculator'"
        >
          <h2 class="text-xl font-bold mb-4">Calculator</h2>
          <div class="card bg-base-200 max-w-md mx-auto">
            <div class="card-body">
              <input
                class="input w-full text-right text-2xl font-mono mb-4"
                id="calc-display"
                readonly=""
                type="text"
                value="0"
              />
              <div class="grid grid-cols-4 gap-2">
                <button @click="actions?.calcClear()" class="btn btn-error">
                  C
                </button>
                <button
                  @click="actions?.calcOperation('backspace')"
                  class="btn btn-ghost"
                >
                  ⌫
                </button>
                <button
                  @click="actions?.calcOperation('%')"
                  class="btn btn-ghost"
                >
                  %
                </button>
                <button
                  @click="actions?.calcOperation('/')"
                  class="btn btn-primary"
                >
                  ÷
                </button>
                <button @click="actions?.calcInput('7')" class="btn">7</button>
                <button @click="actions?.calcInput('8')" class="btn">8</button>
                <button @click="actions?.calcInput('9')" class="btn">9</button>
                <button
                  @click="actions?.calcOperation('*')"
                  class="btn btn-primary"
                >
                  ×
                </button>
                <button @click="actions?.calcInput('4')" class="btn">4</button>
                <button @click="actions?.calcInput('5')" class="btn">5</button>
                <button @click="actions?.calcInput('6')" class="btn">6</button>
                <button
                  @click="actions?.calcOperation('-')"
                  class="btn btn-primary"
                >
                  −
                </button>
                <button @click="actions?.calcInput('1')" class="btn">1</button>
                <button @click="actions?.calcInput('2')" class="btn">2</button>
                <button @click="actions?.calcInput('3')" class="btn">3</button>
                <button
                  @click="actions?.calcOperation('+')"
                  class="btn btn-primary"
                >
                  +
                </button>
                <button @click="actions?.calcInput('0')" class="btn col-span-2">
                  0
                </button>
                <button @click="actions?.calcInput('.')" class="btn">.</button>
                <button @click="actions?.calcEquals()" class="btn btn-primary">
                  =
                </button>
              </div>
            </div>
          </div>
        </div>
        <CurrencyPanel
          :active="active === 'currency'"
          v-show="active === 'currency'"
        />
        <!-- Temperature Conversion -->
        <div
          class="tool-panel"
          id="temperature"
          v-show="active === 'temperature'"
        >
          <h2 class="text-xl font-bold mb-4">Temperature Conversion</h2>
          <div class="card bg-base-200 max-w-2xl mx-auto">
            <div class="card-body">
              <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label class="label">
                    <span class="text-sm">Celsius (°C)</span>
                  </label>
                  <input
                    @input="actions?.convertTemp('c')"
                    class="input w-full"
                    id="temp-c"
                    placeholder="0"
                    type="number"
                  />
                </div>
                <div>
                  <label class="label">
                    <span class="text-sm">Fahrenheit (°F)</span>
                  </label>
                  <input
                    @input="actions?.convertTemp('f')"
                    class="input w-full"
                    id="temp-f"
                    placeholder="32"
                    type="number"
                  />
                </div>
                <div>
                  <label class="label">
                    <span class="text-sm">Kelvin (K)</span>
                  </label>
                  <input
                    @input="actions?.convertTemp('k')"
                    class="input w-full"
                    id="temp-k"
                    placeholder="273.15"
                    type="number"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
        <!-- Weight Conversion -->
        <div class="tool-panel" id="weight" v-show="active === 'weight'">
          <h2 class="text-xl font-bold mb-4">Weight Conversion</h2>
          <div class="card bg-base-200 max-w-2xl mx-auto">
            <div class="card-body">
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label class="label">
                    <span class="text-sm">Kilograms (kg)</span>
                  </label>
                  <input
                    @input="actions?.convertWeight('kg')"
                    class="input w-full"
                    id="weight-kg"
                    placeholder="0"
                    type="number"
                  />
                </div>
                <div>
                  <label class="label">
                    <span class="text-sm">Pounds (lb)</span>
                  </label>
                  <input
                    @input="actions?.convertWeight('lb')"
                    class="input w-full"
                    id="weight-lb"
                    placeholder="0"
                    type="number"
                  />
                </div>
                <div>
                  <label class="label">
                    <span class="text-sm">Grams (g)</span>
                  </label>
                  <input
                    @input="actions?.convertWeight('g')"
                    class="input w-full"
                    id="weight-g"
                    placeholder="0"
                    type="number"
                  />
                </div>
                <div>
                  <label class="label">
                    <span class="text-sm">Ounces (oz)</span>
                  </label>
                  <input
                    @input="actions?.convertWeight('oz')"
                    class="input w-full"
                    id="weight-oz"
                    placeholder="0"
                    type="number"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
        <!-- Length Conversion -->
        <div class="tool-panel" id="length" v-show="active === 'length'">
          <h2 class="text-xl font-bold mb-4">Length Conversion</h2>
          <div class="card bg-base-200 max-w-2xl mx-auto">
            <div class="card-body">
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label class="label">
                    <span class="text-sm">Meters (m)</span>
                  </label>
                  <input
                    @input="actions?.convertLength('m')"
                    class="input w-full"
                    id="length-m"
                    placeholder="0"
                    type="number"
                  />
                </div>
                <div>
                  <label class="label">
                    <span class="text-sm">Feet (ft)</span>
                  </label>
                  <input
                    @input="actions?.convertLength('ft')"
                    class="input w-full"
                    id="length-ft"
                    placeholder="0"
                    type="number"
                  />
                </div>
                <div>
                  <label class="label">
                    <span class="text-sm">Kilometers (km)</span>
                  </label>
                  <input
                    @input="actions?.convertLength('km')"
                    class="input w-full"
                    id="length-km"
                    placeholder="0"
                    type="number"
                  />
                </div>
                <div>
                  <label class="label">
                    <span class="text-sm">Miles (mi)</span>
                  </label>
                  <input
                    @input="actions?.convertLength('mi')"
                    class="input w-full"
                    id="length-mi"
                    placeholder="0"
                    type="number"
                  />
                </div>
                <div>
                  <label class="label">
                    <span class="text-sm">Centimeters (cm)</span>
                  </label>
                  <input
                    @input="actions?.convertLength('cm')"
                    class="input w-full"
                    id="length-cm"
                    placeholder="0"
                    type="number"
                  />
                </div>
                <div>
                  <label class="label">
                    <span class="text-sm">Inches (in)</span>
                  </label>
                  <input
                    @input="actions?.convertLength('in')"
                    class="input w-full"
                    id="length-in"
                    placeholder="0"
                    type="number"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
        <TextToolkit v-show="active === 'text'" />
      </div>
    </div>
  </main>
</template>
