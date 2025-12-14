
        // App state
        const state = {
            expenses: [],
            currentView: 'daily',
            chart: null
        };

        // Initialize the app
        document.addEventListener('DOMContentLoaded', function() {
            // Load sample data or from localStorage
            const savedExpenses = localStorage.getItem('expenses');
            if (savedExpenses) {
                state.expenses = JSON.parse(savedExpenses);
            } else {
                // Sample data for demonstration
                state.expenses = [
                    { id: 1, amount: 45.20, description: "Groceries", category: "groceries", date: "2023-05-20" },
                    { id: 2, amount: 68.50, description: "Dinner Out", category: "dining", date: "2023-05-19" },
                    { id: 3, amount: 29.99, description: "Monthly Subscription", category: "entertainment", date: "2023-05-15" },
                    { id: 4, amount: 22.40, description: "Taxi Ride", category: "transport", date: "2023-05-18" },
                    { id: 5, amount: 85.00, description: "Electric Bill", category: "utilities", date: "2023-05-10" }
                ];
                saveExpenses();
            }

            // Set today's date as default
            document.getElementById('date').valueAsDate = new Date();

            // Initialize UI
            updateDashboard();
            updateExpenseList();
            renderChart();
            setupSidebar();
        });

        // Save expenses to localStorage
        function saveExpenses() {
            localStorage.setItem('expenses', JSON.stringify(state.expenses));
        }

        // Update all dashboard components
        function updateDashboard() {
            updateStatsCards();
            updateExpenseList();
            if (state.chart) {
                state.chart.destroy();
            }
            renderChart();
        }

        // Update stats cards
        function updateStatsCards() {
            const todayTotal = getTodayExpensesTotal();
            const monthTotal = getMonthExpensesTotal();
            const yearTotal = getYearExpensesTotal();

            document.getElementById('stats-cards').innerHTML = `
                <div class="bg-white rounded-xl p-6 card-shadow">
                    <div class="flex justify-between items-start">
                        <div>
                            <p class="text-gray-500">Today's Expenses</p>
                            <p class="text-2xl font-bold">₹${todayTotal.toFixed(2)}</p>
                        </div>
                        <div class="bg-indigo-100 p-3 rounded-lg">
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                            </svg>
                        </div>
                    </div>
                </div>
                
                <div class="bg-white rounded-xl p-6 card-shadow">
                    <div class="flex justify-between items-start">
                        <div>
                            <p class="text-gray-500">Monthly Expenses</p>
                            <p class="text-2xl font-bold">₹${monthTotal.toFixed(2)}</p>
                        </div>
                        <div class="bg-purple-100 p-3 rounded-lg">
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                        </div>
                    </div>
                </div>
                
                <div class="bg-white rounded-xl p-6 card-shadow">
                    <div class="flex justify-between items-start">
                        <div>
                            <p class="text-gray-500">Yearly Expenses</p>
                            <p class="text-2xl font-bold">₹${yearTotal.toFixed(2)}</p>
                        </div>
                        <div class="bg-green-100 p-3 rounded-lg">
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                    </div>
                </div>
            `;
        }

        // Calculate today's expenses total
        function getTodayExpensesTotal() {
            const today = new Date().toISOString().split('T')[0];
            return state.expenses
                .filter(expense => expense.date === today)
                .reduce((total, expense) => total + expense.amount, 0);
        }

        // Calculate current month's expenses total
        function getMonthExpensesTotal() {
            const now = new Date();
            const currentMonth = now.getMonth();
            const currentYear = now.getFullYear();
            
            return state.expenses
                .filter(expense => {
                    const expenseDate = new Date(expense.date);
                    return expenseDate.getMonth() === currentMonth && 
                           expenseDate.getFullYear() === currentYear;
                })
                .reduce((total, expense) => total + expense.amount, 0);
        }

        // Calculate current year's expenses total
        function getYearExpensesTotal() {
            const currentYear = new Date().getFullYear();
            
            return state.expenses
                .filter(expense => {
                    const expenseDate = new Date(expense.date);
                    return expenseDate.getFullYear() === currentYear;
                })
                .reduce((total, expense) => total + expense.amount, 0);
        }

        // Update expense list
        function updateExpenseList() {
            const expenseList = document.getElementById('expense-list');
            const sortedExpenses = [...state.expenses].sort((a, b) => new Date(b.date) - new Date(a.date));
            
            expenseList.innerHTML = sortedExpenses.slice(0, 5).map(expense => {
                const expenseDate = new Date(expense.date);
                const today = new Date();
                const yesterday = new Date(today);
                yesterday.setDate(yesterday.getDate() - 1);
                
                let displayDate;
                if (expenseDate.toDateString() === today.toDateString()) {
                    displayDate = 'Today';
                } else if (expenseDate.toDateString() === yesterday.toDateString()) {
                    displayDate = 'Yesterday';
                } else {
                    displayDate = expenseDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
                }
                
                // Get category details
                const categoryInfo = getCategoryDetails(expense.category);
                
                return `
                    <div class="p-4 rounded-lg border-b hover:bg-gray-50 expense-item">
                        <div class="flex justify-between items-center mb-2">
                            <button onclick="deleteExpense(${expense.id})" class="text-red-500 hover:text-red-700">
                                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                            </button>
                        </div>
                        <div class="flex justify-between items-center" onclick="editExpense(${expense.id})">
                            <div class="flex items-center space-x-3">
                                <div class="${categoryInfo.bgColor} p-3 rounded-lg">
                                    <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 ${categoryInfo.textColor}" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        ${categoryInfo.icon}
                                    </svg>
                                </div>
                                <div>
                                    <p class="font-medium">${expense.description}</p>
                                    <p class="text-sm text-gray-500">${categoryInfo.name}</p>
                                </div>
                            </div>
                            <div class="text-right">
                                <p class="font-medium text-red-600">-₹${expense.amount.toFixed(2)}</p>
                                <p class="text-sm text-gray-500">${displayDate}</p>
                            </div>
                        </div>
                    </div>
                `;
            }).join('');
        }

        // Get category details
        function getCategoryDetails(category) {
            const categories = {
                groceries: {
                    name: 'Groceries',
                    icon: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />',
                    bgColor: 'bg-red-100',
                    textColor: 'text-red-600'
                },
                dining: {
                    name: 'Dining',
                    icon: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656-.126-1.283-.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />',
                    bgColor: 'bg-yellow-100',
                    textColor: 'text-yellow-600'
                },
                transport: {
                    name: 'Transport',
                    icon: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />',
                    bgColor: 'bg-blue-100',
                    textColor: 'text-blue-600'
                },
                entertainment: {
                    name: 'Entertainment',
                    icon: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />',
                    bgColor: 'bg-purple-100',
                    textColor: 'text-purple-600'
                },
                utilities: {
                    name: 'Utilities',
                    icon: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />',
                    bgColor: 'bg-green-100',
                    textColor: 'text-green-600'
                },
                other: {
                    name: 'Other',
                    icon: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />',
                    bgColor: 'bg-gray-100',
                    textColor: 'text-gray-600'
                }
            };
            
            return categories[category] || categories['other'];
        }

        // Render chart
        function renderChart() {
            const ctx = document.getElementById('expenseChart').getContext('2d');
            
            let chartData;
            if (state.currentView === 'daily') {
                chartData = getDailyChartData();
            } else if (state.currentView === 'monthly') {
                chartData = getMonthlyChartData();
            } else {
                chartData = getYearlyChartData();
            }
            
            state.chart = new Chart(ctx, {
                type: 'bar',
                data: {
                    labels: chartData.labels,
                    datasets: [{
                        label: 'Expenses',
                        data: chartData.data,
                        backgroundColor: 'rgba(99, 102, 241, 0.7)',
                        borderColor: 'rgba(99, 102, 241, 1)',
                        borderWidth: 1,
                        borderRadius: 4
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            display: false
                        }
                    },
                    scales: {
                        y: {
                            beginAtZero: true,
                            ticks: {
                                callback: function(value) {
                                    return '₹' + value;
                                }
                            }
                        }
                    }
                }
            });
        }

        // Get daily chart data for current week
        function getDailyChartData() {
            const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
            const today = new Date();
            const currentDay = today.getDay();
            const result = Array(7).fill(0);
            const labels = [];
            
            // Generate labels
            for (let i = 0; i < 7; i++) {
                const dayIndex = (currentDay - 6 + i + 7) % 7;
                labels.push(days[dayIndex]);
            }
            
            // Group expenses by day
            state.expenses.forEach(expense => {
                const expenseDate = new Date(expense.date);
                const expenseDay = expenseDate.getDay();
                const diffDays = Math.floor((today - expenseDate) / (1000 * 60 * 60 * 24));
                
                if (diffDays >= 0 && diffDays < 7) {
                    result[6 - diffDays] += expense.amount;
                }
            });
            
            return {
                labels: labels,
                data: result
            };
        }

        // Get monthly chart data for current year
        function getMonthlyChartData() {
            const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
            const currentYear = new Date().getFullYear();
            const result = Array(12).fill(0);
            
            // Group expenses by month
            state.expenses.forEach(expense => {
                const expenseDate = new Date(expense.date);
                if (expenseDate.getFullYear() === currentYear) {
                    const monthIndex = expenseDate.getMonth();
                    result[monthIndex] += expense.amount;
                }
            });
            
            return {
                labels: months,
                data: result
            };
        }

        // Get yearly chart data for last 5 years
        function getYearlyChartData() {
            const currentYear = new Date().getFullYear();
            const result = Array(5).fill(0);
            const labels = [];
            
            // Generate labels
            for (let i = 4; i >= 0; i--) {
                labels.push(currentYear - i);
            }
            
            // Group expenses by year
            state.expenses.forEach(expense => {
                const expenseDate = new Date(expense.date);
                const expenseYear = expenseDate.getFullYear();
                const yearDiff = currentYear - expenseYear;
                
                if (yearDiff >= 0 && yearDiff < 5) {
                    result[4 - yearDiff] += expense.amount;
                }
            });
            
            return {
                labels: labels,
                data: result
            };
        }

        // Switch chart view
        function switchChart(view) {
            state.currentView = view;
            
            // Update active tab
            document.querySelectorAll('#add-expense-modal ~ div button').forEach(button => {
                button.classList.remove('tab-active');
            });
            event.target.classList.add('tab-active');
            
            // Update chart
            if (state.chart) {
                state.chart.destroy();
            }
            renderChart();
        }

        // Show add expense modal
        function showAddExpenseModal() {
            document.getElementById('add-expense-modal').classList.remove('hidden');
        }

        // Hide add expense modal
        function hideAddExpenseModal() {
            document.getElementById('add-expense-modal').classList.add('hidden');
            document.getElementById('expense-form').reset();
        }

        // Add new expense
        function addNewExpense(event) {
            event.preventDefault();
            
            const amount = parseFloat(document.getElementById('amount').value);
            const description = document.getElementById('description').value;
            const category = document.getElementById('category').value;
            const date = document.getElementById('date').value;
            
            // Create new expense object
            const newExpense = {
                id: Date.now(), // Simple unique ID
                amount,
                description,
                category,
                date
            };
            
            // Add to expenses
            state.expenses.push(newExpense);
            saveExpenses();
            
            // Update UI
            updateDashboard();
            
            // Reset form and hide modal
            hideAddExpenseModal();
            
            return false;
        }

        // Edit expense
        function editExpense(id) {
            const expense = state.expenses.find(e => e.id === id);
            if (expense) {
                document.getElementById('amount').value = expense.amount;
                document.getElementById('description').value = expense.description;
                document.getElementById('category').value = expense.category;
                document.getElementById('date').value = expense.date;
                
                // Change form to update mode
                const form = document.getElementById('expense-form');
                form.onsubmit = function(e) {
                    e.preventDefault();
                    
                    expense.amount = parseFloat(document.getElementById('amount').value);
                    expense.description = document.getElementById('description').value;
                    expense.category = document.getElementById('category').value;
                    expense.date = document.getElementById('date').value;
                    
                    saveExpenses();
                    updateDashboard();
                    hideAddExpenseModal();
                    
                    // Reset form to add mode
                    form.onsubmit = addNewExpense;
                    return false;
                };
                
                showAddExpenseModal();
            }
        }

        // Delete expense
        function deleteExpense(id) {
            if (confirm('Are you sure you want to delete this expense?')) {
                state.expenses = state.expenses.filter(expense => expense.id !== id);
                saveExpenses();
                updateDashboard();
            }
        }

        // Setup sidebar
        function setupSidebar() {
            const sidebarItems = [
                { name: 'Dashboard', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' },
                { name: 'Expenses', icon: 'M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z' },
                { name: 'Categories', icon: 'M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z' },
                { name: 'Reports', icon: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z' }
            ];
            
            const sidebarHTML = sidebarItems.map(item => `
                <div class="sidebar-item rounded-lg p-3 flex items-center space-x-3 cursor-pointer">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="${item.icon}" />
                    </svg>
                    <span>${item.name}</span>
                </div>
            `).join('');
            
            document.getElementById('sidebar').innerHTML = sidebarHTML;
        }

        // Mobile menu toggle
        document.getElementById('mobile-menu-button').addEventListener('click', function() {
            document.querySelector('.gradient-bg').classList.toggle('hidden');
        });
    