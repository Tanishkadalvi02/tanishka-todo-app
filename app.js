let tasks = [];
let currentFilter = "all";

const taskForm = document.getElementById("task-form");
const taskInput = document.getElementById("task-input");
const taskList = document.getElementById("task-list");
const taskCounter = document.getElementById("task-counter");
const clearCompletedBtn = document.getElementById("clear-completed");
const filterButtons = document.querySelectorAll(".filter-btn");

// Save tasks in localStorage
function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

// Load tasks from localStorage
function loadTasks() {
    try {
        const savedTasks = localStorage.getItem("tasks");

        if (savedTasks) {
            const parsedTasks = JSON.parse(savedTasks);

            if (Array.isArray(parsedTasks)) {
                tasks = parsedTasks.filter(task =>
                    task &&
                    Number.isInteger(task.id) &&
                    typeof task.text === "string" &&
                    typeof task.done === "boolean"
                );
            }
        }
    } catch (error) {
        tasks = [];
        localStorage.removeItem("tasks");
    }
}

// Display tasks
function renderTasks() {
    taskList.replaceChildren();

    let filteredTasks = tasks;

    if (currentFilter === "active") {
        filteredTasks = tasks.filter(task => !task.done);
    } else if (currentFilter === "done") {
        filteredTasks = tasks.filter(task => task.done);
    }

    filteredTasks.forEach(task => {
        const li = document.createElement("li");
        li.className = "task-item";

        if (task.done) {
            li.classList.add("completed");
        }

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.done;
        checkbox.dataset.id = task.id;
        checkbox.className = "task-checkbox";
        checkbox.setAttribute("aria-label", "Complete task");

        const span = document.createElement("span");
        span.textContent = task.text;

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.type = "button";
        deleteButton.className = "delete-btn";
        deleteButton.dataset.id = task.id;

        li.append(checkbox, span, deleteButton);
        taskList.appendChild(li);
    });

    const remaining = tasks.filter(task => !task.done).length;
    taskCounter.textContent = `${remaining} tasks remaining`;
}

// Add new task
taskForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const text = taskInput.value.trim();

    if (text === "") {
        return;
    }

    const newTask = {
        id: Date.now(),
        text: text,
        done: false
    };

    tasks.push(newTask);

    saveTasks();
    renderTasks();

    taskInput.value = "";
    taskInput.focus();
});

// Complete or delete tasks
taskList.addEventListener("click", function(event) {
    const id = Number(event.target.dataset.id);

    if (event.target.classList.contains("delete-btn")) {
        tasks = tasks.filter(task => task.id !== id);
    }

    if (event.target.classList.contains("task-checkbox")) {
        const task = tasks.find(task => task.id === id);

        if (task) {
            task.done = event.target.checked;
        }
    }

    saveTasks();
    renderTasks();
});

// Filter tasks
filterButtons.forEach(button => {
    button.addEventListener("click", function() {
        currentFilter = button.dataset.filter;

        filterButtons.forEach(btn => {
            btn.classList.remove("active");
        });

        button.classList.add("active");
        renderTasks();
    });
});

// Clear completed tasks
clearCompletedBtn.addEventListener("click", function() {
    tasks = tasks.filter(task => !task.done);

    saveTasks();
    renderTasks();
});

// Start application
loadTasks();
renderTasks();