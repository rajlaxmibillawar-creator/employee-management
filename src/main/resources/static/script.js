
// =====================================
// EMPLOYEE MANAGEMENT SYSTEM
// =====================================

// Get employees from LocalStorage
let employees = JSON.parse(localStorage.getItem("employees")) || [];

// Generate next employee ID
let nextId = employees.length > 0
    ? Math.max(...employees.map(employee => Number(employee.id))) + 1
    : 1;


// =====================================
// DISPLAY EMPLOYEES
// =====================================

function displayEmployees(data) {

    const table = document.getElementById("employeeTable");

    table.innerHTML = "";

    data.forEach(employee => {

        const row = `
            <tr>
                <td>${employee.id}</td>
                <td>${employee.name}</td>
                <td>${employee.email}</td>
                <td>${employee.department}</td>
                <td>${employee.status || "Active"}</td>
                <td>₹${employee.salary}</td>

                <td>
                    <button onclick="editEmployee(${employee.id})">
                        Edit
                    </button>

                    <button onclick="deleteEmployee(${employee.id})">
                        Delete
                    </button>
                </td>
            </tr>
        `;

        table.innerHTML += row;
    });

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
        employees.map(employee => employee.department)
    );

    document.getElementById("totalDepartments").textContent =
        departments.size;


}


// =====================================
// SEARCH EMPLOYEE
// =====================================

function searchEmployee() {

    const search = document.getElementById("searchInput")
        .value.toLowerCase();

    const department = document.getElementById("departmentFilter")
        .value;

    const salarySort = document.getElementById("salarySort").value;


    const filtered = employees.filter(employee => {

        const matchSearch =
            employee.name.toLowerCase().includes(search) ||
            employee.email.toLowerCase().includes(search);

        const matchDepartment =
            department === "" ||
            employee.department.toLowerCase() === department.toLowerCase();

        return matchSearch && matchDepartment;
    });
    if (salarySort === "low") {
        filtered.sort((a, b) => Number(a.salary) - Number(b.salary));
    }

    if (salarySort === "high") {
        filtered.sort((a, b) => Number(b.salary) - Number(a.salary));
    }

    displayEmployees(filtered);
}


// =====================================
// ADD EMPLOYEE FORM
// =====================================

function addEmployee() {

    const form = document.getElementById("add-employee");

    form.style.display = "block";

    form.scrollIntoView({
        behavior: "smooth"
    });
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


    // Check Duplicate Email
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

    displayEmployees(employees);


    // Reset Form
    employeeForm.reset();

    document.getElementById("add-employee").style.display = "none";

    alert("Employee Added Successfully!");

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

    const status = prompt(
        "Enter Status (Active/Inactive):",
        employee.status || "Active"
    );

    if (status === null) return;

    if (!["Active", "Inactive"].includes(status.trim())) {
        alert("Status must be Active or Inactive!");
        return;
    }



    const salary = prompt(
        "Enter Salary:",
        String(employee.salary)
    );

    if (salary === null) return;


    // Validation
    if (name.trim().length < 3) {

        alert("Name must contain at least 3 characters!");

        return;
    }


    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {

        alert("Please enter a valid email!");

        return;
    }


    const numericSalary = Number(salary);

    if (!Number.isFinite(numericSalary) || numericSalary <= 0) {

        alert("Salary must be greater than zero!");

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

    employee.status = status.trim();



    saveEmployees();

    displayEmployees(employees);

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

    displayEmployees(employees);

    alert("Employee Deleted Successfully!");

}


// =====================================
// INITIALIZE APPLICATION
// =====================================

displayEmployees(employees);
