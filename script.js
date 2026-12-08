const form = document.getElementById("habit-form");
const input = document.getElementById("habit-name");
const list = document.getElementById("habit-list");
const empty = document.getElementById("empty-state");
const status = document.getElementById("status");
const progress = document.querySelector("progress");
const summary = document.getElementById("progress-summary");
const habits = [];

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
    checkbox.addEventListener("change", () => {
      habit.done = checkbox.checked;
      updateProgress();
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
      habit.name = name;
      render();
      input.focus();
      status.textContent = "Habit renamed.";
    });
    const remove = document.createElement("button");
    remove.type = "button";
    remove.textContent = "Delete";
    remove.setAttribute("aria-label", "Delete " + habit.name);
    remove.addEventListener("click", () => {
      if (!window.confirm("Delete " + habit.name + "?")) return;
      habits.splice(habits.indexOf(habit), 1);
      render();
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

function updateProgress() {
  const completed = habits.filter(habit => habit.done).length;
  summary.textContent = completed + " of " + habits.length + " habits completed";
  progress.max = habits.length || 1;
  progress.value = completed;
}

form.addEventListener("submit", event => {
  event.preventDefault();
  const name = input.value.trim();
  const error = validateName(name);
  if (error) {
    status.textContent = error;
    return;
  }
  habits.push({ name, done: false });
  render();
  form.reset();
  input.focus();
  status.textContent = "Habit added.";
});

render();
form.querySelector("button").disabled = false;
