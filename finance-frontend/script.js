// ---------- CONSTANTS ----------
const TRANSACTION_KEY = "finance-transactions";
const PROFILE_KEY = "finance-profile";
const OTHER_USERS_KEY = "finance-other-users";

// ---------- DATA ----------
let transactions = [];
let profile = {
    username: "Nandana Nair",
    email: "",
    password: "",
    monthlySaving: 0
};
let otherUsers = [];

// ---------- LOAD FROM LOCALSTORAGE ----------
const savedTransactions = localStorage.getItem(TRANSACTION_KEY);
if (savedTransactions) {
    try {
        transactions = JSON.parse(savedTransactions) || [];
    } catch {
        transactions = [];
    }
}

const savedProfile = localStorage.getItem(PROFILE_KEY);
if (savedProfile) {
    try {
        profile = { ...profile, ...JSON.parse(savedProfile) };
    } catch {
        /* keep default */
    }
}

const savedOtherUsers = localStorage.getItem(OTHER_USERS_KEY);
if (savedOtherUsers) {
    try {
        otherUsers = JSON.parse(savedOtherUsers) || [];
    } catch {
        otherUsers = [];
    }
}

// ---------- DOM ELEMENTS ----------
const form = document.getElementById("transaction-form");
const tbody = document.getElementById("transaction-body");
const totalIncomeEl = document.getElementById("total-income");
const totalExpenseEl = document.getElementById("total-expense");
const balanceEl = document.getElementById("balance");

const dateInput = document.getElementById("date");
const typeSelect = document.getElementById("type");
const categorySelect = document.getElementById("category");
const amountInput = document.getElementById("amount");

const formErrorEl = document.getElementById("form-error");

// Navbar / profile
const menuToggle = document.getElementById("menu-toggle");
const menuDropdown = document.getElementById("menu-dropdown");
const profileToggle = document.getElementById("profile-toggle");
const profileMenu = document.getElementById("profile-menu");
const profileUsername = document.getElementById("profile-username");
const profilePic = document.getElementById("profile-pic");
const btnGenerateInfo = document.getElementById("btn-generate-info");
const btnLogout = document.getElementById("btn-logout");
const btnUserDetails = document.getElementById("btn-user-details");
const btnAddUserToggle = document.getElementById("btn-add-user-toggle");

// Add user panel
const addUserContainer = document.getElementById("add-user-container");
const newUserNameInput = document.getElementById("new-user-name");
const newUserEmailInput = document.getElementById("new-user-email");
const btnSaveNewUser = document.getElementById("btn-save-new-user");

// Profile form
const profileForm = document.getElementById("profile-form");
const profileNameInput = document.getElementById("profile-name-input");
const profileEmailInput = document.getElementById("profile-email-input");
const profilePasswordInput = document.getElementById("profile-password-input");
const profileSavingInput = document.getElementById("profile-saving-input");
const profileSaveMessage = document.getElementById("profile-save-message");

// Canvas for chart
const chartCanvas = document.getElementById("finance-chart");
const chartCtx = chartCanvas.getContext("2d");

// Mutual fund simulation
const mfChangeInput = document.getElementById("mf-change-input");
const mfCalcBtn = document.getElementById("mf-calc-btn");
const mfResult = document.getElementById("mf-result");

// ---------- INIT PROFILE UI ----------
function applyProfileToUI() {
    const name = profile.username || "User";
    profileUsername.textContent = name;
    profileToggle.textContent = name + " ▾";
    profilePic.textContent = name.charAt(0).toUpperCase();

    profileNameInput.value = profile.username || "";
    profileEmailInput.value = profile.email || "";
    profilePasswordInput.value = profile.password || "";
    profileSavingInput.value = profile.monthlySaving || "";
}
applyProfileToUI();

// ---------- DATE LIMIT: NO FUTURE DATES ----------
const todayStr = new Date().toISOString().split("T")[0];
dateInput.max = todayStr;

// ---------- CATEGORY OPTIONS BASED ON TYPE ----------
function updateCategoryOptions() {
    const type = typeSelect.value;
    categorySelect.innerHTML = "";

    const placeholder = document.createElement("option");
    placeholder.disabled = true;
    placeholder.selected = true;
    placeholder.value = "";
    placeholder.textContent = type === "" ? "Select type first" : "Select category";
    categorySelect.appendChild(placeholder);

    let options = [];
    if (type === "income") {
        options = ["Salary", "Bonus", "Freelance", "Interest", "Gift", "Other income"];
    } else if (type === "expense") {
        options = ["Food", "Rent", "Transport", "Shopping", "Bills", "Entertainment", "Other expense"];
    }

    options.forEach(label => {
        const opt = document.createElement("option");
        opt.value = label;
        opt.textContent = label;
        categorySelect.appendChild(opt);
    });
}
typeSelect.addEventListener("change", updateCategoryOptions);
updateCategoryOptions(); // initial

// ---------- NAVBAR DROPDOWNS ----------
function closeAllDropdowns() {
    menuDropdown.classList.remove("show");
    profileMenu.classList.remove("show");
}

menuToggle.addEventListener("click", function (e) {
    e.stopPropagation();
    menuDropdown.classList.toggle("show");
    profileMenu.classList.remove("show");
});

profileToggle.addEventListener("click", function (e) {
    e.stopPropagation();
    profileMenu.classList.toggle("show");
    menuDropdown.classList.remove("show");
});

// Close dropdowns if click outside
document.addEventListener("click", function () {
    closeAllDropdowns();
});

// Handle left menu actions
menuDropdown.addEventListener("click", function (e) {
    if (!e.target.matches(".dropdown-item")) return;
    const action = e.target.dataset.action;

    if (action === "go-summary") {
        document.getElementById("summary-section")
            .scrollIntoView({ behavior: "smooth" });
    } else if (action === "go-history") {
        document.getElementById("history-section")
            .scrollIntoView({ behavior: "smooth" });
    } else if (action === "go-analytics") {
        document.getElementById("analytics-section")
            .scrollIntoView({ behavior: "smooth" });
    } else if (action === "go-savings") {
        alert("Savings menu: in a full version this could show separate long-term saving goals.");
    }
});

// Profile dropdown actions
btnGenerateInfo.addEventListener("click", function () {
    alert(
        "User: " + (profile.username || "User") +
        "\nEmail: " + (profile.email || "not set") +
        "\nPlanned monthly saving: ₹" + (profile.monthlySaving || 0) +
        "\n\nCurrent totals:\n" +
        "Total income: " + totalIncomeEl.textContent + "\n" +
        "Total expense: " + totalExpenseEl.textContent + "\n" +
        "Balance: " + balanceEl.textContent
    );
});

btnLogout.addEventListener("click", function () {
    if (confirm("Simulate logout?\nThis will clear all saved transactions from this browser.")) {
        transactions = [];
        localStorage.removeItem(TRANSACTION_KEY);
        saveAndRender();
    }
});

btnUserDetails.addEventListener("click", function () {
    document.getElementById("profile-section")
        .scrollIntoView({ behavior: "smooth" });
    closeAllDropdowns();
});

// Add another user dropdown
btnAddUserToggle.addEventListener("click", function (e) {
    e.stopPropagation();
    // toggle small panel inside dropdown
    const visible = addUserContainer.style.display === "block";
    addUserContainer.style.display = visible ? "none" : "block";
});

btnSaveNewUser.addEventListener("click", function () {
    const name = newUserNameInput.value.trim();
    const email = newUserEmailInput.value.trim();

    if (!name || !email) {
        alert("Please enter both name and email for the new user.");
        return;
    }

    otherUsers.push({ name, email });
    localStorage.setItem(OTHER_USERS_KEY, JSON.stringify(otherUsers));

    alert("New user saved locally:\n" + name + " (" + email + ")\nThis demo does not switch users, but shows multi-user design.");

    newUserNameInput.value = "";
    newUserEmailInput.value = "";
    addUserContainer.style.display = "none";
});

// ---------- PROFILE FORM ----------
profileForm.addEventListener("submit", function (e) {
    e.preventDefault();
    const username = profileNameInput.value.trim();
    const email = profileEmailInput.value.trim();
    const password = profilePasswordInput.value;
    const savingStr = profileSavingInput.value.trim();

    let saving = 0;
    if (savingStr !== "") {
        saving = parseFloat(savingStr);
        if (isNaN(saving) || saving < 0) {
            profileSaveMessage.textContent = "Monthly saving must be a non-negative number.";
            profileSaveMessage.style.color = "#b91c1c";
            return;
        }
    }

    if (!username) {
        profileSaveMessage.textContent = "Username is required.";
        profileSaveMessage.style.color = "#b91c1c";
        return;
    }

    profile.username = username;
    profile.email = email;
    profile.password = password;
    profile.monthlySaving = saving;

    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
    applyProfileToUI();
    updateSummary(); // refresh graph + mutual fund block

    profileSaveMessage.textContent = "Profile saved successfully.";
    profileSaveMessage.style.color = "#16a34a";
});

// ---------- FORM SUBMIT (TRANSACTION) ----------
form.addEventListener("submit", function (e) {
    e.preventDefault();
    formErrorEl.textContent = "";

    const date = dateInput.value;
    const type = typeSelect.value;
    const category = categorySelect.value;
    const description = document.getElementById("description").value.trim();
    const amountStr = amountInput.value.trim();

    const errors = [];

    if (!date) errors.push("Date is required.");
    if (!type) errors.push("Type (income/expense) is required.");
    if (!category) errors.push("Category is required.");

    let amount = parseFloat(amountStr);
    if (amountStr === "" || isNaN(amount)) {
        errors.push("Amount must be a valid number.");
    } else if (amount <= 0) {
        errors.push("Amount must be a positive number (greater than 0).");
    }

    if (date && date > todayStr) {
        errors.push("You cannot select a future date.");
    }

    if (errors.length > 0) {
        formErrorEl.textContent = errors[0]; // show highest priority error
        return;
    }

    const transaction = {
        id: Date.now(),
        date,
        type,
        category,
        description,
        amount
    };

    transactions.push(transaction);
    saveAndRender();

    form.reset();
    updateCategoryOptions();
});

// ---------- SAVE + RENDER ----------
function saveAndRender() {
    localStorage.setItem(TRANSACTION_KEY, JSON.stringify(transactions));
    renderTable();
    updateSummary();
}

// Table
function renderTable() {
    tbody.innerHTML = "";

    if (transactions.length === 0) {
        const row = tbody.insertRow();
        const cell = row.insertCell(0);
        cell.colSpan = 6;
        cell.textContent = "No transactions added yet.";
        return;
    }

    transactions.forEach(t => {
        const row = tbody.insertRow();

        row.insertCell(0).textContent = t.date;

        const typeCell = row.insertCell(1);
        typeCell.textContent = t.type === "income" ? "Income" : "Expense";
        typeCell.className = t.type === "income" ? "badge-income" : "badge-expense";

        row.insertCell(2).textContent = t.category;
        row.insertCell(3).textContent = t.description || "-";
        row.insertCell(4).textContent = t.amount.toFixed(2);

        const actionCell = row.insertCell(5);
        const btn = document.createElement("button");
        btn.textContent = "Delete";
        btn.className = "delete-btn";
        btn.onclick = function () {
            deleteTransaction(t.id);
        };
        actionCell.appendChild(btn);
    });
}

// Summary + graph
function updateSummary() {
    let income = 0;
    let expense = 0;

    transactions.forEach(t => {
        if (t.type === "income") {
            income += t.amount;
        } else {
            expense += t.amount;
        }
    });

    const balance = income - expense;

    totalIncomeEl.textContent = "₹" + income.toFixed(2);
    totalExpenseEl.textContent = "₹" + expense.toFixed(2);
    balanceEl.textContent = "₹" + balance.toFixed(2);

    drawChart(income, expense, profile.monthlySaving || 0);
    updateMutualFundInfo(income, expense);
}

function deleteTransaction(id) {
    transactions = transactions.filter(t => t.id !== id);
    saveAndRender();
}

// ---------- SIMPLE BAR CHART ----------
function drawChart(income, expense, saving) {
    const ctx = chartCtx;
    const w = chartCanvas.width;
    const h = chartCanvas.height;

    ctx.clearRect(0, 0, w, h);

    const labels = ["Income", "Expense", "Saving"];
    const values = [income, expense, saving];

    const maxVal = Math.max(...values, 1);
    const padding = 40;
    const barWidth = 60;
    const gap = (w - 2 * padding - barWidth * labels.length) / (labels.length - 1 || 1);

    ctx.font = "12px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    values.forEach((val, i) => {
        const x = padding + i * (barWidth + gap);
        const barHeight = (val / maxVal) * (h - 80);
        const y = h - padding - barHeight;

        let color = "#2563eb";
        if (labels[i] === "Income") color = "#16a34a";
        if (labels[i] === "Expense") color = "#dc2626";

        ctx.fillStyle = color;
        ctx.fillRect(x, y, barWidth, barHeight);

        ctx.fillStyle = "#111827";
        ctx.fillText("₹" + val.toFixed(0), x + barWidth / 2, y - 10);
        ctx.fillText(labels[i], x + barWidth / 2, h - padding / 2);
    });

    ctx.strokeStyle = "#9ca3af";
    ctx.beginPath();
    ctx.moveTo(padding - 10, h - padding);
    ctx.lineTo(w - padding + 10, h - padding);
    ctx.stroke();
}

// ---------- MUTUAL FUND / NIFTY-STYLE SIM ----------
function updateMutualFundInfo() {
    const change = parseFloat(mfChangeInput.value) || 0;
    const base = profile.monthlySaving || 0;

    if (base === 0) {
        mfResult.textContent = "Set a planned monthly saving above to see the effect of market changes.";
        return;
    }

    const newAmount = base * (1 + change / 100);
    const diff = newAmount - base;
    const sign = diff >= 0 ? "+" : "-";

    mfResult.textContent =
        "If you invest ₹" + base.toFixed(2) +
        " and the index/mutual fund changes by " + change.toFixed(1) + "%, " +
        "your amount becomes ₹" + newAmount.toFixed(2) +
        " (" + sign + "₹" + Math.abs(diff).toFixed(2) + ").";
}

mfCalcBtn.addEventListener("click", function () {
    updateMutualFundInfo();
});

mfChangeInput.addEventListener("input", function () {
    updateMutualFundInfo();
});

// ---------- INITIAL RENDER ----------
saveAndRender();
updateMutualFundInfo();
