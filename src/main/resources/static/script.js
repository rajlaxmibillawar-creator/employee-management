
// =====================================
// EMPLOYEE MANAGEMENT SYSTEM
// =====================================


// Get Employees From LocalStorage

let employees = JSON.parse(localStorage.getItem("employees")) || [];

let nextId = employees.length > 0
    ? Math.max(...employees.map(emp => Number(emp.id) || 0)) + 1
    : 1;
let currentPage = 1;
const rowsPerPage = 5;

// =====================================
// HTML SAFE TEXT
// =====================================

function escapeHTML(value) {

    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);

}


// =====================================
// DISPLAY EMPLOYEES
// =====================================

/*function displayEmployees(data) {

    const table = document.getElementById("employeeTable");

    table.innerHTML = "";

    if (data.length === 0) {

        table.innerHTML = `
            <tr>
                <td colspan="7" class="empty-message">
                    No Employees Found
                </td>
            </tr>
        `;

    }

    data.forEach(employee => {

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${escapeHTML(employee.id)}</td>
            <td>${escapeHTML(employee.name)}</td>
            <td>${escapeHTML(employee.email)}</td>
            <td>${escapeHTML(employee.department)}</td>
            <td>${escapeHTML(employee.status || "Active")}</td>
            <td>₹${Number(employee.salary).toLocaleString("en-IN")}</td>

            <td>
                <button onclick="editEmployee(${Number(employee.id)})">
                    Edit
                </button>

                <button onclick="deleteEmployee(${Number(employee.id)})">
                    Delete
                </button>
            </td>
        `;

        table.appendChild(row);

    });

    updateDashboard();

}*/

function displayEmployees(data) {

    const table = document.getElementById("employeeTable");

    table.innerHTML = "";

    const totalPages = Math.ceil(data.length / rowsPerPage);

    if (currentPage > totalPages) {
        currentPage = Math.max(totalPages, 1);
    }

    const start = (currentPage - 1) * rowsPerPage;
    const end = start + rowsPerPage;

    const paginatedData = data.slice(start, end);

    paginatedData.forEach(employee => {

        const row = `
            <tr>
                <td>${employee.id}</td>
                <td>${employee.name}</td>
                <td>${employee.email}</td>
                <td>${employee.department}</td>
                <td>${employee.status || "Active"}</td>
                <td>₹${employee.salary}</td>

                <td>
                    <button onclick="editEmployee(${employee.id})">Edit</button>
                    <button onclick="deleteEmployee(${employee.id})">Delete</button>
                </td>
            </tr>
        `;

        table.innerHTML += row;
    });

    document.getElementById("pageInfo").textContent =
        `Page ${currentPage} of ${Math.max(totalPages, 1)}`;

    updateDashboard();
}



// =====================================
// SAVE EMPLOYEES
// =====================================

function saveEmployees() {

    localStorage.setItem(
        "employees",
        JSON.stringify(employees)
    );

}


// =====================================
// UPDATE DASHBOARD
// =====================================

function updateDashboard() {

    // Total Employees

    document.getElementById("totalEmployees").textContent =
        employees.length;


    // Active Employees

    const activeCount = employees.filter(
        employee => (employee.status || "Active") === "Active"
    ).length;

    document.getElementById("activeEmployees").textContent =
        activeCount;


    // Total Departments

    const departments = new Set(
        employees.map(employee =>
            employee.department.trim().toLowerCase()
        )
    );

    document.getElementById("totalDepartments").textContent =
        departments.size;

}


// =====================================
// SEARCH AND FILTER EMPLOYEES
// =====================================

function searchEmployee() {

    const search = document.getElementById("searchInput")
        .value.trim().toLowerCase();

    const department = document.getElementById("departmentFilter")
        .value.toLowerCase();

    const salarySort = document.getElementById("salarySort").value;


    // Search and Department Filter

    let filtered = employees.filter(employee => {

        const matchSearch =
            employee.name.toLowerCase().includes(search) ||
            employee.email.toLowerCase().includes(search);

        const matchDepartment =
            department === "" ||
            employee.department.toLowerCase() === department;

        return matchSearch && matchDepartment;

    });


    // Salary Sorting

    if (salarySort === "low") {

        filtered.sort(
            (a, b) => Number(a.salary) - Number(b.salary)
        );

    }

    else if (salarySort === "high") {

        filtered.sort(
            (a, b) => Number(b.salary) - Number(a.salary)
        );

    }


    displayEmployees(filtered);

}


// =====================================
// SHOW ADD EMPLOYEE FORM
// =====================================

function addEmployee() {

    const form = document.getElementById("add-employee");

    form.style.display = "block";

    form.scrollIntoView({
        behavior: "smooth"
    });

}


// =====================================
// HIDE ADD EMPLOYEE FORM
// =====================================

function hideEmployeeForm() {

    document.getElementById("add-employee").style.display = "none";

    document.getElementById("employeeForm").reset();

}


// =====================================
// ADD EMPLOYEE
// =====================================

const employeeForm = document.getElementById("employeeForm");

employeeForm.addEventListener("submit", function(event) {

    event.preventDefault();


    const name = document.getElementById("name").value.trim();

    const email = document.getElementById("email").value.trim();

    const department = document.getElementById("department").value.trim();

    const salary = Number(document.getElementById("salary").value);

    const status = document.getElementById("status").value;


    // Name Validation

    if (name.length < 3) {

        alert("Name must contain at least 3 characters!");

        return;

    }


    // Email Validation

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {

        alert("Please enter a valid email!");

        return;

    }


    // Salary Validation

    if (!Number.isFinite(salary) || salary <= 0) {

        alert("Salary must be greater than zero!");

        return;

    }


    // Duplicate Email Validation

    const emailExists = employees.some(
        employee => employee.email.toLowerCase() === email.toLowerCase()
    );

    if (emailExists) {

        alert("This email already exists!");

        return;

    }


    // Create Employee Object

    const employee = {

        id: nextId++,

        name: name,

        email: email,

        department: department,

        salary: salary,

        status: status

    };


    // Add Employee

    employees.push(employee);

    saveEmployees();

    // Reset Search and Filters

    document.getElementById("searchInput").value = "";

    document.getElementById("departmentFilter").value = "";

    document.getElementById("salarySort").value = "";


    displayEmployees(employees);

    hideEmployeeForm();

    showToast("Employee Added Successfully!");

});


// =====================================
// EDIT EMPLOYEE
// =====================================

function editEmployee(id) {

    const employee = employees.find(
        emp => Number(emp.id) === Number(id)
    );

    if (!employee) {

        alert("Employee not found!");

        return;

    }


    const name = prompt(
        "Enter Employee Name:",
        employee.name
    );

    if (name === null) return;


    const email = prompt(
        "Enter Employee Email:",
        employee.email
    );

    if (email === null) return;


    const department = prompt(
        "Enter Department:",
        employee.department
    );

    if (department === null) return;


    const salary = prompt(
        "Enter Salary:",
        String(employee.salary)
    );

    if (salary === null) return;


    const status = prompt(
        "Enter Status (Active / Inactive):",
        employee.status || "Active"
    );

    if (status === null) return;


    // Name Validation

    if (name.trim().length < 3) {

        alert("Name must contain at least 3 characters!");

        return;

    }


    // Email Validation

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {

        alert("Please enter a valid email!");

        return;

    }


    // Department Validation

    if (department.trim() === "") {

        alert("Department cannot be empty!");

        return;

    }


    // Salary Validation

    const numericSalary = Number(salary);

    if (!Number.isFinite(numericSalary) || numericSalary <= 0) {

        alert("Salary must be greater than zero!");

        return;

    }


    // Status Validation

    const normalizedStatus = status.trim().toLowerCase();

    if (!["active", "inactive"].includes(normalizedStatus)) {

        alert("Status must be Active or Inactive!");

        return;

    }


    // Duplicate Email Check

    const emailExists = employees.some(
        emp =>
            Number(emp.id) !== Number(id) &&
            emp.email.toLowerCase() === email.trim().toLowerCase()
    );

    if (emailExists) {

        alert("This email already exists!");

        return;

    }


    // Update Employee

    employee.name = name.trim();

    employee.email = email.trim();

    employee.department = department.trim();

    employee.salary = numericSalary;

    employee.status = normalizedStatus === "active"
        ? "Active"
        : "Inactive";


    saveEmployees();

    searchEmployee();

    alert("Employee Updated Successfully!");

}


// =====================================
// DELETE EMPLOYEE
// =====================================

function deleteEmployee(id) {

    const confirmDelete = confirm(
        "Are you sure you want to delete this employee?"
    );

    if (!confirmDelete) return;


    employees = employees.filter(
        employee => Number(employee.id) !== Number(id)
    );


    saveEmployees();

    searchEmployee();

    showToast("Employee Deleted Successfully!");

}


// =====================================
// EVENT LISTENERS
// =====================================

// Search

document.getElementById("searchInput")
    .addEventListener("input", searchEmployee);


// Department Filter

document.getElementById("departmentFilter")
    .addEventListener("change", searchEmployee);


// Salary Sorting

document.getElementById("salarySort")
    .addEventListener("change", searchEmployee);


// Cancel Button

document.getElementById("cancelButton")
    .addEventListener("click", hideEmployeeForm);


// =====================================
// INITIALIZE APPLICATION
// =====================================

displayEmployees(employees);


function nextPage() {

    const totalPages = Math.ceil(employees.length / rowsPerPage);

    if (currentPage < totalPages) {
        currentPage++;
        searchEmployee();
    }
}

function previousPage() {

    if (currentPage > 1) {
        currentPage--;
        searchEmployee();
    }
}

function exportEmployees() {

    if (employees.length === 0) {
        alert("No employees available to export!");
        return;
    }

    const headers = [
        "ID",
        "Name",
        "Email",
        "Department",
        "Status",
        "Salary"
    ];

    const rows = employees.map(employee => [
        employee.id,
        employee.name,
        employee.email,
        employee.department,
        employee.status || "Active",
        employee.salary
    ]);

    const csvContent = [headers, ...rows]
        .map(row =>
            row.map(value =>
                `"${String(value ?? "").replace(/"/g, '""')}"`
            ).join(",")
        )
        .join("\n");

    const blob = new Blob(
        ["\uFEFF" + csvContent],
        { type: "text/csv;charset=utf-8;" }
    );

    const link = document.createElement("a");

    link.href = URL.createObjectURL(blob);
    link.download = "employees.csv";

    link.click();

    URL.revokeObjectURL(link.href);
}
function clearFilters() {

    document.getElementById("searchInput").value = "";

    document.getElementById("departmentFilter").value = "";

    document.getElementById("statusFilter").value = "";

    document.getElementById("salarySort").value = "";

    currentPage = 1;

    displayEmployees(employees);
}


function showToast(message) {

    const toast = document.getElementById("toast");

    toast.textContent = message;

    toast.classList.add("show");

    setTimeout(() => {
        toast.classList.remove("show");
    }, 3000);
}

function printEmployees() {

    const printContent = document.getElementById("employees").innerHTML;

    const printWindow = window.open("", "", "width=1000,height=700");

    printWindow.document.write(`
        <html>
        <head>
            <title>Employee List</title>

            <style>
                body {
                    font-family: Arial, sans-serif;
                    padding: 20px;
                }

                h2 {
                    margin-bottom: 20px;
                }

                table {
                    width: 100%;
                    border-collapse: collapse;
                }

                th, td {
                    border: 1px solid #ccc;
                    padding: 10px;
                    text-align: left;
                }

                th {
                    background: #eee;
                }

                button, input, select {
                    display: none;
                }
            </style>
        </head>

        <body>
            <h2>Employee Management System</h2>
            ${printContent}
        </body>
        </html>
    `);

    printWindow.document.close();

    printWindow.onload = function() {
        printWindow.print();
        printWindow.close();
    };
}
