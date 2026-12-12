const form = document.getElementById("habit-form");
const input = document.getElementById("habit-name");
const list = document.getElementById("habit-list");
const empty = document.getElementById("empty-state");
const status = document.getElementById("status");
const progress = document.querySelector("progress");
const summary = document.getElementById("progress-summary");
const storageKey = "habit-tracker-v1";
let storageWarning = "";
function localDay(date = new Date()) {
  return date.getFullYear() + "-" + String(date.getMonth() + 1).padStart(2, "0") + "-" + String(date.getDate()).padStart(2, "0");
}
let activeDay = localDay();
const habits = [];
function decodeHabits(raw, day) {
  const saved = JSON.parse(raw);
  if (!saved || !Array.isArray(saved.habits)) throw new Error("Invalid saved habits");
  const seen = new Set();
  return saved.habits.flatMap(habit => {
    if (!habit || typeof habit.name !== "string") return [];
    const name = habit.name.trim();
    const key = name.toLowerCase();
    if (!name || name.length > 80 || seen.has(key)) return [];
    seen.add(key);
    return [{ name, done: saved.day === day && habit.done === true }];
  });
}
function loadHabits() {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return;
    habits.push(...decodeHabits(raw, activeDay));
  } catch {
    storageWarning = "Saved habits could not be loaded. Storage may be unavailable.";
  }
}
function saveHabits() {
  try {
    localStorage.setItem(storageKey, JSON.stringify({ day: activeDay, habits }));
    storageWarning = "";
  } catch {
    storageWarning = "Changes could not be saved. Keep this page open to retain them.";
  }
  (document.getElementById("storage-note") || form.nextElementSibling).textContent = storageWarning || "Habits are saved in this browser. Completion resets each local calendar day.";
}
function checkDay() {
  const today = localDay();
  if (today === activeDay) return;
  const focused = document.activeElement;
  const focusedIndex = Array.from(list.querySelectorAll("input, button")).indexOf(focused);
  activeDay = today;
  for (const habit of habits) habit.done = false;
  render();
  if (focusedIndex >= 0) list.querySelectorAll("input, button")[focusedIndex]?.focus();
  saveHabits();
}


function validateName(name, current = null) {
  if (!name || name.length > 80) return "Enter a habit name between 1 and 80 characters.";
  if (habits.some(habit => habit !== current && habit.name.toLowerCase() === name.toLowerCase())) {
    return "A habit with that name already exists.";
  }
  return "";
}

function render() {
  list.replaceChildren();
  for (const habit of habits) {
    const item = document.createElement("li");
    const label = document.createElement("label");
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = habit.done;
    item.classList.toggle("completed", habit.done);
    checkbox.addEventListener("change", () => {
      const nextDone = checkbox.checked;
      checkDay();
      habit.done = nextDone;
      item.classList.toggle("completed", habit.done);
      if (!checkbox.isConnected) render();
      else updateProgress();
      saveHabits();
    });
    label.append(checkbox, document.createTextNode(" " + habit.name));
    const actions = document.createElement("div");
    actions.className = "habit-actions";
    const edit = document.createElement("button");
    edit.type = "button";
    edit.textContent = "Rename";
    edit.setAttribute("aria-label", "Rename " + habit.name);
    edit.addEventListener("click", () => {
      const value = window.prompt("Rename habit", habit.name);
      if (value === null) return;
      const name = value.trim();
      const error = validateName(name, habit);
      if (error) {
        status.textContent = error;
        return;
      }
      checkDay();
      habit.name = name;
      render();
      saveHabits();
      input.focus();
      status.textContent = "Habit renamed.";
    });
    const remove = document.createElement("button");
    remove.type = "button";
    remove.textContent = "Delete";
    remove.setAttribute("aria-label", "Delete " + habit.name);
    remove.addEventListener("click", () => {
      if (!window.confirm("Delete " + habit.name + "?")) return;
      checkDay();
      habits.splice(habits.indexOf(habit), 1);
      render();
      saveHabits();
      input.focus();
      status.textContent = "Habit deleted.";
    });
    actions.append(edit, remove);
    item.append(label, actions);
    list.append(item);
  }
  empty.hidden = habits.length > 0;
  updateProgress();
}

function getDailyStats(items) {
  const total = items.length;
  const completed = items.filter(habit => habit.done).length;
  return { total, completed, remaining: total - completed, percent: total ? Math.round(completed / total * 100) : 0 };
}

function updateProgress() {
  const { completed, remaining, percent } = getDailyStats(habits);
  const message = !habits.length ? "Add a habit to get started." : remaining === 0 ? "All done for today!" : "Keep going!";
  summary.textContent = completed + " of " + habits.length + " habits completed (" + percent + "%). " + remaining + " remaining. " + message;
  progress.max = habits.length || 1;
  progress.value = completed;
}

form.addEventListener("submit", event => {
  event.preventDefault();
  checkDay();
  const name = input.value.trim();
  const error = validateName(name);
  if (error) {
    status.textContent = error;
    return;
  }
  habits.push({ name, done: false });
  render();
  saveHabits();
  form.reset();
  input.focus();
  status.textContent = "Habit added.";
});

loadHabits();
render();
if (!storageWarning) saveHabits();
else (document.getElementById("storage-note") || form.nextElementSibling).textContent = storageWarning;
window.addEventListener("focus", checkDay);
document.addEventListener("visibilitychange", () => { if (!document.hidden) checkDay(); });
setInterval(checkDay, 30000);
form.querySelector("button").disabled = false;
