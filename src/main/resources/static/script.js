//let employees = [];
let employees = JSON.parse(localStorage.getItem("employees")) || [];

let nextId = employees.length > 0
    ? Math.max(...employees.map(employee => employee.id)) + 1
    : 1;

function displayEmployees(data) {

    const table = document.getElementById("employeeTable");

    table.innerHTML = "";

    data.forEach(employee => {

        let row = `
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

    // document.getElementById("totalEmployees").innerText =
    //     employees.length;
    const activeCount = employees.filter(
        employee => employee.status === "Active"
    ).length;

    document.getElementById("activeEmployees").textContent = activeCount;
}
updateDashboard();



function searchEmployee() {

    const search = document
        .getElementById("searchInput")
        .value.toLowerCase();

    const department = document
        .getElementById("departmentFilter")
        .value;

    const filtered = employees.filter(employee => {

        const matchSearch =
            employee.name.toLowerCase().includes(search) ||
            employee.email.toLowerCase().includes(search);

        const matchDepartment =
            department === "" ||
            employee.department.toLowerCase() === department.toLowerCase();

        return matchSearch && matchDepartment;
    });

    displayEmployees(filtered);
}

// function addEmployee() {
//     alert("Add Employee Form will be developed next!");
// }

function addEmployee() {

    const form = document.getElementById("add-employee");

    form.style.display = "block";

    form.scrollIntoView({
        behavior: "smooth"
    });
}


displayEmployees(employees);

//let employees = [];
//let nextId = 1;

const employeeForm = document.getElementById("employeeForm");

// employeeForm.addEventListener("submit", function(event) {
//
//     event.preventDefault();
//
//     const employee = {
//         id: nextId++,
//         name: document.getElementById("name").value.trim(),
//         email: document.getElementById("email").value.trim(),
//         department: document.getElementById("department").value.trim(),
//         salary: Number(document.getElementById("salary").value)
//     };
//
//     employees.push(employee);
//
//     displayEmployees(employees);
//
//     employeeForm.reset();
//
//     document.getElementById("add-employee").style.display = "none";
//
//     alert("Employee Added Successfully!");
//
// });
employeeForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const department = document.getElementById("department").value.trim();
    const salary = Number(document.getElementById("salary").value);

    if (name.length < 3) {
        alert("Name must contain at least 3 characters!");
        return;
    }

    if (!email.includes("@") || !email.includes(".")) {
        alert("Please enter a valid email!");
        return;
    }

    if (salary <= 0 || !Number.isFinite(salary)) {
        alert("Salary must be greater than zero!");
        return;
    }


        const employee = {
            id: nextId++,
            name: name,
            email: email,
            department: department,
            salary: salary,
            status: document.getElementById("status").value

    };

    employees.push(employee);
    saveEmployees();


    displayEmployees(employees);

    employeeForm.reset();

    document.getElementById("add-employee").style.display = "none";

    alert("Employee Added Successfully!");

});



function saveEmployees() {
    localStorage.setItem("employees", JSON.stringify(employees));
}








function editEmployee(id) {

    const employee = employees.find(emp => emp.id === id);

    if (!employee) {
        return;
    }

    const name = prompt("Enter Employee Name:", employee.name);

    if (name === null) return;

    const email = prompt("Enter Employee Email:", employee.email);

    if (email === null) return;

    const department = prompt("Enter Department:", employee.department);

    if (department === null) return;

    const salary = prompt("Enter Salary:", employee.salary);

    if (salary === null) return;

    employee.name = name.trim();
    employee.email = email.trim();
    employee.department = department.trim();
    employee.salary = Number(salary);
    saveEmployees();

    displayEmployees(employees);


    alert("Employee Updated Successfully!");
}

function deleteEmployee(id) {

    const confirmDelete = confirm(
        "Are you sure you want to delete this employee?"
    );

    if (confirmDelete) {

        employees = employees.filter(
            employee => employee.id !== id
        );

        saveEmployees();


        displayEmployees(employees);

        alert("Employee Deleted Successfully!");
    }
}


function updateDashboard() {

    // Total Employees
    document.getElementById("totalEmployees").innerText =
        employees.length;

    // Active Employees
    const activeCount = employees.filter(
        emp => emp.status === "Active"
    ).length;

    document.getElementById("activeEmployees").innerText =
        activeCount;

    // Total Departments
    const departments = [...new Set(
        employees.map(emp => emp.department)
    )];

    document.getElementById("totalDepartments").innerText =
        departments.length;
}
