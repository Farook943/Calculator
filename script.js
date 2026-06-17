const display = document.querySelector("#display");
const expression = document.querySelector("#expression");
const keypad = document.querySelector(".keypad");
const themeToggle = document.querySelector(".theme-toggle");
const themeIcon = document.querySelector(".theme-toggle__icon");

const state = {
  current: "0",
  previous: null,
  operator: null,
  shouldResetDisplay: false,
  justCalculated: false
};

const operators = {
  "+": { label: "+", calculate: (a, b) => a + b },
  "-": { label: "-", calculate: (a, b) => a - b },
  "*": { label: "x", calculate: (a, b) => a * b },
  "/": { label: "/", calculate: (a, b) => b === 0 ? "Error" : a / b }
};

function updateDisplay() {
  display.value = formatNumber(state.current);

  if (state.operator && state.previous !== null) {
    expression.textContent = `${formatNumber(state.previous)} ${operators[state.operator].label}`;
    return;
  }

  expression.textContent = state.justCalculated ? "Result" : "Ready";
}

function formatNumber(value) {
  if (value === "Error") return value;
  if (value === "-0") return "-0";
  if (value.endsWith(".")) return value;

  const number = Number(value);
  if (!Number.isFinite(number)) return "Error";

  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 10
  }).format(number);
}

function inputNumber(number) {
  if (state.current === "Error" || state.shouldResetDisplay) {
    state.current = number;
    state.shouldResetDisplay = false;
  } else if (state.current === "0") {
    state.current = number;
  } else if (state.current === "-0") {
    state.current = `-${number}`;
  } else if (state.current.replace("-", "").length < 14) {
    state.current += number;
  }

  state.justCalculated = false;
  updateDisplay();
}

function inputDecimal() {
  if (state.current === "Error" || state.shouldResetDisplay) {
    state.current = "0.";
    state.shouldResetDisplay = false;
  } else if (!state.current.includes(".")) {
    state.current += ".";
  }

  state.justCalculated = false;
  updateDisplay();
}

function chooseOperator(operator) {
  if (state.current === "Error") return;

  if (state.operator && !state.shouldResetDisplay) {
    calculate();
  }

  state.previous = state.current;
  state.operator = operator;
  state.shouldResetDisplay = true;
  state.justCalculated = false;
  updateDisplay();
}

function calculate() {
  if (!state.operator || state.previous === null || state.current === "Error") return;

  const previous = Number(state.previous);
  const current = Number(state.current);
  const result = operators[state.operator].calculate(previous, current);

  if (result === "Error") {
    state.current = "Error";
  } else {
    state.current = String(roundResult(result));
  }

  state.previous = null;
  state.operator = null;
  state.shouldResetDisplay = true;
  state.justCalculated = true;
  updateDisplay();
}

function roundResult(number) {
  return Math.round((number + Number.EPSILON) * 1e10) / 1e10;
}

function clearCalculator() {
  state.current = "0";
  state.previous = null;
  state.operator = null;
  state.shouldResetDisplay = false;
  state.justCalculated = false;
  updateDisplay();
}

function deleteDigit() {
  if (state.current === "Error" || state.shouldResetDisplay) {
    state.current = "0";
    state.shouldResetDisplay = false;
  } else if (state.current.length === 1 || (state.current.length === 2 && state.current.startsWith("-"))) {
    state.current = "0";
  } else {
    state.current = state.current.slice(0, -1);
  }

  updateDisplay();
}

function toggleSign() {
  if (state.current === "Error" || state.current === "0") return;
  state.current = state.current.startsWith("-") ? state.current.slice(1) : `-${state.current}`;
  updateDisplay();
}

function percent() {
  if (state.current === "Error") return;
  state.current = String(roundResult(Number(state.current) / 100));
  updateDisplay();
}

function handleAction(action) {
  const actions = {
    clear: clearCalculator,
    delete: deleteDigit,
    decimal: inputDecimal,
    calculate,
    "toggle-sign": toggleSign,
    percent
  };

  actions[action]?.();
}

keypad.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;

  if (button.dataset.number) inputNumber(button.dataset.number);
  if (button.dataset.operator) chooseOperator(button.dataset.operator);
  if (button.dataset.action) handleAction(button.dataset.action);
});

document.addEventListener("keydown", (event) => {
  const key = event.key;

  if (/^\d$/.test(key)) inputNumber(key);
  if (key === ".") inputDecimal();
  if (["+", "-", "*", "/"].includes(key)) chooseOperator(key);
  if (key === "Enter" || key === "=") {
    event.preventDefault();
    calculate();
  }
  if (key === "Backspace") deleteDigit();
  if (key === "Escape") clearCalculator();
  if (key === "%") percent();
});

themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark");
  const isDark = document.body.classList.contains("dark");
  themeIcon.textContent = isDark ? "L" : "D";
  localStorage.setItem("calculator-theme", isDark ? "dark" : "light");
});

if (localStorage.getItem("calculator-theme") === "dark") {
  document.body.classList.add("dark");
  themeIcon.textContent = "L";
}

updateDisplay();
