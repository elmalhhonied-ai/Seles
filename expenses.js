document.addEventListener("DOMContentLoaded", function () {
    const expenseNameInput = document.getElementById("expense-name");
    const expenseAmountInput = document.getElementById("expense-amount");
    const expenseCategoryInput = document.getElementById("expense-category");
    const expenseDateInput = document.getElementById("expense-date");
    const addExpenseButton = document.getElementById("add-expense");
    const expenseList = document.getElementById("expense-list");

    function loadExpenses() {
        let expenses = JSON.parse(localStorage.getItem("expenses")) || [];
        expenseList.innerHTML = "";

        // عرض المصروفات
        expenses.forEach((expense, index) => {
            let name = expense.name || "غير متوفر";
            let amount = parseFloat(expense.amount) || 0;
            let category = expense.category || "غير مصنف";
            let date = expense.date || "غير محدد";

            let row = document.createElement("tr");
            row.innerHTML = `
                <td>${name}</td>
                <td>${amount.toFixed(2)} ج.م</td>
                <td>${category}</td>
                <td>${date}</td>
                <td><button class="delete-btn" data-index="${index}">❌</button></td>
            `;
            expenseList.appendChild(row);
        });

        // ربط زر الحذف بالـ index الصحيح
        document.querySelectorAll("#expense-list .delete-btn").forEach(button => {
            button.addEventListener("click", function () {
                let index = this.getAttribute("data-index");
                // إعادة جلب لضمان التزامن
                let expenses = JSON.parse(localStorage.getItem("expenses")) || []; 
                expenses.splice(index, 1);
                localStorage.setItem("expenses", JSON.stringify(expenses));
                alert("✅ تم حذف المصروف بنجاح!");
                loadExpenses();
            });
        });
    }

    addExpenseButton.addEventListener("click", function () {
        const name = expenseNameInput.value.trim();
        const amount = parseFloat(expenseAmountInput.value);
        const category = expenseCategoryInput.value.trim();
        const date = expenseDateInput.value;

        if (!name || isNaN(amount) || amount <= 0 || !date || !category) {
            alert("❌ يرجى إدخال جميع البيانات بشكل صحيح!");
            return;
        }
        
        // التأكد من أن حقل التاريخ ليس فارغاً بعد الإدخال
        if (date.trim() === "") {
             alert("❌ يرجى إدخال تاريخ المصروف!");
             return;
        }

        let newExpense = { name, amount, category, date };
        let expenses = JSON.parse(localStorage.getItem("expenses")) || [];
        expenses.push(newExpense);
        localStorage.setItem("expenses", JSON.stringify(expenses));

        // مسح الحقول بعد الإضافة
        expenseNameInput.value = "";
        expenseAmountInput.value = "";
        expenseCategoryInput.value = "رواتب"; // إعادة الفئة الافتراضية
        expenseDateInput.value = ""; // مسح حقل التاريخ
        
        alert("✅ تم إضافة المصروف بنجاح!");
        loadExpenses();
    });

    // 🚀 التهيئة الأولية
    loadExpenses();

    // 🔄 تحديث القائمة عند التغيير الخارجي (مثل صفحة التقارير)
    window.addEventListener("storage", function (event) {
        if (event.key === "expenses") {
            loadExpenses();
        }
    });
});
