const API_URL = "http://127.0.0.1:8000";

const taskInput = document.getElementById("task");

const priorityInput = document.getElementById("priority");

const deadlineInput = document.getElementById("deadline");

const taskList = document.getElementById("taskList");

const searchInput = document.getElementById("searchInput");

const statusFilter = document.getElementById("statusFilter");

const priorityFilter = document.getElementById("priorityFilter");

const sortFilter = document.getElementById("sortFilter");

const addTaskBtn = document.getElementById("addTaskBtn");

const cancelEditBtn = document.getElementById("cancelEditBtn");

const totalTasks = document.getElementById("totalTasks");

const pendingTasks = document.getElementById("pendingTasks");

const progressTasks = document.getElementById("progressTasks");

const completedTasks = document.getElementById("completedTasks");

const overdueTasks = document.getElementById("overdueTasks");

console.log(taskInput);
console.log(priorityInput);
console.log(deadlineInput);
console.log(taskList);
console.log(addTaskBtn);


let editingTask = null;


addTaskBtn.addEventListener("click", async function() {

    const task = taskInput.value.trim();
    const priority = priorityInput.value;
    const deadline = deadlineInput.value;

    if (task === "" || priority === "" || deadline === "") {
        alert("Please fill in all fields!");
        return;
    }

    const today = new Date().toLocaleDateString("en-CA");

    if (deadline < today) {
        alert("Please select today or a future date!");
        return;
    }

    try {

        let response;

        if (editingTask === null) {

            response = await fetch(`${API_URL}/tasks`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    task_name: task,
                    priority: priority,
                    deadline: deadline,
                    status: "pending"
                })
            });

        } else {

            const taskId = editingTask.dataset.id;

            response = await fetch(`${API_URL}/tasks/${taskId}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    task_name: task,
                    priority: priority,
                    deadline: deadline,
                    status: editingTask.querySelector("select").value
                })
            });

        }

        if (!response.ok) {
            alert("Failed to save task!");
            return;
        }

        editingTask = null;
        addTaskBtn.textContent = "Add Task";
        cancelEditBtn.style.display = "none";

        taskInput.value = "";
        priorityInput.value = "";
        deadlineInput.value = "";

        await loadTasks();

    } catch (error) {

        alert("Unable to connect to the server. Please try again!");

        console.error(error);

    }

});


function updateDashboard() {

    const tasks = taskList.querySelectorAll("li");

    let total = tasks.length;
    let pending = 0;
    let progress = 0;
    let completed = 0;
    let overdue = 0;
    tasks.forEach(function(task) {

    const status = task.querySelector("select").value;

    if (status === "pending") {
        pending++;
    }
    else if (status === "in-progress") {
        progress++;
    }
    else if (status === "completed") {
        completed++;
    }
    if (task.querySelector(".overdue")) {
    overdue++;
    }
});

totalTasks.textContent = total;
    pendingTasks.textContent = pending;
    progressTasks.textContent = progress;
    completedTasks.textContent = completed;
    overdueTasks.textContent = overdue;
}

function filterTasks() {

    const searchText = searchInput.value.toLowerCase();
    const selectedStatus = statusFilter.value;
    const selectedPriority = priorityFilter.value;
    const sortBy = sortFilter.value;

    const tasks = Array.from(taskList.querySelectorAll("li"));

    // Sorting
    tasks.sort(function(a, b) {

        if (sortBy === "deadline-asc") {
            return a.dataset.deadline.localeCompare(b.dataset.deadline);
        }

        if (sortBy === "deadline-desc") {
            return b.dataset.deadline.localeCompare(a.dataset.deadline);
        }

        const priorityOrder = {
            high: 3,
            medium: 2,
            low: 1
        };

        if (sortBy === "priority-desc") {
            return priorityOrder[b.dataset.priority] -
                   priorityOrder[a.dataset.priority];
        }

        if (sortBy === "priority-asc") {
            return priorityOrder[a.dataset.priority] -
                   priorityOrder[b.dataset.priority];
        }

        return Number(a.dataset.id) - Number(b.dataset.id);
    });

    let visibleTasks = 0;

    const oldMessage = taskList.querySelector(".no-results");
    if (oldMessage) oldMessage.remove();

    tasks.forEach(function(task) {

        taskList.appendChild(task);

        const taskName = task.textContent.toLowerCase();
        const taskStatus = task.querySelector("select").value;

        const matchesSearch = taskName.includes(searchText);

        const matchesStatus =
            selectedStatus === "all" ||
            (selectedStatus === "overdue" && task.querySelector(".overdue")) ||
            taskStatus === selectedStatus;

        const matchesPriority =
            selectedPriority === "all" ||
            task.classList.contains(selectedPriority);

        if (matchesSearch && matchesStatus && matchesPriority) {
            task.style.display = "flex";
            visibleTasks++;
        } else {
            task.style.display = "none";
        }

    });
    if (tasks.length > 0 && visibleTasks === 0) {
    const message = document.createElement("p");
    message.classList.add("no-results");
    message.textContent = "No matching tasks found.";
    taskList.appendChild(message);
    }
}

searchInput.addEventListener("input", filterTasks);
statusFilter.addEventListener("change", filterTasks);
priorityFilter.addEventListener("change", filterTasks);
sortFilter.addEventListener("change", filterTasks);


async function loadTasks() {

    try {
    const response = await fetch(`${API_URL}/tasks`);

    if (!response.ok) {
        throw new Error("Failed to fetch tasks");
    }

    const tasks = await response.json();

    taskList.innerHTML = "";
    if (tasks.length === 0) {
    taskList.innerHTML = "<p>No tasks yet! Add your first task to get started.</p>";
    updateDashboard();
    return;
    }

    tasks.forEach(function(task) {

        const li = document.createElement("li");

        li.classList.add("task-item", task.priority);

        li.dataset.id = task.id;
        li.dataset.deadline = task.deadline;
        li.dataset.priority = task.priority;

        li.textContent =
            task.task_name + " | " +
            task.priority + " | " +
            task.deadline + " | Status: ";
        // Due Date Indicator
const dueDateLabel = document.createElement("span");

const today = new Date();
today.setHours(0, 0, 0, 0);

const deadlineDate = new Date(task.deadline + "T00:00:00");

if (task.status === "completed") {
    dueDateLabel.textContent = "Completed";
    dueDateLabel.classList.add("upcoming");
}
else if (deadlineDate < today) {
    dueDateLabel.textContent = "Overdue";
    dueDateLabel.classList.add("overdue");
}
else if (deadlineDate.getTime() === today.getTime()) {
    dueDateLabel.textContent = "Due Today";
    dueDateLabel.classList.add("due-today");
}
else {
    dueDateLabel.textContent = "Upcoming";
    dueDateLabel.classList.add("upcoming");
}

li.appendChild(dueDateLabel);

        const statusSelect = document.createElement("select");

        const statuses = [
            ["pending", "Pending"],
            ["in-progress", "In Progress"],
            ["completed", "Completed"]
        ];

        statuses.forEach(function(status) {

            const option = document.createElement("option");

            option.value = status[0];
            option.textContent = status[1];

            statusSelect.appendChild(option);

        });

        statusSelect.value = task.status;

        statusSelect.addEventListener("change", async function() {

    const response = await fetch(`${API_URL}/tasks/${task.id}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            task_name: task.task_name,
            priority: task.priority,
            deadline: task.deadline,
            status: statusSelect.value
        })
    });

    if (!response.ok) {
        alert("Failed to update task status!");
        return;
    }

    await loadTasks();

});

       li.appendChild(statusSelect);

// Edit Button
const editBtn = document.createElement("button");
editBtn.textContent = "Edit";

editBtn.addEventListener("click", function() {
    taskInput.value = task.task_name;
    priorityInput.value = task.priority;
    deadlineInput.value = task.deadline;
    editingTask = li;
    addTaskBtn.textContent = "Update Task";
    cancelEditBtn.style.display = "inline-block";
});

li.appendChild(editBtn);

// Delete Button
const deleteBtn = document.createElement("button");
deleteBtn.textContent = "Delete";

deleteBtn.addEventListener("click", async function() {

    const response = await fetch(`${API_URL}/tasks/${task.id}`, {
        method: "DELETE"
    });

    if (!response.ok) {
        alert("Failed to delete task!");
        return;
    }

    await loadTasks();
});

li.appendChild(deleteBtn);

taskList.appendChild(li);
    });

    updateDashboard();

filterTasks();

} catch (error) {

    console.error("Error loading tasks:", error);

    taskList.innerHTML = "<p>Unable to load tasks. Please check your server connection.</p>";

}
}
loadTasks();
cancelEditBtn.addEventListener("click", function() {

    editingTask = null;

    taskInput.value = "";
    priorityInput.value = "";
    deadlineInput.value = "";

    addTaskBtn.textContent = "Add Task";
    cancelEditBtn.style.display = "none";

});


    