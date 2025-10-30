document.addEventListener("DOMContentLoaded", function () {
    // 🚨 جلب بيانات المبيعات المنجزة من مفتاح 'salesHistory'
    let salesHistory = JSON.parse(localStorage.getItem("salesHistory")) || [];

    // 🔑 جلب العناصر
    const invoicesList = document.getElementById("invoices-list");
    const searchInput = document.getElementById("search-invoice");
    const invoiceModal = document.getElementById("invoiceModal");
    const closeModalButton = document.getElementById("closeModal");

    // 🚀 **1. دالة عرض قائمة الفواتير**
    function displayInvoices(invoicesToDisplay = salesHistory) {
        invoicesList.innerHTML = "";

        if (invoicesToDisplay.length === 0) {
            invoicesList.innerHTML = '<tr><td colspan="6">🚫 لا توجد فواتير مبيعات مسجلة بعد.</td></tr>';
            return;
        }

        // عرض الفواتير بترتيب عكسي (الأحدث أولاً)
        invoicesToDisplay.slice().reverse().forEach((invoice) => {
            const row = document.createElement("tr");
            row.innerHTML = `
                <td>${invoice.saleNumber || 'N/A'}</td>
                <td>${invoice.date || 'غير محدد'}</td>
                <td>${invoice.client || 'عميل نقدي'}</td>
                <td>${(invoice.total || 0).toFixed(2)} ج.م</td>
                <td>${invoice.paymentMethod === 'cash' ? 'نقداً' : 'فيزا'}</td>
                <td>
                    <button class="view-btn" data-salenumber="${invoice.saleNumber}">📄 عرض</button>
                </td>
            `;
            invoicesList.appendChild(row);
        });

        // 🔗 ربط زر "عرض"
        document.querySelectorAll(".view-btn").forEach(button => {
            button.addEventListener("click", function () {
                const saleNumber = parseInt(this.getAttribute("data-salenumber"));
                const invoice = salesHistory.find(inv => inv.saleNumber === saleNumber);
                if (invoice) {
                    showInvoiceModal(invoice);
                } else {
                    alert("❌ لم يتم العثور على تفاصيل الفاتورة.");
                }
            });
        });
    }

    // 🔍 **2. دالة البحث والتصفية**
    function filterInvoices() {
        const query = searchInput.value.toLowerCase().trim();
        const filteredInvoices = salesHistory.filter(invoice => {
            const client = (invoice.client || 'عميل نقدي').toLowerCase();
            const saleNumber = (invoice.saleNumber || '').toString();

            return saleNumber.includes(query) || client.includes(query);
        });
        displayInvoices(filteredInvoices);
    }
    searchInput.addEventListener("input", filterInvoices);

    // 📄 **3. دالة عرض تفاصيل الفاتورة (Modal)**
    function showInvoiceModal(invoice) {
        document.getElementById("modal-client-name").textContent = invoice.client || 'عميل نقدي';
        document.getElementById("modal-invoice-number").textContent = invoice.saleNumber;
        document.getElementById("modal-invoice-date").textContent = invoice.date;
        document.getElementById("modal-payment-method").textContent = (invoice.paymentMethod === 'cash' ? 'نقداً' : 'بطاقة فيزا');
        
        document.getElementById("modal-sub-total").textContent = (invoice.subTotal || 0).toFixed(2);
        document.getElementById("modal-tax").textContent = (invoice.tax || 0).toFixed(2);
        document.getElementById("modal-final-total").textContent = (invoice.total || 0).toFixed(2);
        document.getElementById("modal-paid-amount").textContent = (invoice.paid || 0).toFixed(2);
        document.getElementById("modal-change-amount").textContent = (invoice.change || 0).toFixed(2);
        
        const modalItemsList = document.getElementById("modal-invoice-items");
        modalItemsList.innerHTML = "";

        // عرض بنود الفاتورة
        (invoice.items || []).forEach(item => {
            const row = document.createElement("tr");
            const itemTotal = item.quantity * item.price;
            row.innerHTML = `
                <td>${item.name}</td>
                <td>${item.quantity}</td>
                <td>${(item.price || 0).toFixed(2)} ج.م</td>
                <td>${itemTotal.toFixed(2)} ج.م</td>
            `;
            modalItemsList.appendChild(row);
        });

        invoiceModal.style.display = "block";
    }
    
    // ✖️ **4. وظائف إغلاق الـ Modal**
    closeModalButton.onclick = function() {
        invoiceModal.style.display = "none";
    }

    window.onclick = function(event) {
        if (event.target == invoiceModal) {
            invoiceModal.style.display = "none";
        }
    }

    // 🚀 التهيئة الأولية
    displayInvoices();
});
