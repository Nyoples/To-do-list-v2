const API_URL = "http://127.0.0.1:8000/tasks";

const taskInput = document.getElementById("taskInput");
const addBtn = document.getElementById("addBtn");
const taskList = document.getElementById("taskList");

window.addEventListener("DOMContentLoaded", loadTasks);
addBtn.addEventListener("click", addTask);
taskInput.addEventListener("keypress", e => {
  if (e.key === "Enter") addTask();
});

// Load tasks from backend
async function loadTasks() {
  const res = await fetch(API_URL);
  const tasks = await res.json();
  taskList.innerHTML = "";
  tasks.forEach(task => renderTask(task));
}

// Add a new task
async function addTask() {
  const title = taskInput.value.trim();
  if (!title) return alert("Please write something!");

  // Create new task object
  const newTask = { id: Date.now(), title: title, completed: false };

  // Send to backend
  const res = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(newTask)
  });

  // Make sure backend returns the task object (id, title, completed)
  renderTask(newTask);
  taskInput.value = "";
}

// Render a single task
function renderTask(task) {
  const li = document.createElement("li");
  li.className = "task-item";
  
  const span = document.createElement("span");
  span.textContent = task.title;
  if (task.completed) span.classList.add("completed");
  li.appendChild(span);

  // Edit button
  const editBtn = document.createElement("i");
  editBtn.className = "fas fa-pen edit-icon"; // قلم
  editBtn.title = "Edit";
  editBtn.onclick = async () => {
    const newTitle = prompt("Edit task:", task.title);
    if (!newTitle) return;
    task.title = newTitle;
    await fetch(`${API_URL}/${task.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(task)
    });
    span.textContent = newTitle;
  };


  // Mark as completed / undo
  const doneBtn = document.createElement("i");
  doneBtn.className = task.completed ? "fas fa-undo done-icon" : "fas fa-check done-icon";
  doneBtn.title = task.completed ? "Undo" : "Done";
  doneBtn.onclick = async () => {
    task.completed = !task.completed;
    await fetch(`${API_URL}/${task.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(task)
    });
    span.classList.toggle("completed");
    doneBtn.className = task.completed ? "fas fa-undo done-icon" : "fas fa-check done-icon";
    doneBtn.title = task.completed ? "Undo" : "Done";
  };

  // Delete button
 const deleteBtn = document.createElement("i");
  deleteBtn.className = "fas fa-trash delete-icon";
  deleteBtn.title = "Delete";
  deleteBtn.onclick = async () => {
    await fetch(`${API_URL}/${task.id}`, { method: "DELETE" });
    li.remove();
  };

  li.append(editBtn, doneBtn, deleteBtn);
  taskList.appendChild(li);
}
