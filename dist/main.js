import { createTaskCard, getTimeCreated } from "./card.js";
document.addEventListener("DOMContentLoaded", () => {
    let taskForm = document.getElementById('taskForm');
    let taskTitle = document.querySelector('input[type=text]');
    let taskDate = document.querySelector('input[type=date]');
    let taskTextArea = document.querySelector('textarea');
    let selectPriority = document.querySelector('select');
    // btn
    let cancelBtn = document.getElementById('cancelBtn');
    let saveBtn = document.getElementById('saveBtn');
    let btnClose = document.getElementById("btnClose");
    // tasks
    const taskTodo = document.getElementById("tasks-todo");
    const taskInProgress = document.getElementById("tasks-in-progress");
    const taskCompleted = document.getElementById("tasks-completed");
    let tasks = JSON.parse(localStorage.getItem("tasks") || "[]");
    let titleError = document.getElementById("title-error");
    let dateError = document.getElementById("date-error");
    const bootstrapModal = new bootstrap.Modal(document.getElementById("taskModal"));
    let editIndex = null;
    let charCount = document.getElementById("charCount");
    let taskInProgressCount = document.getElementById("taskInProgressCount");
    let taskTodoCount = document.getElementById("taskTodoCount");
    let taskCompleteCount = document.getElementById("taskCompleteCount");
    // ======================create=======================
    saveBtn.addEventListener("click", (e) => {
        e.preventDefault();
        const title = taskTitle.value.trim();
        if (title.length < 3) {
            titleError.classList.remove("d-none");
            taskTitle.classList.add("is-invalid");
            return;
        }
        if (taskDate.value && !isTodayOrFuture(taskDate.value)) {
            dateError.classList.remove("d-none");
            taskDate.classList.add("is-invalid");
            return;
        }
        const description = taskTextArea.value.trim();
        const priority = selectPriority.value;
        const dueDate = taskDate.value;
        if (editIndex === null) {
            const newTask = {
                id: generateId(),
                title,
                priority,
                status: "todo",
                createdAt: Date.now(),
                ...(description && { description }),
                ...(dueDate && { dueDate }),
            };
            tasks.push(newTask);
        }
        saveCard();
        bootstrapModal.hide();
        clearInputs();
        displayCard();
    });
    // ====================displayCard=======================
    function displayCard() {
        const emptyState = `<div class="empty-state text-center text-slate-100 fw-semibold">
    <i class="fa-regular fa-folder-open fs-1 mb-2 opacity-50"></i>
    <p class="mb-0 ">No tasks yet</p>
    <small>Click + to add one</small>
  </div>`;
        const todoTasks = tasks.filter(t => t.status === "todo");
        const inProgressTasks = tasks.filter(t => t.status === "in-progress");
        const completedTasks = tasks.filter(t => t.status === "completed");
        taskTodo.innerHTML = todoTasks.length ? todoTasks.map(createTaskCard).join("") : emptyState;
        taskInProgress.innerHTML = inProgressTasks.length ? inProgressTasks.map(createTaskCard).join("") : emptyState;
        taskCompleted.innerHTML = completedTasks.length ? completedTasks.map(createTaskCard).join("") : emptyState;
        updateColumnCount();
        attachCardEvents();
    }
    // ==================btn================
    cancelBtn.addEventListener("click", (e) => {
        e.preventDefault();
        bootstrapModal.hide();
        clearInputs();
    });
    btnClose.addEventListener("click", () => {
        clearInputs();
    });
    // ===============clear==============
    function clearInputs() {
        taskTitle.value = "";
        taskTextArea.value = "";
        selectPriority.value = "Medium";
        taskDate.value = "";
        editIndex = null;
        titleError.classList.add("d-none");
        taskTitle.classList.remove("is-invalid");
        if (charCount) {
            charCount.textContent = "0/500";
        }
    }
    function generateId() {
        const userIds = tasks.map(t => parseInt(t.id.slice(1)));
        let newId = 1;
        while (userIds.includes(newId))
            newId++;
        return `#${newId.toString().padStart(3, "0")}`;
    }
    function saveCard() {
        localStorage.setItem("tasks", JSON.stringify(tasks));
    }
    function attachCardEvents() {
        document.querySelectorAll(".delete-btn").forEach(btn => {
            btn.addEventListener("click", e => {
                const taskId = e.currentTarget.dataset.id;
                tasks = tasks.filter(t => t.id !== taskId);
                saveCard();
                displayCard();
            });
        });
        document.querySelectorAll(".edit-btn").forEach(btn => {
            btn.addEventListener("click", e => {
                const taskId = e.currentTarget.dataset.id;
                editIndex = tasks.findIndex(t => t.id === taskId);
                const task = tasks[editIndex];
                taskTitle.value = task.title;
                taskTextArea.value = task.description || "";
                taskDate.value = task.dueDate || "";
                selectPriority.value = task.priority;
                if (charCount) {
                    charCount.textContent = `${task.description?.length || 0}/500`;
                }
                bootstrapModal.show();
            });
        });
        document.querySelectorAll(".status-btn").forEach(btn => {
            btn.addEventListener("click", e => {
                const taskBtn = e.currentTarget;
                const task = tasks.find(t => t.id === taskBtn.dataset.id);
                task.status = taskBtn.dataset.status;
                saveCard();
                displayCard();
            });
        });
    }
    function updateColumnCount() {
        taskTodoCount.textContent = `${tasks.filter(t => t.status === "todo").length} tasks`;
        taskInProgressCount.textContent = `${tasks.filter(t => t.status === "in-progress").length} tasks`;
        taskCompleteCount.textContent = `${tasks.filter(t => t.status === "completed").length} tasks`;
    }
    taskTitle.addEventListener("input", () => {
        if (taskTitle.value.trim().length >= 3) {
            titleError.classList.add("d-none");
            taskTitle.classList.remove("is-invalid");
        }
    });
    taskDate.addEventListener("change", () => {
        if (taskDate.value && isTodayOrFuture(taskDate.value)) {
            dateError.classList.add("d-none");
            taskDate.classList.remove("is-invalid");
        }
    });
    taskTextArea.addEventListener("input", e => {
        if (charCount) {
            charCount.textContent = `${e.currentTarget.value.length}/500`;
        }
    });
    function isTodayOrFuture(dateString) {
        const today = new Date();
        const selected = new Date(dateString);
        today.setHours(0, 0, 0, 0);
        selected.setHours(0, 0, 0, 0);
        return selected.getTime() >= today.getTime();
    }
    function startTimer() {
        setInterval(() => {
            document.querySelectorAll(".time").forEach(el => {
                const createdAt = Number(el.dataset.created);
                el.textContent = getTimeCreated(createdAt);
            });
        }, 60000);
    }
    displayCard();
    startTimer();
});
//# sourceMappingURL=main.js.map