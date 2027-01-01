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
  hash: "Hash",
  encrypt: "Encrypt/Decrypt",
  encode: "Encode/Decode",
};
const active = ref("world-clock");
const box = ref<HTMLElement>();
const actions = shallowRef<ReturnType<typeof mountTools>>();
onMounted(() => {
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
          class="btn btn-sm lg:justify-start"
          :class="active === id ? 'btn-primary' : 'btn-ghost'"
          @click="active = id"
        >
          {{ label }}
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
        <!-- Currency Conversion -->
        <div class="tool-panel" id="currency" v-show="active === 'currency'">
          <h2 class="text-xl font-bold mb-4">Currency Conversion</h2>
          <div class="card bg-base-200 max-w-2xl mx-auto">
            <div class="card-body">
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label class="label">
                    <span class="text-sm">From</span>
                  </label>
                  <select class="select w-full" id="currency-from">
                    <optgroup label="Fiat Currencies">
                      <option value="USD">USD - US Dollar</option>
                      <option value="EUR">EUR - Euro</option>
                      <option value="GBP">GBP - British Pound</option>
                      <option value="CNY">CNY - Chinese Yuan</option>
                      <option value="JPY">JPY - Japanese Yen</option>
                      <option value="KRW">KRW - South Korean Won</option>
                      <option value="AUD">AUD - Australian Dollar</option>
                      <option value="CAD">CAD - Canadian Dollar</option>
                      <option value="CHF">CHF - Swiss Franc</option>
                      <option value="INR">INR - Indian Rupee</option>
                      <option value="SGD">SGD - Singapore Dollar</option>
                      <option value="HKD">HKD - Hong Kong Dollar</option>
                    </optgroup>
                    <optgroup label="Cryptocurrencies">
                      <option value="BTC">BTC - Bitcoin</option>
                      <option value="ETH">ETH - Ethereum</option>
                      <option value="BNB">BNB - Binance Coin</option>
                      <option value="SOL">SOL - Solana</option>
                      <option value="XRP">XRP - Ripple</option>
                      <option value="ADA">ADA - Cardano</option>
                      <option value="DOGE">DOGE - Dogecoin</option>
                      <option value="DOT">DOT - Polkadot</option>
                      <option value="MATIC">MATIC - Polygon</option>
                      <option value="LTC">LTC - Litecoin</option>
                      <option value="AVAX">AVAX - Avalanche</option>
                      <option value="USDT">USDT - Tether</option>
                      <option value="USDC">USDC - USD Coin</option>
                    </optgroup>
                  </select>
                  <input
                    class="input w-full mt-2"
                    id="currency-amount"
                    placeholder="Amount"
                    type="number"
                    value="1"
                  />
                </div>
                <div>
                  <label class="label">
                    <span class="text-sm">To</span>
                  </label>
                  <select class="select w-full" id="currency-to">
                    <optgroup label="Fiat Currencies">
                      <option value="USD">USD - US Dollar</option>
                      <option selected="" value="EUR">EUR - Euro</option>
                      <option value="GBP">GBP - British Pound</option>
                      <option value="CNY">CNY - Chinese Yuan</option>
                      <option value="JPY">JPY - Japanese Yen</option>
                      <option value="KRW">KRW - South Korean Won</option>
                      <option value="AUD">AUD - Australian Dollar</option>
                      <option value="CAD">CAD - Canadian Dollar</option>
                      <option value="CHF">CHF - Swiss Franc</option>
                      <option value="INR">INR - Indian Rupee</option>
                      <option value="SGD">SGD - Singapore Dollar</option>
                      <option value="HKD">HKD - Hong Kong Dollar</option>
                    </optgroup>
                    <optgroup label="Cryptocurrencies">
                      <option value="BTC">BTC - Bitcoin</option>
                      <option value="ETH">ETH - Ethereum</option>
                      <option value="BNB">BNB - Binance Coin</option>
                      <option value="SOL">SOL - Solana</option>
                      <option value="XRP">XRP - Ripple</option>
                      <option value="ADA">ADA - Cardano</option>
                      <option value="DOGE">DOGE - Dogecoin</option>
                      <option value="DOT">DOT - Polkadot</option>
                      <option value="MATIC">MATIC - Polygon</option>
                      <option value="LTC">LTC - Litecoin</option>
                      <option value="AVAX">AVAX - Avalanche</option>
                      <option value="USDT">USDT - Tether</option>
                      <option value="USDC">USDC - USD Coin</option>
                    </optgroup>
                  </select>
                  <input
                    class="input w-full mt-2"
                    id="currency-result"
                    readonly=""
                    type="text"
                  />
                </div>
              </div>
              <button
                @click="actions?.convertCurrency()"
                class="btn btn-primary w-full mt-4"
              >
                Convert
              </button>
              <p class="text-xs text-base-content/60 mt-2" id="currency-status">
                Loading exchange rates...
              </p>
            </div>
          </div>
        </div>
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
        <!-- Hash Tools -->
        <div class="tool-panel" id="hash" v-show="active === 'hash'">
          <h2 class="text-xl font-bold mb-4">
            Hash Generator &amp; MD5 Verifier
          </h2>
          <div class="card bg-base-200">
            <div class="card-body">
              <div class="mb-4">
                <label class="label">
                  <span class="text-sm">Hash Algorithm</span>
                </label>
                <select class="select w-full" id="hash-algorithm">
                  <option value="md5">MD5</option>
                  <option value="sha1">SHA-1</option>
                  <option value="sha256">SHA-256</option>
                  <option value="sha384">SHA-384</option>
                  <option value="sha512">SHA-512</option>
                </select>
              </div>
              <div class="mb-4">
                <label class="label">
                  <span class="text-sm">Input Text</span>
                </label>
                <textarea
                  @input="actions?.generateHash()"
                  class="textarea w-full h-32"
                  id="hash-input"
                  placeholder="Enter text to hash"
                ></textarea>
              </div>
              <div class="mb-4">
                <label class="label">
                  <span class="text-sm">Hash Result</span>
                </label>
                <input
                  class="input w-full font-mono text-sm"
                  id="hash-output"
                  readonly=""
                  type="text"
                />
                <button
                  @click="actions?.copyToClipboard('hash-output')"
                  class="btn btn-ghost btn-sm mt-2"
                >
                  Copy Hash
                </button>
              </div>
              <div class="divider">MD5 Verification</div>
              <div class="mb-4">
                <label class="label">
                  <span class="text-sm">Text to Verify</span>
                </label>
                <textarea
                  @input="actions?.verifyMD5()"
                  class="textarea w-full h-24"
                  id="md5-verify-input"
                  placeholder="Enter text to verify"
                ></textarea>
              </div>
              <div class="mb-4">
                <label class="label">
                  <span class="text-sm">MD5 Hash to Compare</span>
                </label>
                <input
                  @input="actions?.verifyMD5()"
                  class="input w-full font-mono text-sm"
                  id="md5-verify-hash"
                  placeholder="Enter MD5 hash"
                  type="text"
                />
              </div>
              <div class="alert" id="md5-verify-result">
                <span id="md5-verify-message"
                  >Enter text and hash to verify</span
                >
              </div>
              <div class="divider">SHA Hash Verification</div>
              <div class="mb-4">
                <label class="label">
                  <span class="text-sm">SHA Algorithm</span>
                </label>
                <select class="select w-full" id="sha-verify-algorithm">
                  <option value="sha1">SHA-1</option>
                  <option value="sha256">SHA-256</option>
                  <option value="sha384">SHA-384</option>
                  <option value="sha512">SHA-512</option>
                </select>
              </div>
              <div class="mb-4">
                <label class="label">
                  <span class="text-sm">Text to Verify</span>
                </label>
                <textarea
                  @input="actions?.verifySHA()"
                  class="textarea w-full h-24"
                  id="sha-verify-input"
                  placeholder="Enter text to verify"
                ></textarea>
              </div>
              <div class="mb-4">
                <label class="label">
                  <span class="text-sm">SHA Hash to Compare</span>
                </label>
                <input
                  @input="actions?.verifySHA()"
                  class="input w-full font-mono text-sm"
                  id="sha-verify-hash"
                  placeholder="Enter SHA hash"
                  type="text"
                />
              </div>
              <div class="alert" id="sha-verify-result">
                <span id="sha-verify-message"
                  >Enter text and hash to verify</span
                >
              </div>
            </div>
          </div>
        </div>
        <!-- Encrypt/Decrypt -->
        <div class="tool-panel" id="encrypt" v-show="active === 'encrypt'">
          <h2 class="text-xl font-bold mb-4">
            Text Encryption &amp; Decryption
          </h2>
          <div class="card bg-base-200">
            <div class="card-body">
              <div class="tabs tabs-box mb-4">
                <button
                  class="tab tab-active"
                  data-encrypt-mode="encrypt"
                  type="button"
                >
                  Encrypt
                </button>
                <button class="tab" data-encrypt-mode="decrypt" type="button">
                  Decrypt
                </button>
              </div>
              <div class="mb-4">
                <label class="label">
                  <span class="text-sm">Encryption Method</span>
                </label>
                <select class="select w-full" id="encrypt-method">
                  <option value="caesar">Caesar Cipher</option>
                  <option value="atbash">Atbash Cipher</option>
                  <option value="rot13">ROT13</option>
                  <option value="vigenere">Vigenère Cipher</option>
                  <option value="xor">XOR Cipher</option>
                  <option value="railfence">Rail Fence Cipher</option>
                  <option value="bacon">Bacon Cipher</option>
                  <option value="reverse">Reverse Text</option>
                </select>
              </div>
              <div class="mb-4" id="encrypt-key-group">
                <label class="label">
                  <span class="text-sm" id="encrypt-key-label"
                    >Key (Shift for Caesar Cipher)</span
                  >
                </label>
                <input
                  class="input w-full"
                  id="encrypt-key"
                  max="25"
                  min="1"
                  placeholder="Enter key"
                  type="number"
                  value="3"
                />
                <p
                  class="text-xs text-base-content/60 mt-1"
                  id="encrypt-key-hint"
                >
                  For Caesar: number (1-25). For Vigenère/XOR: text key. For
                  Rail Fence: number of rails.
                </p>
              </div>
              <div class="mb-4">
                <label class="label">
                  <span class="text-sm">Input Text</span>
                </label>
                <textarea
                  class="textarea w-full h-32"
                  id="encrypt-input"
                  placeholder="Enter text to encrypt or decrypt"
                ></textarea>
              </div>
              <button
                @click="actions?.processEncrypt()"
                class="btn btn-primary w-full mb-4"
              >
                Process
              </button>
              <div>
                <label class="label">
                  <span class="text-sm">Result</span>
                </label>
                <textarea
                  class="textarea w-full h-32"
                  id="encrypt-output"
                  readonly=""
                ></textarea>
              </div>
              <button
                @click="actions?.copyToClipboard('encrypt-output')"
                class="btn btn-ghost btn-sm mt-2"
              >
                Copy Result
              </button>
            </div>
          </div>
        </div>
        <!-- Encode/Decode -->
        <div class="tool-panel" id="encode" v-show="active === 'encode'">
          <h2 class="text-xl font-bold mb-4">Encode &amp; Decode</h2>
          <div class="card bg-base-200">
            <div class="card-body">
              <div class="tabs tabs-box mb-4">
                <button
                  class="tab tab-active"
                  data-encode-mode="encode"
                  type="button"
                >
                  Encode
                </button>
                <button class="tab" data-encode-mode="decode" type="button">
                  Decode
                </button>
              </div>
              <div class="mb-4">
                <label class="label">
                  <span class="text-sm">Encoding Method</span>
                </label>
                <select class="select w-full" id="encode-method">
                  <option value="base64">Base64</option>
                  <option value="url">URL Encoding</option>
                  <option value="hex">Hexadecimal</option>
                  <option value="binary">Binary</option>
                  <option value="html">HTML Entities</option>
                  <option value="ascii">ASCII Codes</option>
                  <option value="morse">Morse Code</option>
                  <option value="unicode">Unicode Escape</option>
                  <option value="punycode">Punycode</option>
                </select>
              </div>
              <div class="mb-4">
                <label class="label">
                  <span class="text-sm">Input</span>
                </label>
                <textarea
                  class="textarea w-full h-32"
                  id="encode-input"
                  placeholder="Enter text to encode or decode"
                ></textarea>
              </div>
              <button
                @click="actions?.processEncode()"
                class="btn btn-primary w-full mb-4"
              >
                Process
              </button>
              <div>
                <label class="label">
                  <span class="text-sm">Result</span>
                </label>
                <textarea
                  class="textarea w-full h-32"
                  id="encode-output"
                  readonly=""
                ></textarea>
              </div>
              <button
                @click="actions?.copyToClipboard('encode-output')"
                class="btn btn-ghost btn-sm mt-2"
              >
                Copy Result
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </main>
</template>
