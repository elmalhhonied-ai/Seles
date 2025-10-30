document.addEventListener("DOMContentLoaded", function () {
    let currentInvoice = []; // قائمة المنتجات المؤقتة في الفاتورة

    const productNameInput = document.getElementById("product-name");
    const productBarcodeInput = document.getElementById("product-barcode"); 
    const purchasePriceInput = document.getElementById("purchase-price");
    const salePriceInput = document.getElementById("sale-price");
    const purchaseQuantityInput = document.getElementById("product-quantity");
    const purchaseCategoryInput = document.getElementById("product-category");
    const supplierSelect = document.getElementById("supplier-select");

    const addToInvoiceButton = document.getElementById("add-to-invoice");
    const saveInvoiceButton = document.getElementById("save-invoice");

    const invoiceList = document.getElementById("invoice-list");
    const invoiceHistory = document.getElementById("invoice-history");
    
    // لإنشاء رقم فاتورة فريد
    function getNextInvoiceNumber() {
        let invoices = JSON.parse(localStorage.getItem("invoices")) || [];
        return invoices.length > 0 ? Math.max(...invoices.map(inv => inv.invoiceNumber)) + 1 : 1001;
    }


    // ✅ تحميل الموردين من localStorage وإضافتهم إلى القائمة المنسدلة
    function loadSuppliers() {
        let suppliers = JSON.parse(localStorage.getItem("suppliers")) || [];
        supplierSelect.innerHTML = '<option value="">🔽 اختر المورد</option>'; 

        if (suppliers.length === 0) {
            supplierSelect.innerHTML += '<option value="مورد غير محدد">مورد غير محدد</option>';
        }

        suppliers.forEach(supplier => {
            let option = document.createElement("option");
            option.value = supplier.name; 
            option.textContent = supplier.name;
            supplierSelect.appendChild(option);
        });
    }

    // 🔄 **تحديث جدول الفاتورة المؤقتة**
    function updateInvoiceTable() {
        invoiceList.innerHTML = "";
        let totalInvoiceCost = 0; 

        currentInvoice.forEach((product, index) => {
            const subTotal = product.purchasePrice * product.quantity;
            totalInvoiceCost += subTotal; 
            
            let row = document.createElement("tr");
            row.innerHTML = `
                <td>${product.name}</td>
                <td>${product.barcode}</td> 
                <td>${parseFloat(product.purchasePrice).toFixed(2)}</td>
                <td>${parseFloat(product.salePrice).toFixed(2)}</td>
                <td>${product.quantity}</td>
                <td>${subTotal.toFixed(2)}</td> 
                <td>${product.category}</td>
                <td><button class="delete-btn" onclick="removeItem(${index})">❌ حذف</button></td>
            `;
            invoiceList.appendChild(row);
        });
        
        // 🚨 عرض الإجمالي الكلي: colspan="5" للنص، ثم عمود للإجمالي، ثم colspan="2" فارغ
        if (currentInvoice.length > 0) {
            invoiceList.innerHTML += `
                <tr style="background: var(--gold); color: #111; font-weight: bold;">
                    <td colspan="5" style="text-align: right; background: var(--gold); color: #111; padding-right: 15px;">**إجمالي الفاتورة الكلي:**</td>
                    <td style="background: var(--gold); color: #111;">${totalInvoiceCost.toFixed(2)}</td>
                    <td colspan="2" style="background: var(--gold); color: #111;"></td>
                </tr>
            `;
        }
        
        saveInvoiceButton.style.display = currentInvoice.length > 0 ? 'block' : 'none';
    }
    
    // 🗑️ **حذف منتج من الفاتورة المؤقتة (متاحة عالمياً)**
    window.removeItem = function (index) {
        currentInvoice.splice(index, 1);
        updateInvoiceTable();
    }


    // ➕ **إضافة منتج إلى الفاتورة المؤقتة**
    addToInvoiceButton.addEventListener("click", function () {
        const name = productNameInput.value.trim();
        const barcode = productBarcodeInput.value.trim();
        const purchasePrice = parseFloat(purchasePriceInput.value);
        const salePrice = parseFloat(salePriceInput.value);
        const quantity = parseInt(purchaseQuantityInput.value);
        const category = purchaseCategoryInput.value.trim();
        const supplier = supplierSelect.value;
        
        if (!supplier) {
            alert("⚠️ يرجى اختيار المورد أولاً.");
            return;
        }

        if (!name || !barcode || isNaN(barcode) || barcode <= 0 || isNaN(purchasePrice) || isNaN(salePrice) || isNaN(quantity) || purchasePrice < 0 || salePrice <= 0 || quantity <= 0 || !category) {
            alert("❌ يرجى إدخال جميع البيانات بشكل صحيح! (تأكد أن الباركود أرقام صحيحة وغير صفرية، والأسعار والكمية موجبة).");
            return;
        }

        const product = { name, barcode, purchasePrice, salePrice, quantity, category, supplier };
        currentInvoice.push(product);

        productNameInput.value = '';
        productBarcodeInput.value = ''; 
        purchasePriceInput.value = '';
        salePriceInput.value = '';
        purchaseQuantityInput.value = '';
        purchaseCategoryInput.value = '';

        updateInvoiceTable();
    });

    // 💾 **حفظ الفاتورة النهائية**
    saveInvoiceButton.addEventListener("click", function () {
        if (currentInvoice.length === 0) {
            alert("⚠️ الفاتورة فارغة ولا يمكن حفظها.");
            return;
        }
        
        const selectedSupplier = supplierSelect.value;
        if (!selectedSupplier) {
             alert("⚠️ يرجى اختيار المورد قبل حفظ الفاتورة.");
            return;
        }

        let invoices = JSON.parse(localStorage.getItem("invoices")) || [];
        const invoiceNumber = getNextInvoiceNumber();
        const date = new Date().toLocaleDateString("ar-EG");
        
        const totalInvoiceCost = currentInvoice.reduce((sum, item) => sum + (item.purchasePrice * item.quantity), 0);

        const newInvoice = {
            invoiceNumber: invoiceNumber,
            supplier: selectedSupplier,
            date: date,
            products: currentInvoice,
            totalCost: totalInvoiceCost
        };

        // تحديث المخزون (Inventory)
        let inventory = JSON.parse(localStorage.getItem("inventory")) || [];
        
        currentInvoice.forEach(item => {
            let existingProductIndex = inventory.findIndex(p => p.barcode === item.barcode);

            if (existingProductIndex !== -1) {
                // تحديث المنتج الموجود
                inventory[existingProductIndex].quantity += item.quantity;
                inventory[existingProductIndex].costPrice = item.purchasePrice; 
                inventory[existingProductIndex].salePrice = item.salePrice;     
            } else {
                // إضافة منتج جديد
                inventory.push({ 
                    name: item.name, 
                    barcode: item.barcode, 
                    costPrice: item.purchasePrice,
                    salePrice: item.salePrice,
                    quantity: item.quantity
                });
            }
        });
        
        localStorage.setItem("inventory", JSON.stringify(inventory)); 
        
        // حفظ الفاتورة
        invoices.push(newInvoice);
        localStorage.setItem("invoices", JSON.stringify(invoices));

        currentInvoice = [];
        updateInvoiceTable();
        loadInvoices();
        alert(`✅ تم حفظ الفاتورة رقم ${invoiceNumber} بنجاح! وتم تحديث المخزون.`);
    });

    // ✅ تحميل الفواتير المحفوظة
    function loadInvoices() {
        let invoices = JSON.parse(localStorage.getItem("invoices")) || [];
        invoiceHistory.innerHTML = "";

        invoices.forEach(invoice => {
            let row = document.createElement("tr");
            row.innerHTML = `
                <td>${invoice.invoiceNumber}</td>
                <td>${invoice.supplier}</td>
                <td>${invoice.date}</td>
                <td>
                    <button class="view-btn" onclick="viewInvoiceDetails(${invoice.invoiceNumber})">👀 عرض</button>
                </td>
            `;
            invoiceHistory.appendChild(row);
        });
    }

    // 👀 **عرض تفاصيل الفاتورة (متاحة عالمياً)**
    window.viewInvoiceDetails = function (invoiceId) {
        let invoices = JSON.parse(localStorage.getItem("invoices")) || [];
        let invoice = invoices.find(inv => inv.invoiceNumber == invoiceId);
        
        if (invoice) {
            let productDetails = invoice.products.map(p => 
                `- ${p.name} (بار كود: ${p.barcode}, الكمية: ${p.quantity}, الإجمالي: ${(p.purchasePrice * p.quantity).toFixed(2)})`
            ).join("\n");
            
            let message = 
                `📜 تفاصيل الفاتورة رقم ${invoice.invoiceNumber}\n` +
                `---------------------------------\n` +
                `🏢 المورد: ${invoice.supplier}\n` +
                `📅 التاريخ: ${invoice.date}\n` +
                `💵 التكلفة الكلية للفاتورة: ${invoice.totalCost ? invoice.totalCost.toFixed(2) : 'غير متوفر'}\n` + 
                `📦 المنتجات:\n${productDetails}`;
            
            alert(message);
        }
    }

    // ✅ استدعاء الدوال عند فتح الصفحة
    loadSuppliers();
    loadInvoices();
    updateInvoiceTable(); 
});
