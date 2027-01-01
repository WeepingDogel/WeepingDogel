// Keep the original calculator and converters scoped to the mounted tools page.
export function mountTools(root, active) {
  const byId = (id) => root.querySelector("#" + id);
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

  refreshActiveTool();
  return {
    calcClear,
    calcEquals,
    calcInput,
    calcOperation,
    convertLength,
    convertTemp,
    convertWeight,
    refresh: refreshActiveTool,
    dispose() {
      clearInterval(refreshTimer);
      document.removeEventListener("visibilitychange", refreshActiveTool);
    },
  };
}
