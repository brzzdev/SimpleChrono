import * as chrono from "https://cdn.jsdelivr.net/npm/chrono-node@2.7.8/+esm";

const input = document.getElementById("inputText");
const button = document.getElementById("parseButton");
const result = document.getElementById("result");
const themeToggle = document.getElementById("themeToggle");

const localZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
const THEME_KEY = "simple-chrono-theme";

function normalizeTimeZoneWords(text) {
  return text
    .replace(/\bEastern\b/gi, "ET")
    .replace(/\bCentral\b/gi, "CT")
    .replace(/\bMountain\b/gi, "MT")
    .replace(/\bPacific\b/gi, "PT");
}

function usDstStart(year) {
  const marchFirst = new Date(Date.UTC(year, 2, 1));
  const firstSundayOffset = (7 - marchFirst.getUTCDay()) % 7;
  const secondSunday = 1 + firstSundayOffset + 7;
  return new Date(Date.UTC(year, 2, secondSunday, 7));
}

function usDstEnd(year) {
  const novFirst = new Date(Date.UTC(year, 10, 1));
  const firstSundayOffset = (7 - novFirst.getUTCDay()) % 7;
  const firstSunday = 1 + firstSundayOffset;
  return new Date(Date.UTC(year, 10, firstSunday, 6));
}

const timezoneOptions = {
  ET: {
    timezoneOffsetDuringDst: -240,
    timezoneOffsetNonDst: -300,
    dstStart: usDstStart,
    dstEnd: usDstEnd,
  },
  CT: {
    timezoneOffsetDuringDst: -300,
    timezoneOffsetNonDst: -360,
    dstStart: usDstStart,
    dstEnd: usDstEnd,
  },
  MT: {
    timezoneOffsetDuringDst: -360,
    timezoneOffsetNonDst: -420,
    dstStart: usDstStart,
    dstEnd: usDstEnd,
  },
  PT: {
    timezoneOffsetDuringDst: -420,
    timezoneOffsetNonDst: -480,
    dstStart: usDstStart,
    dstEnd: usDstEnd,
  },
};

function formatLocal(dt) {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "full",
    timeStyle: "long",
  }).format(dt);
}

function render(content) {
  result.innerHTML = content;
}

function applyTheme(theme) {
  if (theme === "dark") {
    document.body.classList.add("dark");
    document.body.classList.remove("light");
    themeToggle.textContent = "Light mode";
    return;
  }

  document.body.classList.add("light");
  document.body.classList.remove("dark");
  themeToggle.textContent = "Dark mode";
}

function initializeTheme() {
  const savedTheme = localStorage.getItem(THEME_KEY);
  if (savedTheme === "light" || savedTheme === "dark") {
    applyTheme(savedTheme);
    return;
  }

  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  applyTheme(prefersDark ? "dark" : "light");
}

function toggleTheme() {
  const isDark = document.body.classList.contains("dark");
  const nextTheme = isDark ? "light" : "dark";
  applyTheme(nextTheme);
  localStorage.setItem(THEME_KEY, nextTheme);
}

function parseInput() {
  const raw = input.value.trim();
  if (!raw) {
    render('<p class="muted">Type a phrase above to parse in real time.</p>');
    return;
  }

  const normalized = normalizeTimeZoneWords(raw);
  const parsed = chrono.parse(normalized, new Date(), {
    forwardDate: true,
    timezones: timezoneOptions,
  });

  if (parsed.length === 0) {
    render('<p class="muted">No date/time found. Try a clearer phrase.</p>');
    return;
  }

  const top = parsed[0];
  const date = top.start.date();

  render(`
    <p><strong>Interpreted as:</strong> ${top.text}</p>
    <p><strong>Your local time (${localZone}):</strong> ${formatLocal(date)}</p>
  `);
}

initializeTheme();
themeToggle.addEventListener("click", toggleTheme);
button.addEventListener("click", parseInput);
input.addEventListener("input", parseInput);
input.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    parseInput();
  }
});
