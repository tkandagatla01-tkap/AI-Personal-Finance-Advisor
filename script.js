
// ======================================
// AI PERSONAL FINANCE ADVISOR
// COMPLETE JAVASCRIPT - DAY 35
// ======================================


// 1. BASIC FINANCIAL INFORMATION

let income = 20000;
let startingExpenses = 8000;

let expenseList = JSON.parse(localStorage.getItem("expenses")) || [];

let expenseChart = null;
let monthlyChart = null;
let budgetComparisonChart = null;

let editingExpenseId = null;


// ======================================
// 2. DATE CONVERSION
// ======================================

function normalizeExpenseDate(value) {

    if (!value) return "";

    let dateString = String(value);

    if (/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
        return dateString;
    }

    let parsedDate = new Date(dateString);

    if (Number.isNaN(parsedDate.getTime())) {
        return "";
    }

    let year = parsedDate.getUTCFullYear();
    let month = String(parsedDate.getUTCMonth() + 1).padStart(2, "0");
    let day = String(parsedDate.getUTCDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}


// ======================================
// 3. SAVE EXPENSES
// ======================================

function saveExpenses() {
    localStorage.setItem("expenses", JSON.stringify(expenseList));
}


// ======================================
// 4. UPDATE MAIN DASHBOARD
// ======================================

function updateDashboard() {

    let extraExpenses = expenseList.reduce(function(total, expense) {
        return total + Number(expense.amount);
    }, 0);

    let totalExpenses = startingExpenses + extraExpenses;
    let balance = income - totalExpenses;

    document.getElementById("income").innerText =
        "₹" + income.toLocaleString("en-IN");

    document.getElementById("expenses").innerText =
        "₹" + totalExpenses.toLocaleString("en-IN");

    document.getElementById("balance").innerText =
        "₹" + balance.toLocaleString("en-IN");
}


// ======================================
// 5. CATEGORY ANALYSIS
// ======================================

function getCategoryTotals() {

    let categoryTotals = {};

    expenseList.forEach(function(expense) {

        let category = expense.category || "Other";
        let amount = Number(expense.amount) || 0;

        categoryTotals[category] =
            (categoryTotals[category] || 0) + amount;

    });

    return categoryTotals;
}


function showCategoryAnalysis() {

    let categoryTotals = getCategoryTotals();

    let analysis = document.getElementById("categoryAnalysis");

    analysis.innerHTML = "";

    for (let category in categoryTotals) {

        let div = document.createElement("div");

        div.className = "category-item";

        div.innerHTML = `
            <span>${category}</span>
            <strong>₹${categoryTotals[category].toLocaleString("en-IN")}</strong>
        `;

        analysis.appendChild(div);

    }

    if (Object.keys(categoryTotals).length === 0) {
        analysis.innerText = "No expense records available yet.";
    }
}


// ======================================
// 6. EXPENSE PIE CHART
// ======================================

function showExpenseChart() {

    let categoryTotals = getCategoryTotals();

    let categories = Object.keys(categoryTotals);
    let amounts = Object.values(categoryTotals);

    let chartCanvas = document.getElementById("expenseChart");

    if (expenseChart) {
        expenseChart.destroy();
        expenseChart = null;
    }

    if (categories.length === 0) return;

    expenseChart = new Chart(chartCanvas, {

        type: "pie",

        data: {
            labels: categories,

            datasets: [{
                data: amounts,

                backgroundColor: [
                    "#5B8FF9",
                    "#61DDAA",
                    "#65789B",
                    "#F6BD16",
                    "#7262FD",
                    "#78D3F8",
                    "#9661BC"
                ]
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false
        }

    });
}


// ======================================
// 7. SEARCH, FILTER AND SORT
// ======================================

function getFilteredExpenses() {

    let searchValue = document
        .getElementById("searchExpense")
        .value.trim().toLowerCase();

    let selectedCategory =
        document.getElementById("filterCategory").value;

    let selectedDate =
        document.getElementById("filterDate").value;

    let selectedSort =
        document.getElementById("sortExpenses").value;


    let filteredExpenses = expenseList.filter(function(expense) {

        let matchesName = String(expense.name)
            .toLowerCase()
            .includes(searchValue);

        let matchesCategory =
            selectedCategory === "" ||
            expense.category === selectedCategory;

        let matchesDate =
            selectedDate === "" ||
            normalizeExpenseDate(expense.date) === selectedDate;

        return matchesName && matchesCategory && matchesDate;

    });


    if (selectedSort === "lowToHigh") {

        filteredExpenses.sort(function(a, b) {
            return Number(a.amount) - Number(b.amount);
        });

    }

    else if (selectedSort === "highToLow") {

        filteredExpenses.sort(function(a, b) {
            return Number(b.amount) - Number(a.amount);
        });

    }

    else if (selectedSort === "newest") {

        filteredExpenses.sort(function(a, b) {
            return normalizeExpenseDate(b.date)
                .localeCompare(normalizeExpenseDate(a.date));
        });

    }

    else if (selectedSort === "oldest") {

        filteredExpenses.sort(function(a, b) {
            return normalizeExpenseDate(a.date)
                .localeCompare(normalizeExpenseDate(b.date));
        });

    }

    return filteredExpenses;
}


// ======================================
// DAY 26: EXPENSE SUMMARY CARDS
// ======================================

function showExpenseSummary() {

    let highestExpense = document.getElementById("highestExpense");
    let highestExpenseName = document.getElementById("highestExpenseName");

    let lowestExpense = document.getElementById("lowestExpense");
    let lowestExpenseName = document.getElementById("lowestExpenseName");

    let averageExpense = document.getElementById("averageExpense");
    let totalTransactions = document.getElementById("totalTransactions");


    if (expenseList.length === 0) {

        highestExpense.innerText = "₹0";
        highestExpenseName.innerText = "No expenses yet";

        lowestExpense.innerText = "₹0";
        lowestExpenseName.innerText = "No expenses yet";

        averageExpense.innerText = "₹0";
        totalTransactions.innerText = "0";

        return;
    }


    let amounts = expenseList.map(function(expense) {
        return Number(expense.amount);
    });

    let highest = Math.max(...amounts);
    let lowest = Math.min(...amounts);

    let total = amounts.reduce(function(sum, amount) {
        return sum + amount;
    }, 0);

    let average = total / expenseList.length;


    let highestItem = expenseList.find(function(expense) {
        return Number(expense.amount) === highest;
    });

    let lowestItem = expenseList.find(function(expense) {
        return Number(expense.amount) === lowest;
    });


    highestExpense.innerText =
        "₹" + highest.toLocaleString("en-IN", { maximumFractionDigits: 2 });

    highestExpenseName.innerText = highestItem.name;

    lowestExpense.innerText =
        "₹" + lowest.toLocaleString("en-IN", { maximumFractionDigits: 2 });

    lowestExpenseName.innerText = lowestItem.name;

    averageExpense.innerText =
        "₹" + average.toLocaleString("en-IN", { maximumFractionDigits: 2 });

    totalTransactions.innerText = String(expenseList.length);
}


// ======================================
// DAY 27: EXPENSE INSIGHTS
// ======================================

function showExpenseInsights() {

    let biggestCategory = document.getElementById("biggestCategory");
    let biggestCategoryAmount = document.getElementById("biggestCategoryAmount");

    let smallestCategory = document.getElementById("smallestCategory");
    let smallestCategoryAmount = document.getElementById("smallestCategoryAmount");

    let spendingAlert = document.getElementById("spendingAlert");
    let savingsTip = document.getElementById("savingsTip");


    let categoryTotals = getCategoryTotals();

    let categories = Object.entries(categoryTotals);


    if (categories.length === 0) {

        biggestCategory.innerText = "-";
        biggestCategoryAmount.innerText = "₹0";

        smallestCategory.innerText = "-";
        smallestCategoryAmount.innerText = "₹0";

        spendingAlert.innerText =
            "Add expenses to receive spending alerts.";

        savingsTip.innerText =
            "Start tracking your expenses to receive savings tips.";

        return;
    }


    categories.sort(function(a, b) {
        return b[1] - a[1];
    });


    let biggest = categories[0];
    let smallest = categories[categories.length - 1];


    biggestCategory.innerText = biggest[0];

    biggestCategoryAmount.innerText =
        "₹" + biggest[1].toLocaleString("en-IN");


    smallestCategory.innerText = smallest[0];

    smallestCategoryAmount.innerText =
        "₹" + smallest[1].toLocaleString("en-IN");


    let totalExpenses = expenseList.reduce(function(total, expense) {
        return total + Number(expense.amount);
    }, 0);

    let balance = income - startingExpenses - totalExpenses;


    if (balance < 5000) {

        spendingAlert.innerText =
            "⚠️ Your remaining balance is low. Try reducing unnecessary expenses.";

    } else {

        spendingAlert.innerText =
            "✅ Your spending is under control. Keep managing your money wisely!";

    }


    let savingAmount = biggest[1] * 0.10;

    savingsTip.innerText =
        "💚 Your highest spending is on " + biggest[0] +
        ". Try reducing this category's expenses by 10% to save ₹" +
        savingAmount.toLocaleString("en-IN") + ".";

}


// ======================================
// DAY 30: MONTH-WISE BUDGET STORAGE
// ======================================

let monthlyBudgets =
    JSON.parse(localStorage.getItem("monthlyBudgets")) || {};


function getCurrentMonthKey() {

    let today = new Date();

    let year = today.getFullYear();

    let month = String(today.getMonth() + 1).padStart(2, "0");

    return `${year}-${month}`;

}


function getCurrentMonthlyBudget() {

    let monthKey = getCurrentMonthKey();

    return Number(monthlyBudgets[monthKey]) || 0;

}


function getCurrentMonthExpenses() {

    return getMonthExpenses(getCurrentMonthKey());

}


// ======================================
// DAY 31: MONTHLY BUDGET HISTORY
// ======================================

function getMonthExpenses(monthKey) {

    let total = 0;

    expenseList.forEach(function(expense) {

        let dateString = normalizeExpenseDate(expense.date);

        if (!dateString) return;

        let expenseMonth = dateString.substring(0, 7);

        if (expenseMonth === monthKey) {

            total += Number(expense.amount) || 0;

        }

    });

    return total;

}


function showBudgetHistory() {

    let historyContainer =
        document.getElementById("budgetHistory");

    let savedMonths = Object.keys(monthlyBudgets).sort().reverse();

    if (savedMonths.length === 0) {

        historyContainer.innerHTML =
            "<p>No monthly budget history available yet. Save a monthly budget to get started.</p>";

        return;

    }


    let output = `

        <table class="budget-history-table">

            <thead>

                <tr>
                    <th>Month</th>
                    <th>Budget</th>
                    <th>Spent</th>
                    <th>Remaining</th>
                    <th>Status</th>
                </tr>

            </thead>

            <tbody>

    `;


    savedMonths.forEach(function(monthKey) {

        let budget = Number(monthlyBudgets[monthKey]) || 0;

        let spent = getMonthExpenses(monthKey);

        let remaining = budget - spent;

        let date = new Date(monthKey + "-01T00:00:00");

        let monthLabel = date.toLocaleString("en-IN", {
            month: "long",
            year: "numeric"
        });

        let status = remaining >= 0
            ? "Within Budget"
            : "Budget Exceeded";

        let statusClass = remaining >= 0
            ? "budget-safe"
            : "budget-exceeded";


        output += `

            <tr>

                <td>${monthLabel}</td>

                <td>₹${budget.toLocaleString("en-IN")}</td>

                <td>₹${spent.toLocaleString("en-IN")}</td>

                <td>
                    ${remaining < 0 ? "-₹" : "₹"}
                    ${Math.abs(remaining).toLocaleString("en-IN")}
                </td>

                <td>
                    <span class="${statusClass}">
                        ${status}
                    </span>
                </td>

            </tr>

        `;

    });


    output += `

            </tbody>

        </table>

    `;


    historyContainer.innerHTML = output;

}


// ======================================
// DAY 29 AND 30: BUDGET PROGRESS BAR
// ======================================

function updateBudget() {

    let monthlyBudget = getCurrentMonthlyBudget();

    let budgetAmount = document.getElementById("budgetAmount");
    let budgetUsed = document.getElementById("budgetUsed");
    let remainingBudget = document.getElementById("remainingBudget");
    let budgetWarning = document.getElementById("budgetWarning");

    let budgetPercentage = document.getElementById("budgetPercentage");
    let budgetProgressFill = document.getElementById("budgetProgressFill");

    let currentExpenses = getCurrentMonthExpenses();

    let remaining = monthlyBudget - currentExpenses;


    budgetAmount.innerText =
        "₹" + monthlyBudget.toLocaleString("en-IN");

    budgetUsed.innerText =
        "₹" + currentExpenses.toLocaleString("en-IN");

    remainingBudget.innerText =
        (remaining < 0 ? "-₹" : "₹") +
        Math.abs(remaining).toLocaleString("en-IN");


    let percentage = monthlyBudget > 0
        ? (currentExpenses / monthlyBudget) * 100
        : 0;


    budgetPercentage.innerText =
        percentage.toFixed(1) + "% Used";


    let progressWidth = Math.min(percentage, 100);

    budgetProgressFill.style.width = progressWidth + "%";


    if (monthlyBudget <= 0) {

        budgetWarning.innerText =
            "Set your monthly budget to begin.";

        budgetProgressFill.style.background = "#9ca3af";

        budgetPercentage.innerText = "0% Used";

    }

    else if (percentage >= 100) {

        budgetWarning.innerText =
            "🚨 Budget exceeded! You have spent more than your monthly budget.";

        budgetProgressFill.style.background = "#dc2626";

    }

    else if (percentage >= 80) {

        budgetWarning.innerText =
            "⚠️ Warning! You have used 80% or more of your monthly budget. Spend carefully.";

        budgetProgressFill.style.background = "#f59e0b";

    }

    else {

        budgetWarning.innerText =
            "✅ Great! Your spending is within your monthly budget. Keep saving!";

        budgetProgressFill.style.background = "#16a34a";

    }

}


// ======================================
// DAY 32: MONTHLY BUDGET COMPARISON
// ======================================

function getPreviousMonthKey() {

    let today = new Date();

    let previousMonthDate = new Date(
        today.getFullYear(),
        today.getMonth() - 1,
        1
    );

    let year = previousMonthDate.getFullYear();

    let month = String(
        previousMonthDate.getMonth() + 1
    ).padStart(2, "0");

    return `${year}-${month}`;

}


function formatCurrency(amount) {

    return "₹" + Number(amount).toLocaleString("en-IN", {
        maximumFractionDigits: 2
    });

}


function getMonthLabel(monthKey) {

    let date = new Date(monthKey + "-01T00:00:00");

    return date.toLocaleString("en-IN", {
        month: "long",
        year: "numeric"
    });

}


function showBudgetComparison() {

    let previousMonthKey = getPreviousMonthKey();

    let currentMonthKey = getCurrentMonthKey();


    let previousBudget =
        Number(monthlyBudgets[previousMonthKey]) || 0;

    let currentBudget =
        Number(monthlyBudgets[currentMonthKey]) || 0;


    let previousSpending =
        getMonthExpenses(previousMonthKey);

    let currentSpending =
        getMonthExpenses(currentMonthKey);


    let previousSavings =
        previousBudget - previousSpending;

    let currentSavings =
        currentBudget - currentSpending;


    document.getElementById("previousMonthBudget").innerText =
        formatCurrency(previousBudget);

    document.getElementById("currentMonthBudget").innerText =
        formatCurrency(currentBudget);


    document.getElementById("previousMonthLabel").innerText =
        getMonthLabel(previousMonthKey);

    document.getElementById("currentMonthLabel").innerText =
        getMonthLabel(currentMonthKey);


    document.getElementById("previousMonthSpending").innerText =
        formatCurrency(previousSpending);

    document.getElementById("currentMonthSpending").innerText =
        formatCurrency(currentSpending);


    let spendingComparison =
        document.getElementById("spendingComparison");


    let spendingDifference =
        currentSpending - previousSpending;


    if (spendingDifference > 0) {

        spendingComparison.innerText =
            "⚠️ Your spending increased by " +
            formatCurrency(spendingDifference) +
            " compared with " + getMonthLabel(previousMonthKey) + ".";

    }

    else if (spendingDifference < 0) {

        spendingComparison.innerText =
            "✅ Your spending decreased by " +
            formatCurrency(Math.abs(spendingDifference)) +
            " compared with " + getMonthLabel(previousMonthKey) + ".";

    }

    else {

        spendingComparison.innerText =
            "Your spending remained the same compared with last month.";

    }


    let savingsComparison =
        document.getElementById("savingsComparison");


    if (previousBudget <= 0 || currentBudget <= 0) {

        savingsComparison.innerText =
            "Save budgets for both months to compare your savings.";

    }

    else {

        let savingsDifference =
            currentSavings - previousSavings;


        if (savingsDifference > 0) {

            savingsComparison.innerText =
                "💚 Your remaining budget increased by " +
                formatCurrency(savingsDifference) +
                " compared with last month.";

        }

        else if (savingsDifference < 0) {

            savingsComparison.innerText =
                "⚠️ Your remaining budget decreased by " +
                formatCurrency(Math.abs(savingsDifference)) +
                " compared with last month.";

        }

        else {

            savingsComparison.innerText =
                "Your remaining budget is the same as last month.";

        }

    }

}


// ======================================
// DAY 33: MONTHLY BUDGET COMPARISON CHART
// ======================================

function showBudgetComparisonChart() {

    let previousMonthKey = getPreviousMonthKey();

    let currentMonthKey = getCurrentMonthKey();

    let previousMonthLabel = getMonthLabel(previousMonthKey);

    let currentMonthLabel = getMonthLabel(currentMonthKey);

    let previousBudget =
        Number(monthlyBudgets[previousMonthKey]) || 0;

    let currentBudget =
        Number(monthlyBudgets[currentMonthKey]) || 0;

    let previousSpending =
        getMonthExpenses(previousMonthKey);

    let currentSpending =
        getMonthExpenses(currentMonthKey);

    let chartCanvas =
        document.getElementById("budgetComparisonChart");


    if (budgetComparisonChart) {

        budgetComparisonChart.destroy();

        budgetComparisonChart = null;

    }


    budgetComparisonChart = new Chart(chartCanvas, {

        type: "bar",

        data: {

            labels: [
                previousMonthLabel,
                currentMonthLabel
            ],

            datasets: [

                {

                    label: "Monthly Budget (₹)",

                    data: [
                        previousBudget,
                        currentBudget
                    ],

                    backgroundColor: "#5B8FF9",

                    borderRadius: 6

                },

                {

                    label: "Actual Spending (₹)",

                    data: [
                        previousSpending,
                        currentSpending
                    ],

                    backgroundColor: "#F6BD16",

                    borderRadius: 6

                }

            ]

        },

        options: {

            responsive: true,

            maintainAspectRatio: false,

            scales: {

                y: {

                    beginAtZero: true,

                    title: {

                        display: true,

                        text: "Amount (₹)"

                    }

                },

                x: {

                    title: {

                        display: true,

                        text: "Month"

                    }

                }

            },

            plugins: {

                legend: {

                    display: true,

                    position: "top"

                },

                tooltip: {

                    callbacks: {

                        label: function(context) {

                            return context.dataset.label + ": " +
                                formatCurrency(context.raw);

                        }

                    }

                }

            }

        }

    });

}


// ======================================
// DAY 34: MONTHLY FINANCIAL PERFORMANCE
// ======================================

function showFinancialPerformance() {

    let budget = getCurrentMonthlyBudget();

    let spending = getCurrentMonthExpenses();

    let savings = budget - spending;

    let savingsPercentage = budget > 0
        ? (savings / budget) * 100
        : 0;


    document.getElementById("monthlySavings").innerText =
        formatCurrency(savings);

    document.getElementById("savingsPercentage").innerText =
        savingsPercentage.toFixed(1) + "%";


    let performance =
        document.getElementById("financialPerformance");

    let message =
        document.getElementById("performanceMessage");


    if (budget <= 0) {

        performance.innerText = "Not Available";

        message.innerText =
            "Please set your monthly budget to analyze your financial performance.";

    }

    else if (savings < 0) {

        performance.innerText = "Over Budget";

        message.innerText =
            "🚨 You exceeded your monthly budget by " +
            formatCurrency(Math.abs(savings)) +
            ". Try reducing unnecessary expenses.";

    }

    else if (savingsPercentage >= 20) {

        performance.innerText = "Excellent";

        message.innerText =
            "🎉 Excellent! You have saved " +
            savingsPercentage.toFixed(1) +
            "% of your monthly budget. Keep it up!";

    }

    else if (savingsPercentage >= 10) {

        performance.innerText = "Good";

        message.innerText =
            "💚 Good performance! You have saved " +
            savingsPercentage.toFixed(1) +
            "% of your monthly budget. Try saving a little more.";

    }

    else if (savings > 0) {

        performance.innerText = "Needs Improvement";

        message.innerText =
            "⚠️ Your remaining budget is low. Try controlling your expenses.";

    }

    else {

        performance.innerText = "No Savings";

        message.innerText =
            "You have used your entire monthly budget. Try reducing your spending.";

    }

}


// ======================================
// DAY 35: FINANCIAL HEALTH SCORE
// ======================================

function showFinancialHealthScore() {

    let budget = getCurrentMonthlyBudget();
    let spent = getCurrentMonthExpenses();

    let score = 0;
    let level = "";
    let message = "";
    let color = "";

    if (budget <= 0) {

        level = "Not Available";

        message =
            "Please set your monthly budget to calculate your score.";

        color = "#9ca3af";

    }

    else {

        let percentage = (spent / budget) * 100;

        if (percentage <= 50) {

            score = 100;
            level = "Excellent";

            message =
                "Amazing! You are managing your expenses very well.";

            color = "#16a34a";

        }

        else if (percentage <= 70) {

            score = 85;
            level = "Very Good";

            message =
                "Great job! You are maintaining good spending habits.";

            color = "#22c55e";

        }

        else if (percentage <= 80) {

            score = 70;
            level = "Good";

            message =
                "Good work! Keep monitoring your expenses.";

            color = "#eab308";

        }

        else if (percentage <= 100) {

            score = 50;
            level = "Needs Improvement";

            message =
                "You are close to your budget limit. Try reducing expenses.";

            color = "#f97316";

        }

        else {

            score = 0;
            level = "Poor";

            message =
                "You have exceeded your monthly budget. Reduce unnecessary spending.";

            color = "#dc2626";

        }

    }


    document.getElementById("healthScore").innerText =
        score + "/100";

    document.getElementById("healthLevel").innerText =
        level;

    document.getElementById("healthMessage").innerText =
        message;

    let progress =
        document.getElementById("healthProgressFill");

    progress.style.width = score + "%";

    progress.style.background = color;

}

// ======================================
// SAVE MONTHLY BUDGET
// ======================================

document.getElementById("saveBudget").addEventListener("click", function() {

    let budgetInput = document.getElementById("monthlyBudget");

    let enteredBudget = Number(budgetInput.value);

    if (!Number.isFinite(enteredBudget) || enteredBudget <= 0) {

        alert("Please enter a valid monthly budget.");

        return;

    }

    let monthKey = getCurrentMonthKey();

    monthlyBudgets[monthKey] = enteredBudget;

    localStorage.setItem(
        "monthlyBudgets",
        JSON.stringify(monthlyBudgets)
    );

    updateBudget();

    showBudgetHistory();

    showBudgetComparison();

    showBudgetComparisonChart();

    showFinancialPerformance();

    showFinancialHealthScore();

    budgetInput.value = "";

    alert("Monthly budget saved successfully!");

});


document.getElementById("monthlyBudget").value =
    getCurrentMonthlyBudget() || "";


// ======================================
// 8. DISPLAY EXPENSES
// ======================================

function displayExpenses() {

    let list = document.getElementById("expenseList");

    list.innerHTML = "";

    let filteredExpenses = getFilteredExpenses();

    let filterResult = document.getElementById("filterResult");

    filterResult.innerText =
        `Showing ${filteredExpenses.length} of ${expenseList.length} expenses.`;


    if (filteredExpenses.length === 0) {

        let li = document.createElement("li");

        li.textContent = expenseList.length === 0
            ? "No expenses available yet."
            : "No matching expenses found.";

        list.appendChild(li);

    }


    filteredExpenses.forEach(function(expense) {

        let li = document.createElement("li");

        li.className = "expense-item";

        let details = document.createElement("span");

        details.textContent =
            expense.name + " - ₹" +
            Number(expense.amount).toLocaleString("en-IN") +
            " | " + expense.category +
            " | " + normalizeExpenseDate(expense.date) +
            " | " + (expense.description || "");


        let editButton = document.createElement("button");

        editButton.textContent = "Edit";
        editButton.className = "edit-btn";

        editButton.addEventListener("click", function() {

            if (!expense.id) {
                alert("This expense has no database ID. Please refresh the page.");
                return;
            }

            editingExpenseId = expense.id;

            document.getElementById("expenseName").value =
                expense.name;

            document.getElementById("expenseAmount").value =
                expense.amount;

            document.getElementById("expenseCategory").value =
                expense.category;

            document.getElementById("expenseDate").value =
                normalizeExpenseDate(expense.date);

            document.getElementById("expenseDescription").value =
                expense.description || "";

            document.getElementById("submitButton").textContent =
                "Update Expense";

            document.getElementById("expenseForm").scrollIntoView({
                behavior: "smooth"
            });

        });


        let deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";

        deleteButton.addEventListener("click", async function() {

            if (!expense.id) {
                alert("This expense has no database ID. Please refresh the page.");
                return;
            }

            const confirmDelete = confirm(
                "Are you sure you want to delete this expense?"
            );

            if (!confirmDelete) return;

            try {

                const response = await fetch(
                    `http://127.0.0.1:5000/api/expenses/${expense.id}`,
                    {
                        method: "DELETE"
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || "Failed to delete expense");
                }

                expenseList = expenseList.filter(function(item) {
                    return Number(item.id) !== Number(expense.id);
                });

                saveExpenses();

                displayExpenses();

                alert("Expense deleted successfully from MySQL!");

            } catch (error) {

                console.error("Error deleting expense:", error);

                alert("Could not delete the expense. Please check the backend.");

            }

        });


        li.appendChild(details);
        li.appendChild(editButton);
        li.appendChild(deleteButton);

        list.appendChild(li);

    });


    updateDashboard();

    showExpenseSummary();

    showCategoryAnalysis();

    showExpenseChart();

    showMonthlyReport();

    showMonthlyComparison();

    showMonthlyChart();

    showSuggestions();

    showExpenseInsights();

    updateBudget();

    showBudgetHistory();

    showBudgetComparison();

    showBudgetComparisonChart();

    showFinancialPerformance();

    // DAY 35
    showFinancialHealthScore();

}


// ======================================
// 9. SEARCH AND FILTER LISTENERS
// ======================================

document.getElementById("searchExpense").addEventListener("input", function() {
    displayExpenses();
});

document.getElementById("filterCategory").addEventListener("change", function() {
    displayExpenses();
});

document.getElementById("filterDate").addEventListener("change", function() {
    displayExpenses();
});


// ======================================
// 10. SORTING LISTENER
// ======================================

document.getElementById("sortExpenses").addEventListener("change", function() {
    displayExpenses();
});


// ======================================
// 11. CLEAR FILTERS
// ======================================

document.getElementById("clearFilters").addEventListener("click", function() {

    document.getElementById("searchExpense").value = "";
    document.getElementById("filterCategory").value = "";
    document.getElementById("filterDate").value = "";
    document.getElementById("sortExpenses").value = "";

    displayExpenses();

});


// ======================================
// 12. ADD AND UPDATE EXPENSES
// ======================================

document.getElementById("expenseForm").addEventListener("submit", async function(event) {

    event.preventDefault();

    let name = document.getElementById("expenseName").value.trim();

    let amount = Number(document.getElementById("expenseAmount").value);

    let category = document.getElementById("expenseCategory").value;

    let date = document.getElementById("expenseDate").value;

    let description =
        document.getElementById("expenseDescription").value.trim();


    if (!name || !category || !date || !Number.isFinite(amount) || amount <= 0) {

        alert("Please enter valid expense details.");

        return;
    }


    let expense = {
        name: name,
        amount: amount,
        category: category,
        date: date,
        description: description
    };


    if (editingExpenseId !== null) {

        try {

            const response = await fetch(
                `http://127.0.0.1:5000/api/expenses/${editingExpenseId}`,
                {
                    method: "PUT",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify(expense)
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to update expense");
            }

            expenseList = expenseList.map(function(item) {

                if (Number(item.id) === Number(editingExpenseId)) {

                    return {
                        ...expense,
                        id: item.id
                    };

                }

                return item;

            });

            saveExpenses();

            editingExpenseId = null;

            document.getElementById("expenseForm").reset();

            document.getElementById("submitButton").textContent =
                "Add Expense";

            displayExpenses();

            alert("Expense updated successfully in MySQL!");

        } catch (error) {

            console.error("Error updating expense:", error);

            alert("Could not update expense. Please check the backend.");

        }

    } else {

        try {

            const response = await fetch(
                "http://127.0.0.1:5000/api/expenses",
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify(expense)
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to add expense");
            }

            expense.id = data.expense_id;

            expenseList.push(expense);

            saveExpenses();

            displayExpenses();

            document.getElementById("expenseForm").reset();

            alert("Expense saved in MySQL successfully!");

        } catch (error) {

            console.error("Error adding expense:", error);

            alert("Could not save expense to MySQL. Please check the backend.");

        }

    }

});


// ======================================
// 13. MONTHLY EXPENSE REPORT
// ======================================

function showMonthlyReport() {

    let report = document.getElementById("monthlyReport");

    let today = new Date();

    let currentMonth = today.getMonth();
    let currentYear = today.getFullYear();


    let monthlyExpenses = expenseList.filter(function(expense) {

        let dateString = normalizeExpenseDate(expense.date);

        if (!dateString) return false;

        let date = new Date(dateString + "T00:00:00");

        return date.getMonth() === currentMonth &&
            date.getFullYear() === currentYear;

    });


    let total = 0;
    let categoryTotals = {};


    monthlyExpenses.forEach(function(expense) {

        total += Number(expense.amount);

        let category = expense.category || "Other";

        categoryTotals[category] =
            (categoryTotals[category] || 0) + Number(expense.amount);

    });


    let highestCategory = "None";
    let highestAmount = 0;


    for (let category in categoryTotals) {

        if (categoryTotals[category] > highestAmount) {

            highestAmount = categoryTotals[category];
            highestCategory = category;

        }

    }


    report.innerHTML = `

        <p><strong>Month:</strong> ${today.toLocaleString("en-IN", {
            month: "long",
            year: "numeric"
        })}</p>

        <p><strong>Total Expenses:</strong> ₹${total.toLocaleString("en-IN")}</p>

        <p><strong>Number of Transactions:</strong> ${monthlyExpenses.length}</p>

        <p><strong>Highest Spending Category:</strong> ${highestCategory}</p>

    `;

}


// ======================================
// 14. MONTHLY SPENDING COMPARISON
// ======================================

function showMonthlyComparison() {

    let comparison = document.getElementById("monthlyComparison");

    let monthlyTotals = {};


    expenseList.forEach(function(expense) {

        let dateString = normalizeExpenseDate(expense.date);

        if (!dateString) return;

        let date = new Date(dateString + "T00:00:00");

        let monthKey = date.getFullYear() + "-" +
            String(date.getMonth() + 1).padStart(2, "0");


        monthlyTotals[monthKey] =
            (monthlyTotals[monthKey] || 0) + Number(expense.amount);

    });


    let months = Object.keys(monthlyTotals).sort();


    if (months.length === 0) {

        comparison.innerText =
            "Add expenses to see monthly comparison.";

        return;
    }


    let output = "";


    months.forEach(function(month) {

        let date = new Date(month + "-01T00:00:00");

        let label = date.toLocaleString("en-IN", {
            month: "long",
            year: "numeric"
        });


        output += `

            <div class="category-item">

                <span>${label}</span>

                <strong>₹${monthlyTotals[month].toLocaleString("en-IN")}</strong>

            </div>

        `;

    });


    if (months.length >= 2) {

        let previousMonth = months[months.length - 2];

        let currentMonth = months[months.length - 1];

        let difference =
            monthlyTotals[currentMonth] - monthlyTotals[previousMonth];

        let percentage = monthlyTotals[previousMonth] === 0
            ? 0
            : (difference / monthlyTotals[previousMonth]) * 100;

        let message;


        if (difference > 0) {

            message =
                `Spending increased by ₹${difference.toLocaleString("en-IN")} (${percentage.toFixed(1)}%).`;

        } else if (difference < 0) {

            message =
                `Spending decreased by ₹${Math.abs(difference).toLocaleString("en-IN")} (${Math.abs(percentage).toFixed(1)}%).`;

        } else {

            message = "Spending remained the same.";

        }


        output += `<p><strong>Comparison:</strong> ${message}</p>`;

    }


    comparison.innerHTML = output;

}


// ======================================
// 15. MONTHLY SPENDING BAR CHART
// ======================================

function showMonthlyChart() {

    let monthlyTotals = {};


    expenseList.forEach(function(expense) {

        let dateString = normalizeExpenseDate(expense.date);

        if (!dateString) return;

        let date = new Date(dateString + "T00:00:00");

        let monthKey = date.getFullYear() + "-" +
            String(date.getMonth() + 1).padStart(2, "0");


        if (!monthlyTotals[monthKey]) {

            monthlyTotals[monthKey] = {
                total: 0,

                label: date.toLocaleString("en-IN", {
                    month: "short",
                    year: "numeric"
                })
            };

        }

        monthlyTotals[monthKey].total += Number(expense.amount);

    });


    let months = Object.keys(monthlyTotals).sort();

    let labels = months.map(function(month) {
        return monthlyTotals[month].label;
    });

    let amounts = months.map(function(month) {
        return monthlyTotals[month].total;
    });


    let chartCanvas = document.getElementById("monthlyChart");


    if (monthlyChart) {
        monthlyChart.destroy();
        monthlyChart = null;
    }

    if (months.length === 0) return;


    monthlyChart = new Chart(chartCanvas, {

        type: "bar",

        data: {

            labels: labels,

            datasets: [{

                label: "Monthly Expenses (₹)",

                data: amounts,

                backgroundColor: "#5B8FF9",

                borderRadius: 6

            }]

        },


        options: {

            responsive: true,

            maintainAspectRatio: false,

            scales: {

                y: {
                    beginAtZero: true,

                    title: {
                        display: true,
                        text: "Amount (₹)"
                    }
                },

                x: {
                    title: {
                        display: true,
                        text: "Month"
                    }
                }

            },

            plugins: {
                legend: {
                    display: true
                }
            }

        }

    });

}


// ======================================
// 16. SMART FINANCIAL SUGGESTIONS
// ======================================

function showSuggestions() {

    let suggestions = document.getElementById("suggestions");

    let categoryTotals = getCategoryTotals();

    let totalExpenses = expenseList.reduce(function(total, expense) {
        return total + Number(expense.amount);
    }, 0);


    let highestCategory = "None";
    let highestAmount = 0;


    for (let category in categoryTotals) {

        if (categoryTotals[category] > highestAmount) {

            highestAmount = categoryTotals[category];
            highestCategory = category;

        }

    }


    let balance = income - startingExpenses - totalExpenses;

    let output = "";


    if (highestCategory !== "None") {

        output += `

            <div class="suggestion-item">

                Your highest spending category is ${highestCategory}.

                Consider reducing expenses in this category.

            </div>

        `;

    }


    if (balance < 5000) {

        output += `

            <div class="suggestion-item">

                Your remaining balance is getting low.

                Try to control unnecessary spending.

            </div>

        `;

    } else {

        output += `

            <div class="suggestion-item">

                Good job! You are maintaining a healthy balance.

                Continue saving money.

            </div>

        `;

    }


    if ((categoryTotals["Shopping"] || 0) > 1000) {

        output += `

            <div class="suggestion-item">

                Your shopping expenses are high.

                Try to reduce unnecessary shopping.

            </div>

        `;

    }


    if ((categoryTotals["Food"] || 0) > 2000) {

        output += `

            <div class="suggestion-item">

                Your food expenses are high.

                Consider planning your food budget.

            </div>

        `;

    }


    if (expenseList.length === 0) {

        output = "Add expenses to receive financial suggestions.";

    }


    suggestions.innerHTML = output;

}


// ======================================
// 17. CONNECT JAVASCRIPT WITH PYTHON
// ======================================

async function connectToBackend() {

    try {

        const response = await fetch(
            "http://127.0.0.1:5000/api/finance"
        );

        if (!response.ok) {
            throw new Error("Backend connection failed");
        }

        const data = await response.json();

        income = Number(data.monthly_income);

        startingExpenses = Number(data.total_expenses);

        updateDashboard();

        showSuggestions();

        showExpenseInsights();

        console.log("Data received from Python:", data);

        console.log("Dashboard updated using Python data!");


    } catch (error) {

        console.error("Backend connection error:", error);

    }

}


// ======================================
// 18. LOAD EXPENSES FROM MYSQL
// ======================================

async function loadExpensesFromDatabase() {

    try {

        const response = await fetch(
            "http://127.0.0.1:5000/api/expenses"
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error("Unable to load expenses");
        }


        expenseList = data.expenses.map(function(expense) {

            return {

                id: expense.id,

                name: expense.name,

                amount: Number(expense.amount),

                category: expense.category,

                date: normalizeExpenseDate(expense.date),

                description: expense.description

            };

        });


        saveExpenses();

        displayExpenses();

        console.log("Expenses loaded from MySQL successfully!");


    } catch (error) {

        console.error("Error loading expenses:", error);

    }

}


// ======================================
// 19. INITIALIZE PROJECT
// ======================================

displayExpenses();

connectToBackend();

loadExpensesFromDatabase();




// ======================================
// DAY 41: ADVANCED PERSONALIZED FINANCIAL ADVISOR
// ======================================

document.getElementById("generateAIAdvice").addEventListener("click", async function() {

    const button = document.getElementById("generateAIAdvice");
    const result = document.getElementById("aiAdviceResult");

    button.disabled = true;
    button.textContent = "Analyzing Your Finances...";

    result.innerHTML = "<p>Analyzing your monthly spending patterns...</p>";

    try {

        // 1. Calculate monthly expenses

        let recordedMonthlyExpenses = getCurrentMonthExpenses();

        let monthlyExpenses = startingExpenses + recordedMonthlyExpenses;


        // 2. Send financial information to Flask

        const response = await fetch(
            "http://127.0.0.1:5000/api/ai-demo",
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    income: income,
                    expenses: monthlyExpenses
                })
            }
        );

        const data = await response.json();

if (!response.ok) {
    throw new Error("Unable to load expenses");
}

if (!data || !Array.isArray(data.expenses)) {
    throw new Error("Invalid expense data received from server");
}


        // 3. Calculate category-wise expenses

        let categoryTotals = {};

        expenseList.forEach(function(expense) {

            let expenseDate = normalizeExpenseDate(expense.date);

            if (!expenseDate.startsWith(getCurrentMonthKey())) {
                return;
            }

            let category = expense.category || "Other";

            let amount = Number(expense.amount) || 0;

            categoryTotals[category] =
                (categoryTotals[category] || 0) + amount;

        });


        // 4. Sort categories from highest to lowest

        let categories = Object.entries(categoryTotals);

        categories.sort(function(a, b) {
            return b[1] - a[1];
        });


        let categoryExpenseTotal = categories.reduce(function(total, item) {
            return total + item[1];
        }, 0);


        // 5. Identify highest-spending category

        let highestCategory = "None";
        let highestAmount = 0;

        if (categories.length > 0) {

            highestCategory = categories[0][0];
            highestAmount = categories[0][1];

        }


        // 6. Calculate category percentages

        let highestPercentage = categoryExpenseTotal > 0
            ? (highestAmount / categoryExpenseTotal) * 100
            : 0;


        // 7. Calculate potential savings

        let potentialSavings = highestAmount * 0.10;

        let monthlyBalance = Number(data.remaining_balance);


        // 8. Generate personalized recommendation

        let recommendation = "";

        if (highestCategory === "None") {

            recommendation =
                "No expenses are recorded for this month. Start tracking your expenses to receive personalized recommendations.";

        }

        else {

            let categoryName = highestCategory.toLowerCase();

            if (categoryName.includes("food")) {

                recommendation =
                    "Food is your highest-spending category. Plan your meals, cook at home and reduce unnecessary food orders.";

            }

            else if (categoryName.includes("shopping")) {

                recommendation =
                    "Shopping is your highest-spending category. Avoid impulse purchases and compare prices before buying.";

            }

            else if (categoryName.includes("travel")) {

                recommendation =
                    "Travel is your highest-spending category. Plan journeys in advance and consider public transport where practical.";

            }

            else if (categoryName.includes("entertainment")) {

                recommendation =
                    "Entertainment is your highest-spending category. Review subscriptions and set a monthly entertainment limit.";

            }

            else if (categoryName.includes("education")) {

                recommendation =
                    "Education is your highest-spending category. Plan educational purchases and compare affordable learning resources.";

            }

            else if (categoryName.includes("health")) {

                recommendation =
                    "Health is your highest-spending category. Plan routine healthcare expenses carefully without delaying necessary care.";

            }

            else {

                recommendation =
                    highestCategory + " is your highest-spending category. Review these expenses and identify unnecessary spending.";

            }

        }


        // 9. Generate action plan

        let actionPlan = [];

        if (highestCategory !== "None") {

            actionPlan.push(
                "Review your " + highestCategory + " expenses."
            );

            actionPlan.push(
                "Try reducing this category's spending by 10%."
            );

            actionPlan.push(
                "Aim to save an additional " + formatCurrency(potentialSavings) + " this month."
            );

        }

        if (monthlyBalance < 0) {

            actionPlan.push(
                "Your expenses exceed your income. Review non-essential spending."
            );

        }

        else if (monthlyBalance < income * 0.20) {

            actionPlan.push(
                "Your remaining balance is relatively low. Try building a larger savings buffer."
            );

        }

        else {

            actionPlan.push(
                "Continue monitoring your expenses and saving regularly."
            );

        }


        // 10. Display financial analysis

        result.innerHTML = "";

        function addSectionHeading(text) {

            const heading = document.createElement("h3");

            heading.textContent = text;

            result.appendChild(heading);

        }


        function addParagraph(text) {

            const paragraph = document.createElement("p");

            paragraph.textContent = text;

            result.appendChild(paragraph);

        }


        // Financial overview

        addSectionHeading("Your Financial Overview");

        addParagraph(
            "Monthly Income: " + formatCurrency(data.income)
        );

        addParagraph(
            "Monthly Expenses: " + formatCurrency(data.expenses)
        );

        addParagraph(
            "Remaining Balance: " + formatCurrency(data.remaining_balance)
        );


        // Category-wise analysis

        addSectionHeading("Category-wise Spending Analysis");

        if (categories.length > 0) {

            categories.forEach(function(item) {

                let percentage = categoryExpenseTotal > 0
                    ? (item[1] / categoryExpenseTotal) * 100
                    : 0;

                addParagraph(
                    item[0] + ": " +
                    formatCurrency(item[1]) +
                    " (" + percentage.toFixed(1) + "%)"
                );

            });

        }

        else {

            addParagraph("No expenses recorded for this month.");

        }


        // Highest category

        addSectionHeading("Highest-Spending Category");

        if (highestCategory !== "None") {

            addParagraph(
                highestCategory + ": " +
                formatCurrency(highestAmount)
            );

            addParagraph(
                "This category represents " +
                highestPercentage.toFixed(1) +
                "% of your recorded monthly expenses."
            );

        }

        else {

            addParagraph("No highest-spending category available.");

        }


        // Potential savings

        addSectionHeading("Potential Savings Opportunity");

        if (highestCategory !== "None") {

            addParagraph(
                "Reducing " + highestCategory +
                " expenses by 10% could save approximately " +
                formatCurrency(potentialSavings) +
                " this month."
            );

        }

        else {

            addParagraph(
                "Add expenses to calculate your potential savings."
            );

        }


        // Personalized recommendation

        addSectionHeading("Personalized Recommendation");

        addParagraph(recommendation);


        // Action plan

        addSectionHeading("Your Monthly Action Plan");

        actionPlan.forEach(function(action, index) {

            addParagraph((index + 1) + ". " + action);

        });


        // Display mode

        addParagraph(
            "Analysis mode: Rule-based financial advisor (demo)."
        );

    }

    catch (error) {

        console.error("Financial Analysis Error:", error);

        result.textContent =
            "Unable to generate financial analysis. Please check your Flask server.";

    }

    finally {

        button.disabled = false;

        button.textContent = "Generate Financial Advice";

    }

});

// ======================================
// DAY 42: FINANCIAL GOAL PLANNER
// ======================================


// 1. LOAD SAVED FINANCIAL GOAL

let financialGoal =
    JSON.parse(localStorage.getItem("financialGoal")) || null;


// 2. SAVE FINANCIAL GOAL

document.getElementById("saveGoal").addEventListener("click", function() {

    let goalName = document.getElementById("goalName").value.trim();

    let goalAmount = Number(document.getElementById("goalAmount").value);

    let savedAmount = Number(document.getElementById("savedAmount").value);


    // Validate goal details

    if (!goalName) {

        alert("Please enter your financial goal name.");

        return;

    }

    if (!Number.isFinite(goalAmount) || goalAmount <= 0) {

        alert("Please enter a valid target amount.");

        return;

    }

    if (!Number.isFinite(savedAmount) || savedAmount < 0) {

        alert("Please enter a valid saved amount.");

        return;

    }

    if (savedAmount > goalAmount) {

        alert("Saved amount cannot be greater than the target amount.");

        return;

    }


    // Store goal information

    financialGoal = {

        name: goalName,

        target: goalAmount,

        saved: savedAmount

    };


    localStorage.setItem(
        "financialGoal",
        JSON.stringify(financialGoal)
    );


    // Display updated goal

    showFinancialGoal();


    alert("Financial goal saved successfully!");

});


// 3. DISPLAY FINANCIAL GOAL

function showFinancialGoal() {

    let result = document.getElementById("goalResult");

    if (!financialGoal) {

        result.innerHTML =
            "<p>No financial goal saved yet. Set your first savings goal!</p>";

        return;

    }


    let target = Number(financialGoal.target);

    let saved = Number(financialGoal.saved);

    let remaining = target - saved;


    let percentage = target > 0
        ? (saved / target) * 100
        : 0;


    result.innerHTML = "";


    // Goal heading

    let heading = document.createElement("h3");

    heading.textContent = "🎯 " + financialGoal.name;

    result.appendChild(heading);


    // Target amount

    let targetText = document.createElement("p");

    targetText.textContent =
        "Target Amount: " + formatCurrency(target);

    result.appendChild(targetText);


    // Saved amount

    let savedText = document.createElement("p");

    savedText.textContent =
        "Amount Saved: " + formatCurrency(saved);

    result.appendChild(savedText);


    // Remaining amount

    let remainingText = document.createElement("p");

    remainingText.textContent =
        "Amount Remaining: " + formatCurrency(remaining);

    result.appendChild(remainingText);


    // Goal progress

    let progressHeading = document.createElement("h3");

    progressHeading.textContent =
        "Goal Progress: " + percentage.toFixed(1) + "%";

    result.appendChild(progressHeading);


    // Progress bar

    let progressTrack = document.createElement("div");

    progressTrack.style.width = "100%";

    progressTrack.style.height = "20px";

    progressTrack.style.background = "#e5e7eb";

    progressTrack.style.borderRadius = "10px";

    progressTrack.style.overflow = "hidden";


    let progressFill = document.createElement("div");

    progressFill.style.width = percentage + "%";

    progressFill.style.height = "100%";

    progressFill.style.background = "#16a34a";

    progressFill.style.transition = "width 0.4s ease";


    progressTrack.appendChild(progressFill);

    result.appendChild(progressTrack);


    // Goal completion message

    let message = document.createElement("p");

    if (percentage >= 100) {

        message.textContent =
            "🎉 Congratulations! You have achieved your savings goal!";

    }

    else {

        message.textContent =
            "Keep saving! You are making progress towards your goal.";

    }

    result.appendChild(message);


    // Update saved amount button

    let updateButton = document.createElement("button");

    updateButton.textContent = "Update Saved Amount";

    updateButton.type = "button";

    updateButton.addEventListener("click", function() {

        let newSavedAmount = prompt(
            "Enter your updated total savings amount:",
            String(saved)
        );

        if (newSavedAmount === null) return;

        if (newSavedAmount.trim() === "") {

            alert("Please enter a valid amount.");

            return;

        }

        let amount = Number(newSavedAmount);

        if (!Number.isFinite(amount) || amount < 0) {

            alert("Please enter a valid savings amount.");

            return;

        }

        if (amount > target) {

            alert("Saved amount cannot be greater than the target amount.");

            return;

        }


        financialGoal.saved = amount;


        localStorage.setItem(
            "financialGoal",
            JSON.stringify(financialGoal)
        );


        showFinancialGoal();

    });

    result.appendChild(updateButton);


    // Delete goal button

    let deleteButton = document.createElement("button");

    deleteButton.textContent = "Delete Goal";

    deleteButton.type = "button";

    deleteButton.addEventListener("click", function() {

        let confirmDelete = confirm(
            "Are you sure you want to delete this financial goal?"
        );

        if (!confirmDelete) return;


        localStorage.removeItem("financialGoal");

        financialGoal = null;


        document.getElementById("goalName").value = "";

        document.getElementById("goalAmount").value = "";

        document.getElementById("savedAmount").value = "";


        showFinancialGoal();

        alert("Financial goal deleted successfully!");

    });

    result.appendChild(deleteButton);

}


// 4. LOAD FINANCIAL GOAL WHEN WEBSITE OPENS

if (financialGoal) {

    showFinancialGoal();

}

// ======================================
// DAY 43: SMART SAVINGS RECOMMENDATIONS
// ======================================

const savingsButton = document.getElementById(
    "generateSavingsRecommendations"
);

if (savingsButton) {

    savingsButton.addEventListener("click", function () {

        // 1. Calculate monthly expenses
        let monthlyExpenses = getCurrentMonthExpenses();

        // 2. Calculate current savings
        let currentSavings = income - monthlyExpenses;

        // 3. Recommend saving 20% of income
        let recommendedTarget = income * 0.20;

        // 4. Calculate additional savings needed
        let additionalNeeded = Math.max(
            0,
            recommendedTarget - currentSavings
        );

        // 5. Display financial information
        document.getElementById("savingsIncome").textContent =
            formatCurrency(income);

        document.getElementById("savingsExpenses").textContent =
            formatCurrency(monthlyExpenses);

        document.getElementById("currentSavings").textContent =
            formatCurrency(currentSavings);

        document.getElementById("recommendedSavings").textContent =
            formatCurrency(recommendedTarget);

        document.getElementById("additionalSavings").textContent =
            formatCurrency(additionalNeeded);

        // 6. Generate personalized suggestions
        let recommendations = "";

        if (income <= 0) {

            recommendations =
                "<p>Please enter a valid monthly income.</p>";

        } else if (currentSavings < 0) {

            recommendations =
                "<p>Your expenses are higher than your income. " +
                "Reduce unnecessary spending and review your budget.</p>";

        } else if (additionalNeeded === 0) {

            recommendations =
                "<p>Excellent! You have reached your recommended " +
                "savings target. Continue maintaining this habit.</p>";

        } else {

            recommendations =
                "<p>You need to save an additional " +
                formatCurrency(additionalNeeded) +
                " to reach your recommended target.</p>" +

                "<ul>" +
                "<li>Reduce unnecessary shopping expenses.</li>" +
                "<li>Plan your meals to control food expenses.</li>" +
                "<li>Set a monthly savings goal.</li>" +
                "<li>Avoid unnecessary online purchases.</li>" +
                "<li>Track your expenses regularly.</li>" +
                "</ul>";
        }

        // 7. Display recommendations
        document.getElementById("savingsRecommendations").innerHTML =
            recommendations;

    });

}

// ======================================
// DAY 44: EXPENSE REDUCTION PLANNER
// ======================================

document.getElementById("generateReductionPlan")
    .addEventListener("click", function() {

    // 1. Get current month's expenses

    let currentMonthKey = getCurrentMonthKey();

    let monthlyExpenses = expenseList.filter(function(expense) {

        return normalizeExpenseDate(expense.date)
            .startsWith(currentMonthKey);

    });


    // 2. Calculate category-wise spending

    let categoryTotals = {};

    monthlyExpenses.forEach(function(expense) {

        let category = expense.category || "Other";

        let amount = Number(expense.amount) || 0;

        categoryTotals[category] =
            (categoryTotals[category] || 0) + amount;

    });


    // 3. Calculate total monthly expenses

    let totalExpenses = monthlyExpenses.reduce(function(total, expense) {

        return total + (Number(expense.amount) || 0);

    }, 0);


    // 4. Identify highest spending category

    let categories = Object.entries(categoryTotals);

    categories.sort(function(a, b) {

        return b[1] - a[1];

    });


    let highestCategory = categories.length > 0
        ? categories[0][0]
        : "None";


    // 5. Calculate potential savings

    let potentialSavings = 0;

    categories.forEach(function(item, index) {

        let reductionPercentage = 0;

        if (item[0] === "Shopping") {
            reductionPercentage = 20;
        }

        else if (item[0] === "Food") {
            reductionPercentage = 10;
        }

        else if (item[0] === "Travel") {
            reductionPercentage = 10;
        }

        else if (item[0] === "Entertainment") {
            reductionPercentage = 15;
        }

        else {
            reductionPercentage = 5;
        }

        potentialSavings +=
            item[1] * reductionPercentage / 100;

    });


    // 6. Display expense summary

    document.getElementById("reductionTotalExpenses")
        .textContent = formatCurrency(totalExpenses);

    document.getElementById("reductionHighestCategory")
        .textContent = highestCategory;

    document.getElementById("potentialSavings")
        .textContent = formatCurrency(potentialSavings);


    // 7. Generate expense reduction suggestions

    let suggestions = document.getElementById(
        "expenseReductionSuggestions"
    );

    suggestions.innerHTML = "";


    if (categories.length === 0) {

        suggestions.innerHTML =
            "<p>No expenses recorded for this month. " +
            "Add expenses to generate a reduction plan.</p>";

        document.getElementById("potentialSavings")
            .textContent = formatCurrency(0);

        return;

    }


    categories.forEach(function(item) {

        let category = item[0];

        let amount = item[1];

        let reductionPercentage = 0;


        if (category === "Shopping") {

            reductionPercentage = 20;

        }

        else if (category === "Food" || category === "Travel") {

            reductionPercentage = 10;

        }

        else if (category === "Entertainment") {

            reductionPercentage = 15;

        }

        else {

            reductionPercentage = 5;

        }


        let savings = amount * reductionPercentage / 100;


        let suggestion = document.createElement("div");

        suggestion.className = "suggestion-item";

        suggestion.innerHTML = `
            <h4>${category}</h4>
            <p>Current Spending: ${formatCurrency(amount)}</p>
            <p>Suggested Reduction: ${reductionPercentage}%</p>
            <p>Potential Savings: ${formatCurrency(savings)}</p>
        `;

        suggestions.appendChild(suggestion);

    });


    // 8. Display final savings plan

    let finalMessage = document.createElement("h3");

    finalMessage.textContent =
        "🎯 You could potentially save " +
        formatCurrency(potentialSavings) +
        " this month by following these suggestions.";

    suggestions.appendChild(finalMessage);


});

// ======================================
// DAY 45: MONTHLY EXPENSE FORECAST
// ======================================

const forecastButton = document.getElementById(
    "generateExpenseForecast"
);

if (forecastButton) {

    forecastButton.addEventListener("click", function () {

        // 1. Get current month expenses

        let monthlyExpenses = getCurrentMonthExpenses();

        let totalExpenses = monthlyExpenses.reduce(
            function (total, expense) {

                return total + (Number(expense.amount) || 0);

            },
            0
        );


        // 2. Calculate current date information

        let today = new Date();

        let currentDay = today.getDate();

        let totalDays = new Date(
            today.getFullYear(),
            today.getMonth() + 1,
            0
        ).getDate();


        // 3. Calculate average daily spending

        let averageDaily = totalExpenses / currentDay;


        // 4. Predict monthly expenses

        let predictedExpenses = averageDaily * totalDays;


        // 5. Display expense details

        document.getElementById(
            "forecastCurrentExpenses"
        ).textContent = formatCurrency(totalExpenses);


        document.getElementById(
            "averageDailySpending"
        ).textContent = formatCurrency(averageDaily);


        document.getElementById(
            "predictedMonthlyExpenses"
        ).textContent = formatCurrency(predictedExpenses);


        // 6. Compare prediction with monthly budget

        let monthlyBudget = getCurrentMonthlyBudget();

        let budgetMessage = document.getElementById(
            "forecastBudgetMessage"
        );


        if (monthlyExpenses.length === 0) {

            budgetMessage.textContent =
                "No expenses recorded this month. Add expenses to generate a forecast.";

        }

        else if (monthlyBudget <= 0) {

            budgetMessage.textContent =
                "No monthly budget is set. Set a budget to compare your predicted expenses.";

        }

        else if (predictedExpenses > monthlyBudget) {

            let difference = predictedExpenses - monthlyBudget;

            budgetMessage.textContent =
                "⚠️ Your predicted expenses may exceed your budget by " +
                formatCurrency(difference) +
                ". Try reducing unnecessary spending.";

        }

        else {

            let remaining = monthlyBudget - predictedExpenses;

            budgetMessage.textContent =
                "✅ Your predicted expenses are within your budget. " +
                "Estimated remaining budget: " +
                formatCurrency(remaining);

        }

    });

}

// ======================================
// DAY 46: FINANCIAL RISK ANALYSIS
// ======================================

const riskButton = document.getElementById("analyzeFinancialRisk");

if (riskButton) {

    riskButton.addEventListener("click", function () {

        // 1. Get current monthly expenses

        let monthlyExpenses = getCurrentMonthExpenses();

        let totalExpenses = monthlyExpenses.reduce(
            function (total, expense) {
                return total + (Number(expense.amount) || 0);
            },
            0
        );


        // 2. Calculate remaining balance

        let remainingBalance = income - totalExpenses;


        // 3. Calculate spending percentage

        let spendingPercentage = income > 0
            ? (totalExpenses / income) * 100
            : 0;


        // 4. Display financial information

        document.getElementById("riskIncome")
            .textContent = formatCurrency(income);

        document.getElementById("riskExpenses")
            .textContent = formatCurrency(totalExpenses);

        document.getElementById("riskSpendingPercentage")
            .textContent = spendingPercentage.toFixed(1) + "%";


        // 5. Identify financial risk level

        let riskLevel = "";
        let riskMessage = "";
        let suggestions = [];


        if (income <= 0) {

            riskLevel = "Not Available";

            riskMessage = "Please enter a valid monthly income.";

            suggestions.push("Set a valid monthly income to analyze your financial risk.");

        }

        else if (totalExpenses > income) {

            riskLevel = "High Risk";

            riskMessage =
                "Your expenses exceed your income. You are spending more than you earn.";

            suggestions.push(
                "Reduce unnecessary expenses and review your spending habits."
            );

            suggestions.push(
                "Avoid unnecessary purchases and focus on essential expenses."
            );

            suggestions.push(
                "Create a realistic monthly budget."
            );

        }

        else if (spendingPercentage >= 80) {

            riskLevel = "High Risk";

            riskMessage =
                "You are spending 80% or more of your income.";

            suggestions.push(
                "Try reducing non-essential expenses."
            );

            suggestions.push(
                "Set aside some money for emergency savings."
            );

            suggestions.push(
                "Monitor your spending regularly."
            );

        }

        else if (spendingPercentage >= 60) {

            riskLevel = "Moderate Risk";

            riskMessage =
                "A large portion of your income is being spent.";

            suggestions.push(
                "Review your shopping and entertainment expenses."
            );

            suggestions.push(
                "Try saving at least 20% of your income."
            );

        }

        else {

            riskLevel = "Low Risk";

            riskMessage =
                "Your spending is within a healthy range based on your income.";

            suggestions.push(
                "Continue tracking your monthly expenses."
            );

            suggestions.push(
                "Build an emergency savings fund."
            );

            suggestions.push(
                "Maintain your current spending habits."
            );

        }


        // 6. Display risk level and message

        document.getElementById("financialRiskLevel")
            .textContent = riskLevel;

        document.getElementById("financialRiskMessage")
            .textContent = riskMessage;


        // 7. Display suggestions

        let suggestionContainer = document.getElementById(
            "riskSuggestions"
        );

        suggestionContainer.innerHTML = "";

        suggestions.forEach(function (suggestion) {

            let paragraph = document.createElement("p");

            paragraph.textContent = "💡 " + suggestion;

            suggestionContainer.appendChild(paragraph);

        });

    });

}

// ======================================
// DAY 47: EMERGENCY FUND PLANNER
// ======================================

const emergencyFundButton = document.getElementById("calculateEmergencyFund");

if (emergencyFundButton) {

    emergencyFundButton.addEventListener("click", function () {

        // 1. Get user inputs

        let essentialExpenses = Number(
            document.getElementById("monthlyEssentialExpenses").value
        );

        let emergencyMonths = Number(
            document.getElementById("emergencyMonths").value
        );

        let currentSavings = Number(
            document.getElementById("currentEmergencySavings").value
        );

        let monthlyContribution = Number(
            document.getElementById("monthlyEmergencyContribution").value
        );

        // 2. Validate inputs

        if (
            !Number.isFinite(essentialExpenses) ||
            !Number.isFinite(currentSavings) ||
            !Number.isFinite(monthlyContribution) ||
            essentialExpenses <= 0 ||
            currentSavings < 0 ||
            monthlyContribution < 0
        ) {
            alert("Please enter valid emergency fund details.");
            return;
        }

        // 3. Calculate recommended emergency fund

        let recommendedFund = essentialExpenses * emergencyMonths;

        // 4. Calculate remaining amount

        let remainingAmount = Math.max(
            0,
            recommendedFund - currentSavings
        );

        // 5. Calculate progress percentage

        let progressPercentage = Math.min(
            100,
            (currentSavings / recommendedFund) * 100
        );

        // 6. Calculate completion time

        let completionMonths = 0;

        if (remainingAmount > 0 && monthlyContribution > 0) {
            completionMonths = Math.ceil(
                remainingAmount / monthlyContribution
            );
        }

        // 7. Display results

        document.getElementById("recommendedEmergencyFund").textContent =
            formatCurrency(recommendedFund);

        document.getElementById("displayEmergencySavings").textContent =
            formatCurrency(currentSavings);

        document.getElementById("remainingEmergencyFund").textContent =
            formatCurrency(remainingAmount);

        document.getElementById("emergencyFundPercentage").textContent =
            progressPercentage.toFixed(1) + "%";

        // 8. Display completion time

        let completionElement = document.getElementById("emergencyFundMonths");

        if (remainingAmount === 0) {
            completionElement.textContent = "Goal Completed!";
        } else if (monthlyContribution === 0) {
            completionElement.textContent = "Not Available";
        } else {
            completionElement.textContent =
                completionMonths + " Months";
        }

        // 9. Display emergency fund message

        let messageElement = document.getElementById("emergencyFundMessage");

        if (remainingAmount === 0) {
            messageElement.textContent =
                "Excellent! You have reached your emergency fund target.";
        } else {
            messageElement.textContent =
                "You have completed " +
                progressPercentage.toFixed(1) +
                "% of your emergency fund goal.";
        }

        // 10. Personalized savings suggestions

        let suggestions = [];

        if (remainingAmount === 0) {

            suggestions.push(
                "Your emergency fund target is complete. Maintain it for unexpected situations."
            );

        } else if (monthlyContribution === 0) {

            suggestions.push(
                "Start setting aside a fixed amount every month for emergencies."
            );

            suggestions.push(
                "Try saving a small amount regularly and increase it gradually."
            );

        } else {

            suggestions.push(
                "Save " + formatCurrency(monthlyContribution) +
                " every month to reach your target in approximately " +
                completionMonths + " months."
            );

            suggestions.push(
                "Reduce unnecessary expenses and redirect that money into emergency savings."
            );

            suggestions.push(
                "Keep your emergency savings separate from your regular spending money."
            );

        }

        let suggestionContainer =
            document.getElementById("emergencyFundSuggestions");

        suggestionContainer.innerHTML = "";

        suggestions.forEach(function (suggestion) {

            let paragraph = document.createElement("p");

            paragraph.textContent = "💡 " + suggestion;

            suggestionContainer.appendChild(paragraph);

        });

    });

}

// ======================================
// DAY 48: FINANCIAL GOAL ACHIEVEMENT TRACKER
// ======================================

// 1. Load saved financial goals

let trackerGoals =
    JSON.parse(localStorage.getItem("trackerGoals")) || [];


// 2. Add a new financial goal

const addTrackerGoalButton =
    document.getElementById("addTrackerGoal");

if (addTrackerGoalButton) {

    addTrackerGoalButton.addEventListener("click", function () {

        let goalName =
            document.getElementById("trackerGoalName").value.trim();

        let targetAmount =
            Number(document.getElementById("trackerGoalAmount").value);

        let savedAmount =
            Number(document.getElementById("trackerSavedAmount").value);

        // Validate inputs

        if (
            goalName === "" ||
            !Number.isFinite(targetAmount) ||
            !Number.isFinite(savedAmount) ||
            targetAmount <= 0 ||
            savedAmount < 0
        ) {
            alert("Please enter valid financial goal details.");
            return;
        }

        // Create goal object

        let newGoal = {
            id: Date.now(),
            name: goalName,
            target: targetAmount,
            saved: savedAmount
        };

        // Add goal to array

        trackerGoals.push(newGoal);

        // Save goals in Local Storage

        localStorage.setItem(
            "trackerGoals",
            JSON.stringify(trackerGoals)
        );

        // Clear input fields

        document.getElementById("trackerGoalName").value = "";
        document.getElementById("trackerGoalAmount").value = "";
        document.getElementById("trackerSavedAmount").value = "";

        // Update display

        displayFinancialGoals();

    });

}


// 3. Display financial goals

function displayFinancialGoals() {

    let goalContainer =
        document.getElementById("financialGoalsList");

    let totalGoals = trackerGoals.length;

    let completedGoals = 0;

    let totalTarget = 0;

    let totalSaved = 0;

    goalContainer.innerHTML = "";

    if (totalGoals === 0) {

        goalContainer.innerHTML =
            "<p>No financial goals added yet.</p>";

    }

    trackerGoals.forEach(function (goal) {

        let progress = Math.min(
            100,
            (goal.saved / goal.target) * 100
        );

        let remaining = Math.max(
            0,
            goal.target - goal.saved
        );

        totalTarget += goal.target;

        totalSaved += Math.min(goal.saved, goal.target);

        if (goal.saved >= goal.target) {
            completedGoals++;
        }

        let goalCard = document.createElement("div");

        goalCard.className = "card";

        let goalTitle = document.createElement("h3");
        goalTitle.textContent = "🎯 " + goal.name;

        let targetText = document.createElement("p");
        targetText.textContent =
            "Target Amount: " + formatCurrency(goal.target);

        let savedText = document.createElement("p");
        savedText.textContent =
            "Saved Amount: " + formatCurrency(goal.saved);

        let remainingText = document.createElement("p");
        remainingText.textContent =
            "Remaining Amount: " + formatCurrency(remaining);

        let progressText = document.createElement("h3");
        progressText.textContent =
            "Progress: " + progress.toFixed(1) + "%";

        let progressTrack = document.createElement("div");

        progressTrack.style.width = "100%";
        progressTrack.style.height = "15px";
        progressTrack.style.backgroundColor = "#e0e0e0";
        progressTrack.style.borderRadius = "10px";
        progressTrack.style.overflow = "hidden";

        let progressFill = document.createElement("div");

        progressFill.style.width = progress + "%";
        progressFill.style.height = "100%";
        progressFill.style.backgroundColor = "#28a745";
        progressFill.style.borderRadius = "10px";

        progressTrack.appendChild(progressFill);

        let statusText = document.createElement("p");

        if (goal.saved >= goal.target) {
            statusText.textContent = "✅ Goal Completed!";
        } else {
            statusText.textContent =
                "⏳ Goal In Progress";
        }

        // Update saved amount button

        let updateButton = document.createElement("button");

        updateButton.type = "button";
        updateButton.textContent = "Update Saved Amount";

        updateButton.addEventListener("click", function () {

            let newSavedAmount = prompt(
                "Enter your updated saved amount:",
                goal.saved
            );

            if (
                newSavedAmount === null ||
                newSavedAmount.trim() === ""
            ) {
                return;
            }

            let amount = Number(newSavedAmount);

            if (!Number.isFinite(amount) || amount < 0) {
                alert("Please enter a valid amount.");
                return;
            }

            goal.saved = amount;

            localStorage.setItem(
                "trackerGoals",
                JSON.stringify(trackerGoals)
            );

            displayFinancialGoals();

        });

        // Delete goal button

        let deleteButton = document.createElement("button");

        deleteButton.type = "button";
        deleteButton.textContent = "Delete Goal";

        deleteButton.addEventListener("click", function () {

            if (confirm("Are you sure you want to delete this goal?")) {

                trackerGoals = trackerGoals.filter(function (item) {
                    return item.id !== goal.id;
                });

                localStorage.setItem(
                    "trackerGoals",
                    JSON.stringify(trackerGoals)
                );

                displayFinancialGoals();

            }

        });

        goalCard.appendChild(goalTitle);
        goalCard.appendChild(targetText);
        goalCard.appendChild(savedText);
        goalCard.appendChild(remainingText);
        goalCard.appendChild(progressText);
        goalCard.appendChild(progressTrack);
        goalCard.appendChild(statusText);
        goalCard.appendChild(updateButton);
        goalCard.appendChild(deleteButton);

        goalContainer.appendChild(goalCard);

    });


    // 4. Calculate overall progress

    let overallProgress = totalTarget > 0
        ? (totalSaved / totalTarget) * 100
        : 0;

    // 5. Update dashboard

    document.getElementById("totalTrackerGoals").textContent =
        totalGoals;

    document.getElementById("completedTrackerGoals").textContent =
        completedGoals;

    document.getElementById("overallGoalProgress").textContent =
        overallProgress.toFixed(1) + "%";

}


// 6. Display saved goals when page loads

displayFinancialGoals();

// ======================================
// DAY 49: SMART FINANCIAL GOAL RECOMMENDATIONS
// ======================================

const goalRecommendationButton =
    document.getElementById("generateGoalRecommendations");

if (goalRecommendationButton) {

    goalRecommendationButton.addEventListener("click", function () {

        let recommendationContainer =
            document.getElementById("goalRecommendations");

        recommendationContainer.innerHTML = "";

        // Check whether goals are available

        if (trackerGoals.length === 0) {

            recommendationContainer.textContent =
                "Please add financial goals in the Day 48 Goal Tracker first.";

            return;
        }

        // Analyze every financial goal

        trackerGoals.forEach(function (goal) {

            let remainingAmount = Math.max(
                0,
                goal.target - goal.saved
            );

            let progress = Math.min(
                100,
                (goal.saved / goal.target) * 100
            );

            let monthlySavings = 0;
            let completionTime = "";

            let recommendation = "";

            // Check goal status

            if (remainingAmount === 0) {

                recommendation =
                    "Excellent! You have achieved this financial goal. Keep maintaining your savings.";

                completionTime = "Goal Completed";

            } else {

                // Recommend saving 10% of remaining amount monthly

                monthlySavings = remainingAmount * 0.10;

                let monthsRequired = Math.ceil(
                    remainingAmount / monthlySavings
                );

                completionTime =
                    monthsRequired + " Months";

                if (progress < 25) {

                    recommendation =
                        "Your progress is still at an early stage. Start saving regularly and avoid unnecessary expenses.";

                } else if (progress < 75) {

                    recommendation =
                        "Good progress! Continue saving consistently to reach your target.";

                } else {

                    recommendation =
                        "You are close to achieving your goal. Stay focused and complete your remaining savings.";

                }

            }

            // Create recommendation card

            let goalCard = document.createElement("div");

            goalCard.className = "card";

            let title = document.createElement("h3");
            title.textContent = "🎯 " + goal.name;

            let progressText = document.createElement("p");
            progressText.textContent =
                "Current Progress: " + progress.toFixed(1) + "%";

            let remainingText = document.createElement("p");
            remainingText.textContent =
                "Remaining Amount: " + formatCurrency(remainingAmount);

            let savingsText = document.createElement("p");

            if (remainingAmount === 0) {

                savingsText.textContent =
                    "Monthly Savings Recommendation: Not Required";

            } else {

                savingsText.textContent =
                    "Suggested Monthly Savings: " +
                    formatCurrency(monthlySavings);

            }

            let timeText = document.createElement("p");
            timeText.textContent =
                "Estimated Completion Time: " + completionTime;

            let advice = document.createElement("p");
            advice.textContent =
                "💡 Recommendation: " + recommendation;

            goalCard.appendChild(title);
            goalCard.appendChild(progressText);
            goalCard.appendChild(remainingText);
            goalCard.appendChild(savingsText);
            goalCard.appendChild(timeText);
            goalCard.appendChild(advice);

            recommendationContainer.appendChild(goalCard);

        });

    });

}

// ======================================
// DAY 50: FINANCIAL REPORT GENERATOR
// ======================================

let generatedFinancialReport = [];

// 1. Generate Financial Report

const generateReportButton =
    document.getElementById("generateFinancialReport");

if (generateReportButton) {

    generateReportButton.addEventListener("click", function () {

        // Get all expenses

        generatedFinancialReport = [...expenseList];

        // Calculate total expenses

        let totalExpenses = generatedFinancialReport.reduce(
            function (total, expense) {
                return total + (Number(expense.amount) || 0);
            },
            0
        );

        // Display report summary

        document.getElementById("reportTotalTransactions").textContent =
            generatedFinancialReport.length;

        document.getElementById("reportTotalExpenses").textContent =
            formatCurrency(totalExpenses);

        let message =
            document.getElementById("financialReportMessage");

        if (generatedFinancialReport.length === 0) {

            message.textContent =
                "No expenses available. Add expenses to generate a report.";

        } else {

            message.textContent =
                "Financial report generated successfully! You can now download your CSV report.";

        }

    });

}


// 2. Download Financial Report as CSV

const downloadReportButton =
    document.getElementById("downloadFinancialReport");

if (downloadReportButton) {

    downloadReportButton.addEventListener("click", function () {

        if (generatedFinancialReport.length === 0) {

            alert("Please generate a financial report first.");
            return;

        }

        // CSV headings

        let csvContent =
            "Expense Name,Amount,Category,Date,Description\n";

        // Convert expenses into CSV rows

        generatedFinancialReport.forEach(function (expense) {

            let row = [
                expense.name,
                expense.amount,
                expense.category,
                expense.date,
                expense.description
            ];

            // Escape commas, quotes and newlines

            let formattedRow = row.map(function (value) {

                let text = String(value ?? "");

                return '"' + text.replace(/"/g, '""') + '"';

            });

            csvContent += formattedRow.join(",") + "\n";

        });

        // Create downloadable CSV file

        let blob = new Blob(
            [csvContent],
            { type: "text/csv;charset=utf-8;" }
        );

        let downloadURL = URL.createObjectURL(blob);

        let downloadLink = document.createElement("a");

        downloadLink.href = downloadURL;
        downloadLink.download = "Financial_Report.csv";

        document.body.appendChild(downloadLink);

        downloadLink.click();

        document.body.removeChild(downloadLink);

        URL.revokeObjectURL(downloadURL);

        alert("Financial report downloaded successfully!");

    });

}

// ======================================
// DAY 51: FINANCIAL DASHBOARD EXPORT
// ======================================

let dashboardExportData = null;


// 1. Generate Financial Summary

const generateDashboardButton =
    document.getElementById("generateDashboardExport");

if (generateDashboardButton) {

    generateDashboardButton.addEventListener("click", function () {

        // Get current month's expenses

        let monthlyExpenses = expenseList.filter(function (expense) {
    return normalizeExpenseDate(expense.date)
        .startsWith(getCurrentMonthKey());
});

        let totalExpenses = monthlyExpenses.reduce(
            function (total, expense) {
                return total + (Number(expense.amount) || 0);
            },
            0
        );

        // Calculate financial details

        let remainingBalance = income - totalExpenses;

        let savingsPercentage = income > 0
            ? (remainingBalance / income) * 100
            : 0;

        // Store summary information

        dashboardExportData = {
            income: income,
            expenses: totalExpenses,
            balance: remainingBalance,
            savingsPercentage: savingsPercentage
        };

        // Display summary

        document.getElementById("exportIncome").textContent =
            formatCurrency(income);

        document.getElementById("exportExpenses").textContent =
            formatCurrency(totalExpenses);

        document.getElementById("exportBalance").textContent =
            formatCurrency(remainingBalance);

        document.getElementById("exportSavingsPercentage").textContent =
            savingsPercentage.toFixed(1) + "%";

        document.getElementById("dashboardExportMessage").textContent =
            "Financial summary generated successfully! You can download it now.";

    });

}


// 2. Download Financial Summary

const downloadDashboardButton =
    document.getElementById("downloadDashboardExport");

if (downloadDashboardButton) {

    downloadDashboardButton.addEventListener("click", function () {

        if (!dashboardExportData) {

            alert("Please generate your financial summary first.");
            return;

        }

        // Create CSV content

        let csvContent =
            "Financial Metric,Amount\n";

        csvContent +=
            "Monthly Income," + dashboardExportData.income + "\n";

        csvContent +=
            "Monthly Expenses," + dashboardExportData.expenses + "\n";

        csvContent +=
            "Remaining Balance," + dashboardExportData.balance + "\n";

        csvContent +=
            "Savings Percentage," +
            dashboardExportData.savingsPercentage.toFixed(1) + "%\n";

        // Create downloadable file

        let blob = new Blob(
            [csvContent],
            { type: "text/csv;charset=utf-8;" }
        );

        let downloadURL = URL.createObjectURL(blob);

        let downloadLink = document.createElement("a");

        downloadLink.href = downloadURL;
        downloadLink.download = "Financial_Dashboard_Summary.csv";

        document.body.appendChild(downloadLink);

        downloadLink.click();

        document.body.removeChild(downloadLink);

        URL.revokeObjectURL(downloadURL);

        alert("Financial dashboard summary downloaded successfully!");

    });

}

// ======================================
// DAY 52: FINANCIAL DATA BACKUP & RESTORE
// ======================================


// 1. CREATE FINANCIAL BACKUP

const createBackupButton =
    document.getElementById("createFinancialBackup");

if (createBackupButton) {

    createBackupButton.addEventListener("click", function () {

        let backupData = {
            version: 1,
            exportedAt: new Date().toISOString(),
            expenses: expenseList
        };

        let jsonContent = JSON.stringify(
            backupData,
            null,
            4
        );

        let blob = new Blob(
            [jsonContent],
            { type: "application/json" }
        );

        let downloadURL = URL.createObjectURL(blob);

        let downloadLink = document.createElement("a");

        downloadLink.href = downloadURL;
        downloadLink.download = "Financial_Backup.json";

        document.body.appendChild(downloadLink);

        downloadLink.click();

        document.body.removeChild(downloadLink);

        URL.revokeObjectURL(downloadURL);

        document.getElementById("backupMessage").textContent =
            "Financial backup downloaded successfully!";

    });

}



// ======================================
// DAY 52: RESTORE FINANCIAL BACKUP
// WITH DUPLICATE DETECTION
// ======================================

const restoreBackupButton =
    document.getElementById("restoreFinancialBackup");

if (restoreBackupButton) {

    restoreBackupButton.addEventListener("click", async function () {

        let fileInput =
            document.getElementById("restoreBackupFile");

        let file = fileInput.files[0];

        let message =
            document.getElementById("restoreMessage");

        if (!file) {
            message.textContent = "Please select a JSON backup file.";
            return;
        }

        try {

            let fileContent = await file.text();
            let backupData = JSON.parse(fileContent);

            if (
                !backupData ||
                backupData.version !== 1 ||
                !Array.isArray(backupData.expenses)
            ) {
                throw new Error("Invalid backup file.");
            }

            let backupExpenses = backupData.expenses;

            let validBackup = backupExpenses.every(function (expense) {
                return (
                    expense &&
                    typeof expense.name === "string" &&
                    expense.name.trim() !== "" &&
                    Number.isFinite(Number(expense.amount)) &&
                    Number(expense.amount) > 0 &&
                    typeof expense.category === "string" &&
                    expense.category.trim() !== "" &&
                    typeof expense.date === "string" &&
                    !Number.isNaN(Date.parse(expense.date))
                );
            });

            if (!validBackup) {
                throw new Error("Backup contains invalid records.");
            }

            // Create a unique key for each expense

            function getExpenseKey(expense) {
                return JSON.stringify([
                    expense.name.trim(),
                    Number(expense.amount),
                    expense.category.trim(),
                    expense.date,
                    expense.description || ""
                ]);
            }

            // Identify existing expenses

            let existingKeys = new Set(
                expenseList.map(getExpenseKey)
            );

            let newExpenses = [];

            backupExpenses.forEach(function (expense) {

                let key = getExpenseKey(expense);

                if (!existingKeys.has(key)) {
                    newExpenses.push(expense);
                    existingKeys.add(key);
                }

            });

            let duplicateCount =
                backupExpenses.length - newExpenses.length;

            if (newExpenses.length === 0) {

                message.textContent =
                    "All backup expenses already exist. No duplicates were added.";

                return;

            }

            let confirmed = confirm(
                newExpenses.length +
                " new expenses will be restored.\n" +
                duplicateCount +
                " duplicate expenses will be skipped.\n\nContinue?"
            );

            if (!confirmed) {
                return;
            }

            restoreBackupButton.disabled = true;

            let restoredCount = 0;

            for (let expense of newExpenses) {

                let response = await fetch(
                    "http://127.0.0.1:5000/api/expenses",
                    {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify({
                            name: expense.name,
                            amount: Number(expense.amount),
                            category: expense.category,
                            date: expense.date,
                            description: expense.description || ""
                        })
                    }
                );

                if (!response.ok) {
                    throw new Error(
                        "Restore stopped. Successfully restored " +
                        restoredCount + " records."
                    );
                }

                restoredCount++;

            }

            // Refresh expenses from MySQL

            let refreshResponse = await fetch(
                "http://127.0.0.1:5000/api/expenses"
            );

            if (!refreshResponse.ok) {
                throw new Error("Could not refresh expense records.");
            }

            let refreshData = await refreshResponse.json();

if (!Array.isArray(refreshData.expenses)) {
    throw new Error("Invalid expense data received from the backend.");
}

expenseList = refreshData.expenses.map(function(expense) {
    return {
        id: expense.id,
        name: expense.name,
        amount: Number(expense.amount),
        category: expense.category,
        date: normalizeExpenseDate(expense.date),
        description: expense.description || ""
    };
});

saveExpenses();

displayExpenses();

            message.textContent =
                "Restore completed! " +
                restoredCount + " new expenses restored. " +
                duplicateCount + " duplicates skipped.";

            fileInput.value = "";

        } catch (error) {

            message.textContent =
                "Restore error: " + error.message;

        } finally {

            restoreBackupButton.disabled = false;

        }

    });

}
