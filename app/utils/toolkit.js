import { md5 } from "@noble/hashes/legacy.js";
import { bytesToHex, utf8ToBytes } from "@noble/hashes/utils.js";
const md5Hex = (text) => bytesToHex(md5(utf8ToBytes(text)));
// Keep the original calculator and converters scoped to the mounted tools page.
export function mountTools(root, active) {
  const byId = (id) => root.querySelector("#" + id);
  const controller = new AbortController();
  const { signal } = controller;
  // World Clock

  const clocks = Array.from(root.querySelectorAll(".world-clock"), (cell) => {
    try {
      const format = new Intl.DateTimeFormat("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
        timeZone: cell.dataset.tz,
      });
      // Update the existing text node without rebuilding table cells every tick.
      const text = document.createTextNode("");
      cell.replaceChildren(text);
      return { text, format };
    } catch {
      cell.textContent = "--:--:--";
      return null;
    }
  }).filter(Boolean);

  function updateWorldClocks() {
    const now = new Date();
    for (const { text, format } of clocks) text.data = format.format(now);
  }

  // Year Progress
  function updateYearProgress() {
    const now = new Date();
    const year = now.getFullYear();
    const start = new Date(year, 0, 1);
    const end = new Date(year + 1, 0, 1);
    const total = end - start;
    const passed = now - start;
    const percent = ((passed / total) * 100).toFixed(2);
    const daysPassed = Math.floor(passed / (1000 * 60 * 60 * 24));
    const daysRemaining = Math.ceil((end - now) / (1000 * 60 * 60 * 24));

    byId("year-progress-percent").textContent = percent + "%";
    byId("year-progress-bar").value = percent;
    byId("days-passed").textContent = daysPassed;
    byId("days-remaining").textContent = daysRemaining;
    byId("year-progress-text").textContent = `${year} Progress`;
  }

  // Only the visible panel needs a timer. Refresh immediately on resume.
  let refreshTimer;
  function refreshActiveTool() {
    clearInterval(refreshTimer);
    if (document.hidden) return;
    const tool = active();
    if (tool === "world-clock") {
      updateWorldClocks();
      refreshTimer = setInterval(updateWorldClocks, 1000);
    } else if (tool === "year-progress") {
      updateYearProgress();
      refreshTimer = setInterval(updateYearProgress, 60000);
    }
  }
  document.addEventListener("visibilitychange", refreshActiveTool);

  // Calculator
  let calcDisplay = "0";
  let calcValue = null;
  let calcOperator = null;
  let calcWaitingForValue = false;

  function calcUpdateDisplay() {
    byId("calc-display").value = calcDisplay;
  }

  function calcInput(num) {
    if (calcWaitingForValue) {
      calcDisplay = num;
      calcWaitingForValue = false;
    } else {
      calcDisplay = calcDisplay === "0" ? num : calcDisplay + num;
    }
    calcUpdateDisplay();
  }

  function calcOperation(op) {
    if (op === "backspace") {
      calcDisplay = calcDisplay.length > 1 ? calcDisplay.slice(0, -1) : "0";
      calcUpdateDisplay();
      return;
    }
    const inputValue = parseFloat(calcDisplay);
    if (calcValue === null) {
      calcValue = inputValue;
    } else if (calcOperator) {
      const result = calcCalculate();
      calcDisplay = String(result);
      calcValue = result;
      calcUpdateDisplay();
    }
    calcWaitingForValue = true;
    calcOperator = op;
  }

  function calcCalculate() {
    if (calcOperator === "+") return calcValue + parseFloat(calcDisplay);
    if (calcOperator === "-") return calcValue - parseFloat(calcDisplay);
    if (calcOperator === "*") return calcValue * parseFloat(calcDisplay);
    if (calcOperator === "/") return calcValue / parseFloat(calcDisplay);
    if (calcOperator === "%") return calcValue % parseFloat(calcDisplay);
    return parseFloat(calcDisplay);
  }

  function calcEquals() {
    if (calcOperator && !calcWaitingForValue) {
      const result = calcCalculate();
      calcDisplay = String(result);
      calcValue = null;
      calcOperator = null;
      calcWaitingForValue = true;
      calcUpdateDisplay();
    }
  }

  function calcClear() {
    calcDisplay = "0";
    calcValue = null;
    calcOperator = null;
    calcWaitingForValue = false;
    calcUpdateDisplay();
  }

  // Currency Conversion with real-time rates
  let currencyRates = {};
  let cryptoRates = {};
  let currencyRatesLoaded = false;
  let cryptoRatesLoaded = false;

  const cryptoIds = {
    BTC: "bitcoin",
    ETH: "ethereum",
    BNB: "binancecoin",
    SOL: "solana",
    XRP: "ripple",
    ADA: "cardano",
    DOGE: "dogecoin",
    DOT: "polkadot",
    MATIC: "matic-network",
    LTC: "litecoin",
    AVAX: "avalanche-2",
    USDT: "tether",
    USDC: "usd-coin",
  };

  async function loadCurrencyRates() {
    try {
      const response = await fetch(
        "https://api.exchangerate-api.com/v4/latest/USD",
        { signal },
      );
      const data = await response.json();
      currencyRates = data.rates;
      currencyRates.USD = 1; // Ensure USD is base
      currencyRatesLoaded = true;
      byId("currency-status").textContent =
        "Exchange rates updated: " + new Date().toLocaleTimeString();
      byId("currency-status").classList.remove("text-error");
      byId("currency-status").classList.add("text-success");
      // Auto-convert on load
      convertCurrency();
    } catch (error) {
      console.error("Failed to load currency rates:", error);
      // Fallback to approximate rates
      currencyRates = {
        USD: 1,
        EUR: 0.92,
        GBP: 0.79,
        CNY: 7.24,
        JPY: 149.5,
        KRW: 1320,
        AUD: 1.52,
        CAD: 1.35,
        CHF: 0.88,
        INR: 83.0,
        SGD: 1.34,
        HKD: 7.82,
      };
      currencyRatesLoaded = true;
      byId("currency-status").textContent =
        "Using cached rates. Real-time rates unavailable.";
      byId("currency-status").classList.add("text-warning");
      convertCurrency();
    }
  }

  async function loadCryptoRates() {
    try {
      const cryptoList = Object.values(cryptoIds).join(",");
      const response = await fetch(
        `https://api.coingecko.com/api/v3/simple/price?ids=${cryptoList}&vs_currencies=usd`,
        { signal },
      );
      const data = await response.json();

      // Convert to our format
      for (const [code, id] of Object.entries(cryptoIds)) {
        if (data[id] && data[id].usd) {
          cryptoRates[code] = data[id].usd;
        }
      }
      cryptoRatesLoaded = true;
      convertCurrency();
    } catch (error) {
      console.error("Failed to load crypto rates:", error);
      // Fallback to approximate rates (as of a recent date - user should know these are approximate)
      cryptoRates = {
        BTC: 43000,
        ETH: 2600,
        BNB: 310,
        SOL: 100,
        XRP: 0.62,
        ADA: 0.5,
        DOGE: 0.08,
        DOT: 7.5,
        MATIC: 0.85,
        LTC: 72,
        AVAX: 38,
        USDT: 1.0,
        USDC: 1.0,
      };
      cryptoRatesLoaded = true;
      byId("currency-status").textContent =
        "Using cached rates. Real-time crypto rates unavailable.";
      byId("currency-status").classList.add("text-warning");
      convertCurrency();
    }
  }

  function isCrypto(currency) {
    return cryptoIds.hasOwnProperty(currency);
  }

  function convertCurrency() {
    const resultElement = byId("currency-result");
    if (!currencyRatesLoaded || !cryptoRatesLoaded) {
      resultElement.value = "Loading rates...";
      return;
    }

    const from = byId("currency-from").value;
    const to = byId("currency-to").value;
    const amount = parseFloat(byId("currency-amount").value) || 0;

    if (from === to) {
      byId("currency-result").value = amount.toFixed(8);
      return;
    }

    let result;

    // Convert to USD first
    let usdAmount;
    if (isCrypto(from)) {
      // Crypto to USD
      usdAmount = amount * (cryptoRates[from] || 0);
    } else {
      // Fiat to USD
      usdAmount = amount / (currencyRates[from] || 1);
    }

    // Convert from USD to target
    if (isCrypto(to)) {
      // USD to Crypto
      result = usdAmount / (cryptoRates[to] || 1);
      byId("currency-result").value = result.toFixed(8);
    } else {
      // USD to Fiat
      result = usdAmount * (currencyRates[to] || 1);
      byId("currency-result").value = result.toFixed(2);
    }
  }

  // Load rates on page load

  byId("currency-amount").addEventListener("input", convertCurrency);
  byId("currency-from").addEventListener("change", convertCurrency);
  byId("currency-to").addEventListener("change", convertCurrency);

  // Temperature Conversion
  function convertTemp(from) {
    let c, f, k;
    const val = parseFloat(byId(`temp-${from}`).value) || 0;
    if (from === "c") {
      c = val;
      f = (c * 9) / 5 + 32;
      k = c + 273.15;
    } else if (from === "f") {
      f = val;
      c = ((f - 32) * 5) / 9;
      k = c + 273.15;
    } else if (from === "k") {
      k = val;
      c = k - 273.15;
      f = (c * 9) / 5 + 32;
    }
    if (from !== "c") byId("temp-c").value = c.toFixed(2);
    if (from !== "f") byId("temp-f").value = f.toFixed(2);
    if (from !== "k") byId("temp-k").value = k.toFixed(2);
  }

  // Weight Conversion
  function convertWeight(from) {
    let kg, lb, g, oz;
    const val = parseFloat(byId(`weight-${from}`).value) || 0;
    if (from === "kg") {
      kg = val;
      lb = kg * 2.20462;
      g = kg * 1000;
      oz = kg * 35.274;
    } else if (from === "lb") {
      lb = val;
      kg = lb / 2.20462;
      g = kg * 1000;
      oz = lb * 16;
    } else if (from === "g") {
      g = val;
      kg = g / 1000;
      lb = kg * 2.20462;
      oz = g / 28.3495;
    } else if (from === "oz") {
      oz = val;
      kg = oz / 35.274;
      lb = oz / 16;
      g = oz * 28.3495;
    }
    if (from !== "kg") byId("weight-kg").value = kg.toFixed(4);
    if (from !== "lb") byId("weight-lb").value = lb.toFixed(4);
    if (from !== "g") byId("weight-g").value = g.toFixed(2);
    if (from !== "oz") byId("weight-oz").value = oz.toFixed(4);
  }

  // Length Conversion
  function convertLength(from) {
    let m, ft, km, mi, cm, inVal;
    const val = parseFloat(byId(`length-${from}`).value) || 0;
    if (from === "m") {
      m = val;
      ft = m * 3.28084;
      km = m / 1000;
      mi = m / 1609.34;
      cm = m * 100;
      inVal = m * 39.3701;
    } else if (from === "ft") {
      ft = val;
      m = ft / 3.28084;
      km = m / 1000;
      mi = ft / 5280;
      cm = m * 100;
      inVal = ft * 12;
    } else if (from === "km") {
      km = val;
      m = km * 1000;
      ft = m * 3.28084;
      mi = km / 1.60934;
      cm = m * 100;
      inVal = m * 39.3701;
    } else if (from === "mi") {
      mi = val;
      km = mi * 1.60934;
      m = km * 1000;
      ft = mi * 5280;
      cm = m * 100;
      inVal = mi * 63360;
    } else if (from === "cm") {
      cm = val;
      m = cm / 100;
      ft = m * 3.28084;
      km = m / 1000;
      mi = m / 1609.34;
      inVal = cm / 2.54;
    } else if (from === "in") {
      inVal = val;
      cm = inVal * 2.54;
      m = cm / 100;
      ft = inVal / 12;
      km = m / 1000;
      mi = ft / 5280;
    }
    if (from !== "m") byId("length-m").value = m.toFixed(4);
    if (from !== "ft") byId("length-ft").value = ft.toFixed(4);
    if (from !== "km") byId("length-km").value = km.toFixed(6);
    if (from !== "mi") byId("length-mi").value = mi.toFixed(6);
    if (from !== "cm") byId("length-cm").value = cm.toFixed(2);
    if (from !== "in") byId("length-in").value = inVal.toFixed(4);
  }

  // Encryption/Decryption
  root.querySelectorAll("[data-encrypt-mode]").forEach((tab) => {
    tab.addEventListener("click", () => {
      root
        .querySelectorAll("[data-encrypt-mode]")
        .forEach((t) => t.classList.remove("tab-active"));
      tab.classList.add("tab-active");
    });
  });

  byId("encrypt-method").addEventListener("change", function () {
    const method = this.value;
    const keyGroup = byId("encrypt-key-group");
    const keyInput = byId("encrypt-key");
    const keyLabel = byId("encrypt-key-label");
    const keyHint = byId("encrypt-key-hint");

    if (method === "atbash" || method === "rot13" || method === "reverse") {
      keyGroup.style.display = "none";
    } else {
      keyGroup.style.display = "block";
      if (method === "caesar") {
        keyInput.type = "number";
        keyInput.value = "3";
        keyInput.min = "1";
        keyInput.max = "25";
        keyLabel.textContent = "Key (Shift for Caesar Cipher)";
        keyHint.textContent = "Enter a number between 1 and 25";
      } else if (method === "vigenere" || method === "xor") {
        keyInput.type = "text";
        keyInput.value = "";
        keyInput.removeAttribute("min");
        keyInput.removeAttribute("max");
        keyLabel.textContent = "Key (Text)";
        keyHint.textContent =
          method === "vigenere"
            ? 'Enter a text key (e.g., "SECRET")'
            : "Enter a text key for XOR encryption";
      } else if (method === "railfence") {
        keyInput.type = "number";
        keyInput.value = "3";
        keyInput.min = "2";
        keyInput.max = "20";
        keyLabel.textContent = "Key (Number of Rails)";
        keyHint.textContent = "Enter the number of rails (2-20)";
      } else if (method === "bacon") {
        keyGroup.style.display = "none";
      }
    }
  });

  function processEncrypt() {
    const mode = root
      .querySelector("[data-encrypt-mode].tab-active")
      .getAttribute("data-encrypt-mode");
    const method = byId("encrypt-method").value;
    const input = byId("encrypt-input").value;
    const key = byId("encrypt-key").value;
    let output = "";

    try {
      if (method === "caesar") {
        const shift = parseInt(key) || 3;
        output = caesarCipher(input, mode === "encrypt" ? shift : -shift);
      } else if (method === "atbash") {
        output = atbashCipher(input);
      } else if (method === "rot13") {
        output = caesarCipher(input, mode === "encrypt" ? 13 : -13);
      } else if (method === "vigenere") {
        output = vigenereCipher(input, key, mode === "encrypt");
      } else if (method === "xor") {
        output = xorCipher(input, key, mode === "encrypt");
      } else if (method === "railfence") {
        const rails = parseInt(key) || 3;
        output = railFenceCipher(input, rails, mode === "encrypt");
      } else if (method === "bacon") {
        output = baconCipher(input, mode === "encrypt");
      } else if (method === "reverse") {
        output = input.split("").reverse().join("");
      }
    } catch (e) {
      output = "Error: " + e.message;
    }

    byId("encrypt-output").value = output;
  }

  function caesarCipher(text, shift) {
    return text
      .split("")
      .map((char) => {
        if (char.match(/[a-z]/i)) {
          const code = char.charCodeAt(0);
          const base = code >= 65 && code <= 90 ? 65 : 97;
          return String.fromCharCode(((code - base + shift + 26) % 26) + base);
        }
        return char;
      })
      .join("");
  }

  function atbashCipher(text) {
    return text
      .split("")
      .map((char) => {
        if (char.match(/[a-z]/i)) {
          const code = char.charCodeAt(0);
          const base = code >= 65 && code <= 90 ? 65 : 97;
          const offset = code - base;
          return String.fromCharCode(25 - offset + base);
        }
        return char;
      })
      .join("");
  }

  function vigenereCipher(text, key, encrypt) {
    if (!key) return text;
    key = key.toUpperCase().replace(/[^A-Z]/g, "");
    if (!key) return text;

    let keyIndex = 0;
    return text
      .split("")
      .map((char) => {
        if (char.match(/[a-z]/i)) {
          const code = char.charCodeAt(0);
          const base = code >= 65 && code <= 90 ? 65 : 97;
          const offset = code - base;
          const keyOffset = key.charCodeAt(keyIndex % key.length) - 65;
          const newOffset = encrypt
            ? (offset + keyOffset) % 26
            : (offset - keyOffset + 26) % 26;
          keyIndex++;
          return String.fromCharCode(newOffset + base);
        }
        return char;
      })
      .join("");
  }

  function xorCipher(text, key, encrypt) {
    if (!key) return text;
    let keyIndex = 0;
    return text
      .split("")
      .map((char) => {
        const keyChar = key.charCodeAt(keyIndex % key.length);
        const result = char.charCodeAt(0) ^ keyChar;
        keyIndex++;
        return String.fromCharCode(result);
      })
      .join("");
  }

  function railFenceCipher(text, rails, encrypt) {
    if (rails < 2) return text;

    if (encrypt) {
      const fence = Array(rails)
        .fill(null)
        .map(() => []);
      let rail = 0;
      let direction = 1;

      for (let i = 0; i < text.length; i++) {
        fence[rail].push(text[i]);
        rail += direction;
        if (rail === 0 || rail === rails - 1) direction = -direction;
      }

      return fence.flat().join("");
    } else {
      const pattern = [];
      let rail = 0;
      let direction = 1;

      for (let i = 0; i < text.length; i++) {
        pattern.push(rail);
        rail += direction;
        if (rail === 0 || rail === rails - 1) direction = -direction;
      }

      const fence = Array(rails)
        .fill(null)
        .map(() => []);
      let index = 0;

      for (let r = 0; r < rails; r++) {
        for (let i = 0; i < pattern.length; i++) {
          if (pattern[i] === r) {
            fence[r].push(text[index++]);
          }
        }
      }

      let result = "";
      rail = 0;
      direction = 1;
      const indices = Array(rails).fill(0);

      for (let i = 0; i < text.length; i++) {
        result += fence[rail][indices[rail]++];
        rail += direction;
        if (rail === 0 || rail === rails - 1) direction = -direction;
      }

      return result;
    }
  }

  function baconCipher(text, encrypt) {
    const baconMap = {
      A: "AAAAA",
      B: "AAAAB",
      C: "AAABA",
      D: "AAABB",
      E: "AABAA",
      F: "AABAB",
      G: "AABBA",
      H: "AABBB",
      I: "ABAAA",
      J: "ABAAB",
      K: "ABABA",
      L: "ABABB",
      M: "ABBAA",
      N: "ABBAB",
      O: "ABBBA",
      P: "ABBBB",
      Q: "BAAAA",
      R: "BAAAB",
      S: "BAABA",
      T: "BAABB",
      U: "BABAA",
      V: "BABAB",
      W: "BABBA",
      X: "BABBB",
      Y: "BBAAA",
      Z: "BBAAB",
    };

    if (encrypt) {
      return text
        .toUpperCase()
        .split("")
        .map((char) => {
          if (char.match(/[A-Z]/)) {
            return baconMap[char] || char;
          }
          return char;
        })
        .join(" ");
    } else {
      const reverseMap = {};
      for (const [char, code] of Object.entries(baconMap)) {
        reverseMap[code] = char;
      }

      return text
        .split(/\s+/)
        .map((code) => {
          return reverseMap[code] || code;
        })
        .join("");
    }
  }

  // Encode/Decode
  root.querySelectorAll("[data-encode-mode]").forEach((tab) => {
    tab.addEventListener("click", () => {
      root
        .querySelectorAll("[data-encode-mode]")
        .forEach((t) => t.classList.remove("tab-active"));
      tab.classList.add("tab-active");
    });
  });

  function processEncode() {
    const mode = root
      .querySelector("[data-encode-mode].tab-active")
      .getAttribute("data-encode-mode");
    const method = byId("encode-method").value;
    const input = byId("encode-input").value;
    let output = "";

    try {
      if (method === "base64") {
        output =
          mode === "encode"
            ? btoa(unescape(encodeURIComponent(input)))
            : decodeURIComponent(escape(atob(input)));
      } else if (method === "url") {
        output =
          mode === "encode"
            ? encodeURIComponent(input)
            : decodeURIComponent(input);
      } else if (method === "hex") {
        if (mode === "encode") {
          output = input
            .split("")
            .map((c) => c.charCodeAt(0).toString(16).padStart(2, "0"))
            .join(" ");
        } else {
          const hex = input.replace(/\s+/g, "");
          output =
            hex
              .match(/.{1,2}/g)
              ?.map((h) => String.fromCharCode(parseInt(h, 16)))
              .join("") || "";
        }
      } else if (method === "binary") {
        if (mode === "encode") {
          output = input
            .split("")
            .map((c) => c.charCodeAt(0).toString(2).padStart(8, "0"))
            .join(" ");
        } else {
          const binary = input.replace(/\s+/g, "");
          output =
            binary
              .match(/.{1,8}/g)
              ?.map((b) => String.fromCharCode(parseInt(b, 2)))
              .join("") || "";
        }
      } else if (method === "html") {
        if (mode === "encode") {
          const div = document.createElement("div");
          div.textContent = input;
          output = div.innerHTML;
        } else {
          const div = document.createElement("div");
          div.innerHTML = input;
          output = div.textContent || div.innerText || "";
        }
      } else if (method === "ascii") {
        if (mode === "encode") {
          output = input
            .split("")
            .map((c) => c.charCodeAt(0))
            .join(" ");
        } else {
          output = input
            .split(/\s+/)
            .map((n) => String.fromCharCode(parseInt(n)))
            .join("");
        }
      } else if (method === "morse") {
        output = morseCode(input, mode === "encode");
      } else if (method === "unicode") {
        if (mode === "encode") {
          output = input
            .split("")
            .map((c) => "\\u" + c.charCodeAt(0).toString(16).padStart(4, "0"))
            .join("");
        } else {
          output = input.replace(/\\u([0-9a-fA-F]{4})/g, (match, hex) =>
            String.fromCharCode(parseInt(hex, 16)),
          );
        }
      } else if (method === "punycode") {
        try {
          if (mode === "encode") {
            output = input
              .split("")
              .map((c) => "xn--" + c.charCodeAt(0).toString(36))
              .join("-");
          } else {
            output = input
              .split("-")
              .map((part) => {
                if (part.startsWith("xn--")) {
                  return String.fromCharCode(parseInt(part.substring(4), 36));
                }
                return part;
              })
              .join("");
          }
        } catch (e) {
          output = "Error: " + e.message;
        }
      }
    } catch (e) {
      output = "Error: " + e.message;
    }

    byId("encode-output").value = output;
  }

  function morseCode(text, encode) {
    const morseMap = {
      A: ".-",
      B: "-...",
      C: "-.-.",
      D: "-..",
      E: ".",
      F: "..-.",
      G: "--.",
      H: "....",
      I: "..",
      J: ".---",
      K: "-.-",
      L: ".-..",
      M: "--",
      N: "-.",
      O: "---",
      P: ".--.",
      Q: "--.-",
      R: ".-.",
      S: "...",
      T: "-",
      U: "..-",
      V: "...-",
      W: ".--",
      X: "-..-",
      Y: "-.--",
      Z: "--..",
      0: "-----",
      1: ".----",
      2: "..---",
      3: "...--",
      4: "....-",
      5: ".....",
      6: "-....",
      7: "--...",
      8: "---..",
      9: "----.",
      ".": ".-.-.-",
      ",": "--..--",
      "?": "..--..",
      "'": ".----.",
      "!": "-.-.--",
      "/": "-..-.",
      "(": "-.--.",
      ")": "-.--.-",
      "&": ".-...",
      ":": "---...",
      ";": "-.-.-.",
      "=": "-...-",
      "+": ".-.-.",
      "-": "-....-",
      _: "..--.-",
      '"': ".-..-.",
      $: "...-..-",
      "@": ".--.-.",
    };

    if (encode) {
      return text
        .toUpperCase()
        .split("")
        .map((char) => {
          if (char === " ") return "/";
          return morseMap[char] || char;
        })
        .join(" ");
    } else {
      const reverseMap = {};
      for (const [char, code] of Object.entries(morseMap)) {
        reverseMap[code] = char;
      }

      return text
        .split(" ")
        .map((code) => {
          if (code === "/") return " ";
          return reverseMap[code] || code;
        })
        .join("");
    }
  }

  // Hash Functions
  async function generateHash() {
    const algorithm = byId("hash-algorithm").value;
    const input = byId("hash-input").value;
    const output = byId("hash-output");

    if (!input) {
      output.value = "";
      return;
    }

    try {
      if (algorithm === "md5") {
        const hash = md5Hex(input);
        output.value = hash;
      } else {
        // Use Web Crypto API for SHA
        const encoder = new TextEncoder();
        const data = encoder.encode(input);
        let hashBuffer;

        if (algorithm === "sha1") {
          hashBuffer = await crypto.subtle.digest("SHA-1", data);
        } else if (algorithm === "sha256") {
          hashBuffer = await crypto.subtle.digest("SHA-256", data);
        } else if (algorithm === "sha384") {
          hashBuffer = await crypto.subtle.digest("SHA-384", data);
        } else if (algorithm === "sha512") {
          hashBuffer = await crypto.subtle.digest("SHA-512", data);
        }

        const hashArray = Array.from(new Uint8Array(hashBuffer));
        const hashHex = hashArray
          .map((b) => b.toString(16).padStart(2, "0"))
          .join("");
        output.value = hashHex;
      }
    } catch (e) {
      output.value = "Error: " + e.message;
    }
  }

  byId("hash-algorithm").addEventListener("change", generateHash);

  function verifyMD5() {
    const input = byId("md5-verify-input").value;
    const hashToCompare = byId("md5-verify-hash").value.trim().toLowerCase();
    const resultAlert = byId("md5-verify-result");
    const message = byId("md5-verify-message");

    if (!input || !hashToCompare) {
      resultAlert.className = "alert";
      message.textContent = "Enter text and hash to verify";
      return;
    }

    try {
      const computedHash = md5Hex(input);
      const match = computedHash === hashToCompare;

      if (match) {
        resultAlert.className = "alert alert-success";
        message.textContent = "✓ MD5 hash matches! Verification successful.";
      } else {
        resultAlert.className = "alert alert-error";
        message.textContent = "✗ MD5 hash does not match! Verification failed.";
      }
    } catch (e) {
      resultAlert.className = "alert alert-warning";
      message.textContent = "Error: " + e.message;
    }
  }

  async function verifySHA() {
    const input = byId("sha-verify-input").value;
    const hashToCompare = byId("sha-verify-hash").value.trim().toLowerCase();
    const algorithm = byId("sha-verify-algorithm").value;
    const resultAlert = byId("sha-verify-result");
    const message = byId("sha-verify-message");

    if (!input || !hashToCompare) {
      resultAlert.className = "alert";
      message.textContent = "Enter text and hash to verify";
      return;
    }

    try {
      const encoder = new TextEncoder();
      const data = encoder.encode(input);
      let hashBuffer;

      if (algorithm === "sha1") {
        hashBuffer = await crypto.subtle.digest("SHA-1", data);
      } else if (algorithm === "sha256") {
        hashBuffer = await crypto.subtle.digest("SHA-256", data);
      } else if (algorithm === "sha384") {
        hashBuffer = await crypto.subtle.digest("SHA-384", data);
      } else if (algorithm === "sha512") {
        hashBuffer = await crypto.subtle.digest("SHA-512", data);
      }

      const hashArray = Array.from(new Uint8Array(hashBuffer));
      const computedHash = hashArray
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("")
        .toLowerCase();
      const match = computedHash === hashToCompare;

      if (match) {
        resultAlert.className = "alert alert-success";
        message.textContent = `✓ ${algorithm.toUpperCase()} hash matches! Verification successful.`;
      } else {
        resultAlert.className = "alert alert-error";
        message.textContent = `✗ ${algorithm.toUpperCase()} hash does not match! Verification failed.`;
      }
    } catch (e) {
      resultAlert.className = "alert alert-warning";
      message.textContent = "Error: " + e.message;
    }
  }

  byId("sha-verify-algorithm").addEventListener("change", verifySHA);

  // Copy to clipboard
  function copyToClipboard(id) {
    const text = byId(id).value;
    navigator.clipboard.writeText(text).then(() => {
      alert("Copied to clipboard!");
    });
  }

  let ratesRequested = false;
  function refresh() {
    refreshActiveTool();
    if (active() === "currency" && !ratesRequested) {
      ratesRequested = true;
      loadCurrencyRates();
      loadCryptoRates();
    }
  }
  refresh();
  return {
    calcClear,
    calcEquals,
    calcInput,
    calcOperation,
    convertCurrency,
    convertLength,
    convertTemp,
    convertWeight,
    copyToClipboard,
    generateHash,
    processEncode,
    processEncrypt,
    verifyMD5,
    verifySHA,
    refresh,
    dispose() {
      controller.abort();
      clearInterval(refreshTimer);
      document.removeEventListener("visibilitychange", refreshActiveTool);
    },
  };
}
