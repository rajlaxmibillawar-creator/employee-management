// =====================================
// EMPLOYEE MANAGEMENT SYSTEM
// =====================================



// Backend API URL
const API_URL = "/api/employees";

// Send the JWT with every request; go back to login if it is missing or expired
async function authFetch(url, options = {}) {
    const user = JSON.parse(sessionStorage.getItem("loggedInUser") || "null");
    const response = await fetch(url, {
        ...options,
        headers: { ...options.headers, Authorization: `Bearer ${user?.token}` }
    });
    if (response.status === 401) {
        sessionStorage.removeItem("loggedInUser");
        window.location.href = "/login.html";
    }
    return response;
}
// Employees data
let employees = [];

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
            <td>${escapeHTML(employee.id)}</td>
        <td>${escapeHTML(employee.name)}</td>
        <td>${escapeHTML(employee.email)}</td>
        <td>${escapeHTML(employee.department)}</td>
        <td>${escapeHTML(employee.status || "Active")}</td>
        <td>₹${Number(employee.salary).toLocaleString("en-IN")}</td>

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
// LOAD EMPLOYEES FROM BACKEND
// =====================================

async function loadEmployees() {

    try {

        const response = await authFetch(API_URL);

        if (!response.ok) {
            throw new Error("Failed to fetch employees");
        }

        employees = await response.json();

        displayEmployees(employees);

    } catch (error) {

        console.error("Error:", error);

        alert("Unable to load employees from backend!");

    }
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

//employeeForm.addEventListener("submit", function(event) {
employeeForm.addEventListener("submit", async function(event) {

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

    try {

        const response = await authFetch(API_URL, {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                name: name,
                email: email,
                department: department,
                salary: salary,
                status: status
            })

        });

        if (!response.ok) {
            let message = `Unable to add employee (HTTP ${response.status})`;
            try {
                const errorBody = await response.json();
                message = errorBody.message || errorBody.detail || errorBody.error || message;
            } catch (_) {
                // Keep the HTTP status message if the server did not return JSON.
            }
            throw new Error(message);
        }

        const savedEmployee = await response.json();

        employees.push(savedEmployee);

    } catch (error) {

        console.error("Error:", error);

        alert(error.message);

        return;

    }

    // Reset Search and Filters

    // Reset Search and Filters

    currentPage = 1;

    document.getElementById("searchInput").value = "";

    document.getElementById("departmentFilter").value = "";

    document.getElementById("salarySort").value = "";

    displayEmployees(employees);

    hideEmployeeForm();

    showToast("Employee Added Successfully!");
});


async function editEmployee(id) {
    const employee = employees.find(emp => Number(emp.id) === Number(id));

    if (!employee) {
        alert("Employee not found!");
        return;
    }

    const name = prompt("Enter Employee Name:", employee.name);
    if (name === null) return;

    const email = prompt("Enter Employee Email:", employee.email);
    if (email === null) return;

    const department = prompt("Enter Department:", employee.department);
    if (department === null) return;

    const salary = prompt("Enter Salary:", String(employee.salary));
    if (salary === null) return;

    const status = prompt("Enter Status (Active / Inactive):", employee.status || "Active");
    if (status === null) return;

    const updatedEmployee = {
        name: name.trim(),
        email: email.trim(),
        department: department.trim(),
        salary: Number(salary),
        status: status.trim()
    };

    if (updatedEmployee.name.length < 3 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(updatedEmployee.email) ||
        !updatedEmployee.department ||
        !Number.isFinite(updatedEmployee.salary) ||
        updatedEmployee.salary <= 0 ||
        !["active", "inactive"].includes(updatedEmployee.status.toLowerCase())) {
        alert("Name, email, department, salary, ya status check karo.");
        return;
    }

    updatedEmployee.status =
        updatedEmployee.status.toLowerCase() === "active" ? "Active" : "Inactive";

    try {
        const response = await authFetch(`${API_URL}/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(updatedEmployee)
        });

        if (!response.ok) {
            throw new Error(`Update failed (HTTP ${response.status})`);
        }

        const savedEmployee = await response.json();
        employees = employees.map(emp =>
            Number(emp.id) === Number(id) ? savedEmployee : emp
        );

        searchEmployee();
        alert("Employee Updated Successfully!");
    } catch (error) {
        alert(error.message);
    }
}




async function deleteEmployee(id) {
    if (!confirm("Are you sure you want to delete this employee?")) return;

    try {
        const response = await authFetch(`${API_URL}/${id}`, {
            method: "DELETE"
        });

        if (!response.ok) {
            throw new Error(`Delete failed (HTTP ${response.status})`);
        }

        employees = employees.filter(emp => Number(emp.id) !== Number(id));
        searchEmployee();
        showToast("Employee Deleted Successfully!");
    } catch (error) {
        alert(error.message);
    }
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

//displayEmployees(employees);
    loadEmployees();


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
            {type: "text/csv;charset=utf-8;"}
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

        printWindow.onload = function () {
            printWindow.print();
            printWindow.close();
        };
    }
