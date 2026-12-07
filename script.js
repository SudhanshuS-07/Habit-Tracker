const form = document.getElementById("habit-form");
const input = document.getElementById("habit-name");
const list = document.getElementById("habit-list");
const empty = document.getElementById("empty-state");
const status = document.getElementById("status");
const progress = document.querySelector("progress");
const summary = document.getElementById("progress-summary");
const habits = [];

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
    item.append(label);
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
  if (!name || name.length > 80) {
    status.textContent = "Enter a habit name between 1 and 80 characters.";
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
