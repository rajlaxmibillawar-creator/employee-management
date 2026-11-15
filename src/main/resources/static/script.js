let employees = [];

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
                <td>₹${employee.salary}</td>
            </tr>
        `;

        table.innerHTML += row;
    });

    document.getElementById("totalEmployees").innerText =
        employees.length;
}

function searchEmployee() {

    const search = document
        .getElementById("searchInput")
        .value.toLowerCase();

    const filtered = employees.filter(employee =>
        employee.name.toLowerCase().includes(search)
    );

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