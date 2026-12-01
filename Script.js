

// DEN TRACK - Business Debt Management System

let customers = JSON.parse(localStorage.getItem("denTrackCustomers")) || [];

function saveCustomers() {
    localStorage.setItem("denTrackCustomers", JSON.stringify(customers));
    updateDashboard();
    displayCustomers();
    displayRepayments();
}

function addCustomer(name, phone, amount, description, dueDate) {
    amount = Number(amount);

    if (!name || !phone || !Number.isFinite(amount) || amount <= 0) {
        alert("Enter valid customer details.");
        return;
    }

    customers.push({
        id: Date.now(),
        name: name.trim(),
        phone: phone.trim(),
        amount,
        description: description || "General debt",
        dueDate,
        repayments: [],
        createdAt: new Date().toISOString()
    });

    saveCustomers();
    alert("Customer registered successfully!");
}

function getPaid(customer) {
    return customer.repayments.reduce(
        (total, payment) => total + Number(payment.amount), 0
    );
}

function getBalance(customer) {
    return Math.max(0, Number(customer.amount) - getPaid(customer));
}

function recordPayment(customerId, amount) {
    const customer = customers.find(
        item => String(item.id) === String(customerId)
    );

    amount = Number(amount);

    if (!customer || !Number.isFinite(amount) || amount <= 0) {
        alert("Invalid customer ID or payment amount.");
        return;
    }

    if (amount > getBalance(customer)) {
        alert("Payment cannot exceed the outstanding balance.");
        return;
    }

    customer.repayments.push({
        amount,
        date: new Date().toISOString()
    });

    saveCustomers();
    alert("Repayment recorded successfully!");
}

function displayCustomers(searchTerm = "") {
    const table = document.getElementById("customerTable");
    if (!table) return;

    table.innerHTML = "";

    customers.filter(customer =>
        customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        customer.phone.includes(searchTerm)
    ).forEach(customer => {
        const balance = getBalance(customer);
        const row = document.createElement("tr");

        const values = [
            customer.id,
            customer.name,
            customer.phone,
            customer.description,
            `KES ${customer.amount.toLocaleString()}`,
            `KES ${getPaid(customer).toLocaleString()}`,
            `KES ${balance.toLocaleString()}`,
            balance === 0 ? "Paid" : "Pending"
        ];

        values.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        table.appendChild(row);
    });
}

function displayRepayments() {
    const table = document.getElementById("repaymentTable");
    if (!table) return;

    table.innerHTML = "";

    customers.forEach(customer => {
        customer.repayments.forEach(payment => {
            const row = document.createElement("tr");

            [
                customer.name,
                `KES ${Number(payment.amount).toLocaleString()}`,
                new Date(payment.date).toLocaleDateString()
            ].forEach(value => {
                const cell = document.createElement("td");
                cell.textContent = value;
                row.appendChild(cell);
            });

            table.appendChild(row);
        });
    });
}

function updateDashboard() {
    const totalDebt = customers.reduce(
        (sum, customer) => sum + Number(customer.amount), 0
    );

    const totalPaid = customers.reduce(
        (sum, customer) => sum + getPaid(customer), 0
    );

    const outstanding = totalDebt - totalPaid;

    const overdue = customers.filter(customer =>
        customer.dueDate &&
        new Date(customer.dueDate + "T23:59:59") < new Date() &&
        getBalance(customer) > 0
    ).length;

    const values = {
        totalCustomers: customers.length,
        totalDebt: `KES ${outstanding.toLocaleString()}`,
        totalPaid: `KES ${totalPaid.toLocaleString()}`,
        overdueCustomers: overdue
    };

    Object.entries(values).forEach(([id, value]) => {
        const element = document.getElementById(id);
        if (element) element.textContent = value;
    });
}

document.addEventListener("DOMContentLoaded", () => {

    document.getElementById("customerForm").addEventListener("submit", event => {
        event.preventDefault();

        addCustomer(
            document.getElementById("customerName").value,
            document.getElementById("customerPhone").value,
            document.getElementById("debtAmount").value,
            document.getElementById("description").value,
            document.getElementById("dueDate").value
        );

        event.target.reset();
    });

    document.getElementById("paymentForm").addEventListener("submit", event => {
        event.preventDefault();

        recordPayment(
            document.getElementById("customerId").value,
            document.getElementById("paymentAmount").value
        );

        event.target.reset();
    });

    document.getElementById("customerSearch").addEventListener("input", event => {
        displayCustomers(event.target.value);
    });

    updateDashboard();
    displayCustomers();
    displayRepayments();
});

                    
