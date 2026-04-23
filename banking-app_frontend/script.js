const API_BASE_URL = "http://localhost:8080"; // Change to 8081 if needed
let currentUser = null;

// Register User
function register() {
    const name = document.getElementById("regName").value;
    const email = document.getElementById("regEmail").value;
    const password = document.getElementById("regPassword").value;
    const balance = parseFloat(document.getElementById("regBalance").value);

    if (!name || !email || !password) {
        showMessage("regMessage", "Please fill all fields", "error");
        return;
    }

    fetch(`${API_BASE_URL}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, balance })
    })
    .then(res => {
        if (!res.ok) throw new Error("Registration failed");
        return res.json();
    })
    .then(data => {
        showMessage("regMessage", `✅ Account created! Your ID: ${data.id}`, "success");
        document.getElementById("regName").value = "";
        document.getElementById("regEmail").value = "";
        document.getElementById("regPassword").value = "";
        document.getElementById("regBalance").value = "0";
    })
    .catch(err => {
        showMessage("regMessage", "❌ " + err.message, "error");
    });
}

// Login User
function login() {
    const email = document.getElementById("loginEmail").value;
    const password = document.getElementById("loginPassword").value;

    if (!email || !password) {
        showMessage("loginMessage", "Please fill all fields", "error");
        return;
    }

    fetch(`${API_BASE_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
    })
    .then(res => {
        if (!res.ok) throw new Error("Invalid credentials");
        return res.json();
    })
    .then(user => {
        currentUser = user;
        
        // Update balance slot with animation
        updateBalanceDisplay(user.balance);
        document.getElementById("userName").innerHTML = `<strong>${user.name}</strong>`;
        
        // Show banking section, hide auth sections
        document.getElementById("bankingSection").style.display = "block";
        document.getElementById("registerCard").style.display = "none";
        document.getElementById("loginCard").style.display = "none";
        
        showMessage("loginMessage", `✅ Welcome ${user.name}!`, "success");
        
        // Clear login fields
        document.getElementById("loginEmail").value = "";
        document.getElementById("loginPassword").value = "";
    })
    .catch(err => {
        showMessage("loginMessage", "❌ " + err.message, "error");
    });
}

// Update Balance Display with Animation
function updateBalanceDisplay(balance) {
    const balanceElement = document.getElementById("balanceDisplay");
    const oldBalance = parseFloat(balanceElement.innerText.replace('$', ''));
    const newBalance = balance;
    
    // Add animation class
    balanceElement.style.animation = 'none';
    balanceElement.offsetHeight; // Trigger reflow
    balanceElement.style.animation = 'pulse 0.5s ease';
    
    // Format with 2 decimal places
    balanceElement.innerText = `$${newBalance.toFixed(2)}`;
    
    // Add color effect based on balance
    if (newBalance > oldBalance) {
        balanceElement.style.color = '#4caf50';
        setTimeout(() => balanceElement.style.color = '#ffd700', 500);
    } else if (newBalance < oldBalance) {
        balanceElement.style.color = '#ff9800';
        setTimeout(() => balanceElement.style.color = '#ffd700', 500);
    }
}

// Refresh Balance
function refreshBalance() {
    if (!currentUser) return;
    
    fetch(`${API_BASE_URL}/api/user/${currentUser.id}`)
    .then(res => res.json())
    .then(user => {
        currentUser = user;
        updateBalanceDisplay(user.balance);
        showMessage("depositMessage", "💰 Balance updated!", "info");
    })
    .catch(err => console.error("Error refreshing balance:", err));
}

// Deposit Money
function deposit() {
    const amount = parseFloat(document.getElementById("depositAmount").value);
    
    if (!amount || amount <= 0) {
        showMessage("depositMessage", "Please enter valid amount", "error");
        return;
    }

    fetch(`${API_BASE_URL}/api/user/deposit/${currentUser.id}?amount=${amount}`, {
        method: "PUT"
    })
    .then(res => {
        if (!res.ok) throw new Error("Deposit failed");
        return res.json();
    })
    .then(user => {
        currentUser = user;
        updateBalanceDisplay(user.balance);
        showMessage("depositMessage", `✅ Deposited $${amount.toFixed(2)} successfully!`, "success");
        document.getElementById("depositAmount").value = "";
    })
    .catch(err => {
        showMessage("depositMessage", "❌ Deposit failed: " + err.message, "error");
    });
}

// Withdraw Money
function withdraw() {
    const amount = parseFloat(document.getElementById("withdrawAmount").value);
    
    if (!amount || amount <= 0) {
        showMessage("withdrawMessage", "Please enter valid amount", "error");
        return;
    }

    if (amount > currentUser.balance) {
        showMessage("withdrawMessage", `❌ Insufficient balance! Available: $${currentUser.balance}`, "error");
        return;
    }

    fetch(`${API_BASE_URL}/api/user/withdraw/${currentUser.id}?amount=${amount}`, {
        method: "PUT"
    })
    .then(res => {
        if (!res.ok) throw new Error("Withdrawal failed");
        return res.json();
    })
    .then(user => {
        currentUser = user;
        updateBalanceDisplay(user.balance);
        showMessage("withdrawMessage", `✅ Withdrawn $${amount.toFixed(2)} successfully!`, "success");
        document.getElementById("withdrawAmount").value = "";
    })
    .catch(err => {
        showMessage("withdrawMessage", "❌ Withdrawal failed: " + err.message, "error");
    });
}

// Transfer Money
function transfer() {
    const toId = parseInt(document.getElementById("transferToId").value);
    const amount = parseFloat(document.getElementById("transferAmount").value);
    
    if (!toId || !amount || amount <= 0) {
        showMessage("transferMessage", "Please fill all fields correctly", "error");
        return;
    }

    if (amount > currentUser.balance) {
        showMessage("transferMessage", `❌ Insufficient balance! Available: $${currentUser.balance}`, "error");
        return;
    }

    fetch(`${API_BASE_URL}/api/user/transfer?from=${currentUser.id}&to=${toId}&amount=${amount}`, {
        method: "POST"
    })
    .then(res => {
        if (!res.ok) throw new Error("Transfer failed");
        return res.text();
    })
    .then(message => {
        refreshBalance();
        showMessage("transferMessage", `✅ ${message}`, "success");
        document.getElementById("transferToId").value = "";
        document.getElementById("transferAmount").value = "";
    })
    .catch(err => {
        showMessage("transferMessage", "❌ Transfer failed: " + err.message, "error");
    });
}

// Logout
function logout() {
    currentUser = null;
    document.getElementById("bankingSection").style.display = "none";
    document.getElementById("registerCard").style.display = "block";
    document.getElementById("loginCard").style.display = "block";
    
    // Clear all messages
    document.getElementById("regMessage").innerHTML = "";
    document.getElementById("loginMessage").innerHTML = "";
    document.getElementById("depositMessage").innerHTML = "";
    document.getElementById("withdrawMessage").innerHTML = "";
    document.getElementById("transferMessage").innerHTML = "";
    
    // Reset balance display
    document.getElementById("balanceDisplay").innerText = "$0.00";
}

// Helper function to show messages
function showMessage(elementId, message, type) {
    const element = document.getElementById(elementId);
    element.innerHTML = message;
    element.className = type;
    setTimeout(() => {
        element.innerHTML = "";
        element.className = "";
    }, 3000);
}

// Add CSS animation
const style = document.createElement('style');
style.textContent = `
    @keyframes pulse {
        0% { transform: scale(1); }
        50% { transform: scale(1.05); }
        100% { transform: scale(1); }
    }
`;
document.head.appendChild(style);