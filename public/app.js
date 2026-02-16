const API_URL = 'http://localhost:3000/api';

// DOM Elements
const authSection = document.getElementById('auth-section');
const dashboardSection = document.getElementById('dashboard-section');
const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');
const expenseForm = document.getElementById('expenseForm');
const expenseList = document.getElementById('expense-list');
const totalAmountDisplay = document.getElementById('total-amount');
const logoutBtn = document.getElementById('logout-btn');
const showRegisterLink = document.getElementById('show-register');
const showLoginLink = document.getElementById('show-login');

// State
let token = localStorage.getItem('token');

// Init
if (token) {
    showDashboard();
    fetchExpenses();
} else {
    showAuth();
}

// Event Listeners
showRegisterLink.addEventListener('click', (e) => {
    e.preventDefault();
    document.getElementById('login-form').classList.add('hidden');
    document.getElementById('register-form').classList.remove('hidden');
});

showLoginLink.addEventListener('click', (e) => {
    e.preventDefault();
    document.getElementById('register-form').classList.add('hidden');
    document.getElementById('login-form').classList.remove('hidden');
});

loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = document.getElementById('login-username').value;
    const password = document.getElementById('login-password').value;

    try {
        const res = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });

        const data = await res.json();
        if (res.ok) {
            token = data.token;
            localStorage.setItem('token', token);
            showDashboard();
            fetchExpenses();
        } else {
            alert(data.msg);
        }
    } catch (err) {
        console.error(err);
        alert('Login failed. Check console.');
    }
});

registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = document.getElementById('register-username').value;
    const password = document.getElementById('register-password').value;

    try {
        const res = await fetch(`${API_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });

        const data = await res.json();
        if (res.ok) {
            token = data.token;
            localStorage.setItem('token', token);
            showDashboard();
            fetchExpenses();
        } else {
            alert(data.msg);
        }
    } catch (err) {
        console.error(err);
        alert('Registration failed. Check console.');
    }
});

logoutBtn.addEventListener('click', () => {
    token = null;
    localStorage.removeItem('token');
    showAuth();
});

expenseForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const title = document.getElementById('expense-title').value;
    const amount = document.getElementById('expense-amount').value;
    const category = document.getElementById('expense-category').value;
    const date = document.getElementById('expense-date').value;

    try {
        const res = await fetch(`${API_URL}/expenses`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-auth-token': token
            },
            body: JSON.stringify({ title, amount, category, date })
        });

        if (res.ok) {
            fetchExpenses();
            expenseForm.reset();
        }
    } catch (err) {
        console.error(err);
    }
});

// Functions
function showAuth() {
    authSection.classList.remove('hidden');
    dashboardSection.classList.add('hidden');
}

function showDashboard() {
    authSection.classList.add('hidden');
    dashboardSection.classList.remove('hidden');
}

async function fetchExpenses() {
    try {
        const res = await fetch(`${API_URL}/expenses`, {
            headers: { 'x-auth-token': token }
        });
        const expenses = await res.json();
        renderExpenses(expenses);
    } catch (err) {
        console.error(err);
    }
}

function renderExpenses(expenses) {
    expenseList.innerHTML = '';
    let total = 0;

    expenses.forEach(expense => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${expense.title}</td>
            <td>$${expense.amount}</td>
            <td>${expense.category}</td>
            <td>${new Date(expense.date).toLocaleDateString()}</td>
            <td><button class="delete-btn" onclick="deleteExpense('${expense._id}')">Delete</button></td>
        `;
        expenseList.appendChild(row);
        total += parseFloat(expense.amount);
    });

    totalAmountDisplay.textContent = total.toFixed(2);
}

window.deleteExpense = async (id) => {
    if (!confirm('Are you sure?')) return;
    try {
        const res = await fetch(`${API_URL}/expenses/${id}`, {
            method: 'DELETE',
            headers: { 'x-auth-token': token }
        });
        if (res.ok) {
            fetchExpenses();
        }
    } catch (err) {
        console.error(err);
    }
};
