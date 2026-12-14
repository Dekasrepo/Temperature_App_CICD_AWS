const form = document.querySelector("#converter-form");
const temperatureInput = document.querySelector("#temperature");
const unitSelect = document.querySelector("#unit");
const resultValue = document.querySelector("#result-value");
const resultDetail = document.querySelector("#result-detail");
const resetButton = document.querySelector("#reset");

function formatTemperature(value) {
  return Number(value.toFixed(2)).toString();
}

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const inputValue = Number(temperatureInput.value);
  if (!Number.isFinite(inputValue) || temperatureInput.value.trim() === "") {
    resultValue.textContent = "Invalid input";
    resultDetail.textContent = "Enter a valid temperature.";
    return;
  }

  const inputUnit = unitSelect.value;
  const isCelsius = inputUnit === "celsius";
  const convertedValue = isCelsius
    ? (inputValue * 9 / 5) + 32
    : (inputValue - 32) * 5 / 9;
  const outputUnit = isCelsius ? "°F" : "°C";
  const inputSymbol = isCelsius ? "°C" : "°F";

  resultValue.textContent = `${formatTemperature(convertedValue)} ${outputUnit}`;
  resultDetail.textContent = `${formatTemperature(inputValue)} ${inputSymbol} converted to ${outputUnit}`;
});

resetButton.addEventListener("click", () => {
  form.reset();
  resultValue.textContent = "—";
  resultDetail.textContent = "Enter a value to get started.";
  temperatureInput.focus();
});
