import {
  convertNumber,
  MAX_DIGITS,
  placeAbbreviation,
  sanitizeDigits
} from "./converter.js";

const palette = [
  "#0077b6",
  "#de5c22",
  "#16824f",
  "#c23868",
  "#6750c9",
  "#a06d16",
  "#1f6fe5",
  "#c7352c",
  "#268596"
];

const input = document.querySelector("#number-input");
const clearButton = document.querySelector("#clear-button");
const resultElement = document.querySelector("#result");
const legendElement = document.querySelector("#legend");
const digitCountElement = document.querySelector("#digit-count");

input.addEventListener("input", () => {
  const filtered = sanitizeDigits(input.value);

  if (filtered !== input.value) {
    input.value = filtered;
  }

  render();
});

clearButton.addEventListener("click", () => {
  input.value = "";
  input.focus();
  render();
});

render();
registerServiceWorker();

function render() {
  const conversion = convertNumber(input.value);
  clearButton.hidden = input.value.length === 0;
  resultElement.replaceChildren();
  legendElement.replaceChildren();

  if (conversion.errorMessage) {
    resultElement.className = "result-text error-text";
    resultElement.textContent = conversion.errorMessage;
    digitCountElement.textContent = `${sanitizeDigits(input.value).length} / ${MAX_DIGITS}`;
    return;
  }

  resultElement.className = "result-text";
  digitCountElement.textContent = input.value.length > 0
    ? `${sanitizeDigits(input.value).length} / ${MAX_DIGITS}`
    : "";

  for (const segment of conversion.segments) {
    const span = document.createElement("span");
    span.textContent = segment.text;

    if (segment.place === null) {
      span.className = "separator";
    } else {
      span.className = "segment";
      span.style.setProperty("--segment-color", colorForPlace(segment.place));
    }

    resultElement.append(span);
  }

  const places = [...new Set(conversion.segments
    .map((segment) => segment.place)
    .filter((place) => place !== null))]
    .sort((left, right) => right - left);

  for (const place of places) {
    const item = document.createElement("div");
    item.className = "legend-item";

    const dot = document.createElement("span");
    dot.className = "legend-dot";
    dot.style.setProperty("--segment-color", colorForPlace(place));

    const label = document.createElement("span");
    label.textContent = placeAbbreviation(place);

    item.append(dot, label);
    legendElement.append(item);
  }
}

function colorForPlace(place) {
  return palette[place % palette.length];
}

function registerServiceWorker() {
  if (!("serviceWorker" in navigator)) {
    return;
  }

  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./service-worker.js");
  });
}
