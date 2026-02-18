const $ = id => document.getElementById(id);

const elements = {
  addBtn:   $("addBtn"),
  input:    $("taskInput"),
  date:     $("taskDate"),
  time:     $("taskTime"),
  priority: $("taskPriority"),
  list:     $("taskList"),
  counter:  $("counter"),
  empty:    $("emptyMsg")
};

const colors = ["#ffd6e0", "#d4f1c4", "#c4e4f7", "#ffe4b2", "#e8d5f7"];

const priorityConfig = {
  high:   { label: "🔴 High",   badge: "badge-high",   border: "border-high"   },
  medium: { label: "⚡ Medium", badge: "badge-medium", border: "border-medium" },
  low:    { label: "🟢 Low",    badge: "badge-low",    border: "border-low"    }
};

const formatDate = raw => {
  if (!raw) return "";
  return new Date(`${raw}T00:00:00`).toDateString();
};

const formatTime = raw => {
  if (!raw) return "";
  const [h, m] = raw.split(":");
  const hr   = parseInt(h);
  const ampm = hr >= 12 ? "PM" : "AM";
  return `${hr % 12 || 12}:${m} ${ampm}`;
};

const randomColor = () => colors[Math.floor(Math.random() * colors.length)];

const refreshCounter = () => {
  const count = elements.list.children.length;
  elements.counter.innerText    = `Total Tasks: ${count}`;
  elements.empty.style.display  = count === 0 ? "block" : "none";
};

const clearInputs = () => {
  elements.input.value    = "";
  elements.date.value     = "";
  elements.time.value     = "";
  elements.priority.value = "medium";
};

const buildMetaHTML = (dateText, timeText, priority) => {
  const { label, badge } = priorityConfig[priority];
  const datePart = dateText ? `<span>📅 ${dateText}</span>` : "";
  const timePart = timeText ? `<span>⏰ ${timeText}</span>` : "";
  return `
    <div class="task-meta">
      ${datePart}
      ${timePart}
      <span class="${badge}">${label}</span>
    </div>
  `;
};

const enableEditMode = (li, textSpan, doneBtn, editBtn, updateBtn) => {
  const input       = document.createElement("input");
  input.type        = "text";
  input.className   = "edit-input";
  input.value       = textSpan.innerText;

  textSpan.replaceWith(input);
  input.focus();

  [doneBtn, editBtn].forEach(b => b.style.display = "none");
  updateBtn.style.display = "inline-block";

  updateBtn.onclick = () => {
    const newVal = input.value.trim();
    if (!newVal) return alert("Task cannot be empty!");

    textSpan.innerText            = newVal;
    textSpan.style.textDecoration = "none";
    textSpan.style.opacity        = "1";

    input.replaceWith(textSpan);

    updateBtn.style.display = "none";
    [doneBtn, editBtn].forEach(b => b.style.display = "inline-block");
  };
};

const createButton = (text, className, handler) => {
  const btn     = document.createElement("button");
  btn.innerText = text;
  btn.className = className;
  btn.onclick   = handler;
  return btn;
};

const addTask = () => {
  const name     = elements.input.value.trim();
  const dateText = formatDate(elements.date.value);
  const timeText = formatTime(elements.time.value);
  const priority = elements.priority.value;

  if (!name) return alert("Enter task name first!");

  const { border } = priorityConfig[priority];

  const li = document.createElement("li");
  li.style.background = randomColor();
  li.classList.add(border);

  const textSpan     = document.createElement("span");
  textSpan.className = "task-text";
  textSpan.innerText = name;

  const doneBtn   = createButton("✔ Done",    "btn-done",   () => {
    textSpan.style.textDecoration = "line-through";
    textSpan.style.opacity        = "0.5";
  });

  const updateBtn = createButton(" Update", "btn-update", null);
  updateBtn.style.display = "none";

  const editBtn   = createButton("✏ Edit",    "btn-edit",   () =>
    enableEditMode(li, textSpan, doneBtn, editBtn, updateBtn)
  );

  const delBtn    = createButton("🗑 Delete",  "btn-del",    () => {
    li.remove();
    refreshCounter();
  });

  const topRow       = document.createElement("div");
  topRow.className   = "task-top";
  topRow.append(textSpan, doneBtn, editBtn, updateBtn, delBtn);

  li.innerHTML  += buildMetaHTML(dateText, timeText, priority);
  li.prepend(topRow);

  elements.list.appendChild(li);
  clearInputs();
  refreshCounter();
};

elements.addBtn.addEventListener("click", addTask);
elements.input.addEventListener("keypress", e => e.key === "Enter" && addTask());