document.addEventListener("DOMContentLoaded", function () {
    // 🚨 جلب البيانات المحفوظة من صفحة البيع (sales.js)
    let cart = JSON.parse(localStorage.getItem("currentCart")) || [];
    let pendingInventoryUpdate = JSON.parse(localStorage.getItem("pendingInventoryUpdate")) || [];
    let totalAmount = parseFloat(localStorage.getItem("currentTotal")) || 0;
    let subTotal = parseFloat(localStorage.getItem("currentSubTotal")) || 0;
    let tax = parseFloat(localStorage.getItem("currentTax")) || 0;

    let customers = JSON.parse(localStorage.getItem("customers")) || [];

    const orderDetails = document.getElementById("order-details");
    const totalAmountEl = document.getElementById("total-amount");
    const subTotalEl = document.getElementById("sub-total-el"); 
    const taxEl = document.getElementById("tax-el");           
    const paidAmountEl = document.getElementById("paid-amount");
    const remainingAmountEl = document.getElementById("remaining-amount");
    const confirmPaymentBtn = document.getElementById("confirm-payment");

    const searchClientInput = document.getElementById("search-client");
    const addClientBtn = document.getElementById("add-client");
    const selectedClientEl = document.getElementById("selected-client");
    const clientSuggestions = document.getElementById("client-suggestions");

    let selectedClient = null;

    // ⛔️ التحقق من وجود بيانات للبيع قبل المتابعة
    if (cart.length === 0) {
        alert("⚠️ لا توجد طلبات معلقة للدفع. سيتم العودة لصفحة البيع.");
        window.location.href = "sales.html";
        return;
    }

    // 🛒 **عرض الطلب في الفاتورة**
    function displayOrder() {
        orderDetails.innerHTML = "";
        
        cart.forEach(item => {
            const itemSubTotal = (parseFloat(item.price) * item.quantity).toFixed(2);
            
            let row = document.createElement("tr");
            row.innerHTML = `
                <td>${item.name}</td>
                <td>${item.barcode}</td> <td>${parseFloat(item.price).toFixed(2)}</td>
                <td>${item.quantity}</td>
                <td>${itemSubTotal}</td> `;
            orderDetails.appendChild(row);
        });
        
        // عرض الإجماليات
        subTotalEl.textContent = subTotal.toFixed(2);
        taxEl.textContent = tax.toFixed(2);
        totalAmountEl.textContent = totalAmount.toFixed(2);
    }
    
    // 💰 تحديث المتبقي/المسترد
    paidAmountEl.addEventListener("input", function () {
        let paidAmount = parseFloat(paidAmountEl.value) || 0;
        // المبلغ المتبقي (سالب إذا كان مسترد)
        let remaining = paidAmount - totalAmount; 
        remainingAmountEl.textContent = `${remaining.toFixed(2)} ج.م`;
        remainingAmountEl.style.color = remaining >= 0 ? '#4CAF50' : '#FFD700'; // أخضر للمتبقي، ذهبي للمسترد
    });
    
    // 🔍 **إظهار اقتراحات العملاء عند البحث**
    searchClientInput.addEventListener("input", function () {
        let searchValue = searchClientInput.value.trim().toLowerCase();
        clientSuggestions.innerHTML = ""; // تفريغ القائمة عند كل إدخال جديد
        addClientBtn.style.display = "none"; // إخفاء زر الإضافة مبدئياً

        if (searchValue === "") {
            clientSuggestions.style.display = "none";
            selectedClient = null;
            selectedClientEl.textContent = "لم يتم التحديد";
            return;
        }

        let matchingClients = customers.filter(client => client.name.toLowerCase().includes(searchValue));

        if (matchingClients.length > 0) {
            matchingClients.forEach(client => {
                let li = document.createElement("li");
                li.textContent = client.name;
                li.addEventListener("click", function () {
                    selectedClient = client;
                    selectedClientEl.textContent = `✔️ العميل المحدد: ${client.name}`;
                    searchClientInput.value = client.name;
                    clientSuggestions.style.display = "none";
                });
                clientSuggestions.appendChild(li);
            });
            clientSuggestions.style.display = "block";
            
            // لو المستخدم بيكتب واسم العميل موجود بالظبط، نختاره
            let exactMatch = customers.find(client => client.name.toLowerCase() === searchValue);
            if(exactMatch) {
                selectedClient = exactMatch;
                selectedClientEl.textContent = `✔️ العميل المحدد: ${exactMatch.name}`;
            }

        } else {
            clientSuggestions.style.display = "none";
            selectedClient = null;
            selectedClientEl.textContent = "⚠️ لم يتم العثور على العميل";
            addClientBtn.style.display = "inline-block"; // إظهار زر الإضافة
        }
    });

    // ➕ **إضافة عميل جديد**
    addClientBtn.addEventListener("click", function () {
        let newClientName = searchClientInput.value.trim();
        if (newClientName === "") {
            alert("❌ الرجاء إدخال اسم العميل!");
            return;
        }

        // التأكد من عدم وجود عميل بنفس الاسم قبل الإضافة
        let existingClient = customers.find(client => client.name === newClientName);
        if (!existingClient) {
            let newClient = { name: newClientName };
            customers.push(newClient);
            localStorage.setItem("customers", JSON.stringify(customers));
            alert(`✅ تم إضافة العميل: ${newClientName}`);
        }

        selectedClient = { name: newClientName };
        selectedClientEl.textContent = `✔️ العميل المحدد: ${newClientName}`;
        searchClientInput.value = newClientName; // إبقاء الاسم في الحقل
        addClientBtn.style.display = "none";
        clientSuggestions.style.display = "none";
    });
    // ✅ **إتمام الدفع (منطق حفظ المخزون وسجل المبيعات)**
    confirmPaymentBtn.addEventListener("click", function () {
        let paid = parseFloat(paidAmountEl.value) || 0;

        if (paid < totalAmount) {
            alert("❌ المبلغ المدفوع غير كافٍ لإتمام عملية البيع!");
            return;
        }

        // ⚠️ إذا لم يتم اختيار عميل، سيتم تسجيل البيع باسم "عميل نقدي"
        const clientName = selectedClient ? selectedClient.name : "عميل نقدي";
        
        // 1. تحديث المخزون نهائياً (باستخدام البيانات المؤجلة)
        localStorage.setItem("inventory", JSON.stringify(pendingInventoryUpdate));

        // 2. حفظ عملية البيع في سجل المبيعات (نستخدم 'salesHistory' بدلاً من 'payments')
        let salesHistory = JSON.parse(localStorage.getItem("salesHistory")) || [];
        const saleNumber = salesHistory.length > 0 ? Math.max(...salesHistory.map(s => s.saleNumber)) + 1 : 101;
        
        const paymentMethod = document.querySelector('input[name="payment-method"]:checked').value;

        const saleRecord = {
            saleNumber: saleNumber,
            date: new Date().toLocaleDateString("ar-EG"),
            client: clientName,
            paymentMethod: paymentMethod, 
            subTotal: subTotal,
            tax: tax,
            total: totalAmount,
            paid: paid,
            change: paid - totalAmount,
            items: cart
        };

        salesHistory.push(saleRecord);
        localStorage.setItem("salesHistory", JSON.stringify(salesHistory));

        // 3. مسح البيانات المؤقتة والعودة لصفحة البيع
        localStorage.removeItem("currentCart");
        localStorage.removeItem("pendingInventoryUpdate");
        localStorage.removeItem("currentTotal");
        localStorage.removeItem("currentSubTotal");
        localStorage.removeItem("currentTax");

        alert(`✅ تم إتمام الدفع بنجاح! رقم الفاتورة: ${saleNumber}.`);
        window.location.href = "sales.html"; // العودة لصفحة البيع لبدء عملية جديدة
    });

    // 🚀 التهيئة الأولية
    displayOrder(); 
    // تحديث المبلغ المتبقي عند تحميل الصفحة لأول مرة
    paidAmountEl.dispatchEvent(new Event('input')); 
});
