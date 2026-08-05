let editingTaskId = null;

// Load tasks when page opens
window.onload = function () {
    loadTasks();
};

 function clearForm() {
    document.getElementById("taskName").value = "";
    document.getElementById("description").value = "";
    document.getElementById("dueDate").value = "";
    document.getElementById("status").selectedIndex = 0;
}

// Add or update task
function addTask() {

    const taskName = document.getElementById("taskName").value.trim();
    const description = document.getElementById("description").value.trim();
    const dueDate = document.getElementById("dueDate").value;
    const status = document.getElementById("status").value;

    if (taskName === "") {
        alert("Please enter a task name.");
        return;
    }

    const url = editingTaskId ? "/update/" + editingTaskId : "/add";
    const method = editingTaskId ? "PUT" : "POST";

    fetch(url, {
        method: method,
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            taskName: taskName,
            description: description,
            dueDate: dueDate,
            status: status
        })
    })
    .then(res => res.json())
    .then(data => {

        alert(data.message);

        clearForm();
        editingTaskId = null;
        document.getElementById("submitBtn").textContent = "Add Task";
        document.getElementById("cancelEditBtn").style.display = "none";

        loadTasks();

    });
}

function editTask(id) {

    fetch("/tasks")
    .then(res => res.json())
    .then(tasks => {

        const task = tasks.find(item => item.id === id);

        if (task) {
            document.getElementById("taskName").value = task.taskName;
            document.getElementById("description").value = task.description;
            document.getElementById("dueDate").value = task.dueDate;
            document.getElementById("status").value = task.status;

            editingTaskId = id;
            document.getElementById("submitBtn").textContent = "Update Task";
            document.getElementById("cancelEditBtn").style.display = "block";
            document.getElementById("taskName").focus();
        }

    });

}

function cancelEdit() {
    clearForm();
    editingTaskId = null;
    document.getElementById("submitBtn").textContent = "Add Task";
    document.getElementById("cancelEditBtn").style.display = "none";
}

// Load Tasks
function loadTasks() {

    fetch("/tasks")
    .then(res => res.json())
    .then(tasks => {

        let table = document.getElementById("taskTable");
        table.innerHTML = "";

        let completed = 0;

        tasks.forEach(task => {

            if (task.status === "Completed") {
                completed++;
            }

            table.innerHTML += `
                <tr>
                    <td>${task.taskName}</td>
                    <td>${task.description}</td>
                    <td>${task.dueDate}</td>
                    <td>${task.status}</td>
                    <td>
                        <button class="edit action-btn" onclick="editTask(${task.id})">
                        Edit
                        </button>
                        <button class="delete action-btn" onclick="deleteTask(${task.id})">
                        Delete
                        </button>
                    </td>
                </tr>
            `;
        });

        updateProgress(tasks.length, completed);

    });

}

// Delete Task
function deleteTask(id) {

    if (!confirm("Delete this task?")) {
        return;
    }

    fetch("/delete/" + id, {
        method: "DELETE"
    })
    .then(res => res.json())
    .then(data => {

        alert(data.message);

        loadTasks();

    });

}

