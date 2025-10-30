document.addEventListener("DOMContentLoaded", function () {
    console.log("📜 تحميل التقارير...");
    loadPurchases(); // 🚨 الدالة التي تم إصلاحها
    loadSales();
    loadExpenses();
    loadProfitReport(); 

    // تحديث التقارير تلقائيًا عند تعديل البيانات في localStorage
    window.addEventListener("storage", function (event) {
        if (["invoices", "salesHistory", "expenses", "inventory"].includes(event.key)) { 
            console.log("🔄 تحديث التقارير بسبب تغيير في:", event.key);
            loadPurchases();
            loadSales();
            loadExpenses();
            loadProfitReport();
        }
    });
});

// ✅ دالة البحث في الجداول (كما هي)
function searchTable(tableId, query) {
    let table = document.getElementById(tableId);
    let rows = table.querySelectorAll("tbody tr");
    const searchText = query.toLowerCase().trim();

    rows.forEach(row => {
        let text = row.textContent.toLowerCase();
        if (text.includes(searchText)) {
            row.style.display = "";
        } else {
            row.style.display = "none";
        }
    });
}

// 🛒 🚨🚨 (تم إصلاح هذه الدالة) 🚨🚨
// تحميل بيانات المشتريات (Invoices)
function loadPurchases() {
    let purchases = JSON.parse(localStorage.getItem("invoices")) || []; // 1. جلب مصفوفة الفواتير
    let purchaseList = document.getElementById("invoices-list");
    let totalQuantity = 0, totalCost = 0;

    purchaseList.innerHTML = "";

    if (purchases.length === 0) {
        purchaseList.innerHTML = "<tr><td colspan='5'>🚫 لا توجد بيانات مشتريات</td></tr>";
        return;
    }

    // 2. الدوران حول كل "فاتورة"
    purchases.forEach(invoice => {
        const supplier = invoice.supplier || "غير محدد"; // اسم المورد من الفاتورة

        // 3. التأكد من وجود منتجات داخل الفاتورة
        if (Array.isArray(invoice.products)) {
            
            // 4. الدوران حول كل "منتج" داخل الفاتورة
            invoice.products.forEach(product => {
                // 🚨 الإصلاح: قراءة 'purchasePrice' بدلاً من 'costPrice' من كائن المنتج
                let costPrice = parseFloat(product.purchasePrice) || 0; 
                let quantity = parseInt(product.quantity) || 0;
                let totalItemCost = costPrice * quantity;
                
                totalQuantity += quantity;
                totalCost += totalItemCost;

                let row = `<tr>
                    <td>${product.name || "غير متوفر"}</td>
                    <td>${costPrice.toFixed(2)} ج.م</td>
                    <td>${quantity}</td>
                    <td>${totalItemCost.toFixed(2)} ج.م</td>
                    <td>${supplier}</td>
                </tr>`;
                purchaseList.innerHTML += row;
            });
        }
    });

    document.getElementById("total-invoices-quantity").textContent = totalQuantity;
    document.getElementById("total-invoices-price").textContent = totalCost.toFixed(2) + " ج.م";
}
// 🚨🚨 (نهاية الدالة المُصلحة) 🚨🚨


// 🛍️ تحميل بيانات المبيعات (Sales)
function loadSales() {
    let salesReports = JSON.parse(localStorage.getItem("salesHistory")) || [];
    let salesList = document.getElementById("sales-list");
    let totalQuantity = 0, totalRevenue = 0;

    salesList.innerHTML = "";
    let salesSummary = {}; // لتجميع المبيعات حسب المنتج

    if (salesReports.length === 0) {
        salesList.innerHTML = "<tr><td colspan='3'>🚫 لا توجد بيانات مبيعات</td></tr>";
        return;
    }

    salesReports.forEach(report => {
        if (Array.isArray(report.items)) {
            report.items.forEach(item => {
                let name = item.name;
                let price = parseFloat(item.salePrice) || parseFloat(item.price) || 0;
                let quantity = parseInt(item.quantity) || 0;
                let totalItemPrice = price * quantity;
                
                if (salesSummary[name]) {
                    salesSummary[name].quantity += quantity;
                    salesSummary[name].revenue += totalItemPrice;
                } else {
                    salesSummary[name] = { quantity, revenue: totalItemPrice };
                }

                totalQuantity += quantity;
                totalRevenue += totalItemPrice;
            });
        }
    });

    for (const name in salesSummary) {
        let summary = salesSummary[name];
        let row = `<tr>
            <td>${name}</td>
            <td>${(summary.revenue / summary.quantity).toFixed(2)} ج.م</td>
            <td>${summary.quantity}</td>
        </tr>`;
        salesList.innerHTML += row;
    }

    document.getElementById("total-sales-quantity").textContent = totalQuantity;
    document.getElementById("total-sales-price").textContent = totalRevenue.toFixed(2) + " ج.م";
}

// 💸 تحميل بيانات المصروفات (Expenses)
function loadExpenses() {
    let expenses = JSON.parse(localStorage.getItem("expenses")) || [];
    let expensesList = document.getElementById("expenses-list");
    let totalExpenses = 0;

    expensesList.innerHTML = "";

    if (expenses.length === 0) {
        expensesList.innerHTML = "<tr><td colspan='4'>🚫 لا توجد بيانات مصروفات</td></tr>";
        return;
    }

    expenses.forEach(expense => {
        let amount = parseFloat(expense.amount) || 0;
        totalExpenses += amount;

        let row = `<tr>
            <td>${expense.name || "غير متوفر"}</td>
            <td>${amount.toFixed(2)} ج.م</td>
            <td>${expense.category || "غير محدد"}</td>
            <td>${expense.date || "غير متوفر"}</td>
        </tr>`;
        expensesList.innerHTML += row;
    });

    document.getElementById("total-expenses").textContent = totalExpenses.toFixed(2) + " ج.م";
}


// 💰 دالة تحميل وعرض تقرير الأرباح (كما هي)
function loadProfitReport() {
    let salesReports = JSON.parse(localStorage.getItem("salesHistory")) || [];
    let totalSalesRevenue = 0;
    let totalCostOfGoodsSold = 0; 
    
    let inventory = JSON.parse(localStorage.getItem("inventory")) || [];
    const costMap = new Map(inventory.map(p => [p.barcode, parseFloat(p.costPrice) || 0]));

    salesReports.forEach(report => {
        if (Array.isArray(report.items)) {
            report.items.forEach(item => {
                let salePrice = parseFloat(item.salePrice) || parseFloat(item.price) || 0;
                let quantity = parseInt(item.quantity) || 0;
                let itemBarcode = item.barcode;
                
                let costPrice = costMap.get(itemBarcode) || 0;
                
                totalSalesRevenue += salePrice * quantity;
                totalCostOfGoodsSold += costPrice * quantity;
            });
        }
    });

    let expenses = JSON.parse(localStorage.getItem("expenses")) || [];
    let totalOperatingExpenses = expenses.reduce((sum, expense) => sum + (parseFloat(expense.amount) || 0), 0);

    const grossProfit = totalSalesRevenue - totalCostOfGoodsSold;
    const netProfit = grossProfit - totalOperatingExpenses;
    
    document.getElementById("gross-revenue").textContent = totalSalesRevenue.toFixed(2) + " ج.م";
    document.getElementById("cost-of-goods-sold").textContent = totalCostOfGoodsSold.toFixed(2) + " ج.م";
    document.getElementById("total-expenses-profit").textContent = totalOperatingExpenses.toFixed(2) + " ج.م";
    
    document.getElementById("gross-profit-amount").textContent = grossProfit.toFixed(2) + " ج.م";
    document.getElementById("net-profit-amount").textContent = netProfit.toFixed(2) + " ج.م";
    
    const netProfitEl = document.getElementById("net-profit-amount");
    if (netProfitEl) {
        if (netProfit > 0) {
            netProfitEl.style.color = '#2ecc71'; 
        } else if (netProfit < 0) {
            netProfitEl.style.color = '#e74c3c'; 
        } else {
            netProfitEl.style.color = '#FFD700';
        }
    }
}
