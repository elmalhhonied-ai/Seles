document.addEventListener("DOMContentLoaded", function () {
    let customers = JSON.parse(localStorage.getItem("customers")) || [];
    
    // 🔑 جلب عناصر الإضافة
    const customerNameInput = document.getElementById("customer-name");
    const customerPhoneInput = document.getElementById("customer-phone");
    const customerEmailInput = document.getElementById("customer-email");
    const customerBarcodeInput = document.getElementById("customer-barcode"); 
    const addCustomerBtn = document.getElementById("add-customer");
    const customersList = document.getElementById("customers-list");
    
    // 🔍 حقل البحث الجديد
    const searchCustomerInput = document.getElementById("search-customer-input");

    // ✅ متغيرات الـ Modal
    const editModal = document.getElementById("editModal");
    const closeModalButton = document.getElementById("closeModal");
    const saveEditButton = document.getElementById("save-edit-customer");
    const editIndexInput = document.getElementById("edit-customer-index");
    const editNameInput = document.getElementById("edit-customer-name");
    const editPhoneInput = document.getElementById("edit-customer-phone");
    const editEmailInput = document.getElementById("edit-customer-email");
    const editBarcodeInput = document.getElementById("edit-customer-barcode");
    
    // 🔑 دالة لتوليد كود فريد (لتجنب التكرار)
    function generateUniqueCode() {
        return 'CUST' + Math.floor(1000 + Math.random() * 9000).toString();
    }
    
    // 📝 **دالة حفظ العملاء في التخزين المحلي**
    function saveCustomers() {
        localStorage.setItem("customers", JSON.stringify(customers));
    }

    // 📝 **عرض العملاء (مع دعم البحث)**
    function displayCustomers() {
        customersList.innerHTML = "";
        const searchText = searchCustomerInput.value.toLowerCase().trim();
        
        const filteredCustomers = customers.filter(customer => 
            customer.name.toLowerCase().includes(searchText) ||
            customer.phone.includes(searchText) ||
            (customer.barcode && customer.barcode.toLowerCase().includes(searchText))
        );

        if (filteredCustomers.length === 0 && searchText !== "") {
             customersList.innerHTML = `<tr><td colspan="5" style="text-align: center; color: #e74c3c; font-weight: bold;">❌ لا يوجد عملاء مطابقون لـ "${searchText}".</td></tr>`;
             return;
        }

        filteredCustomers.forEach((customer, index) => {
            // نستخدم index الأصلي من مصفوفة 'customers' لتسهيل التعديل والحذف
            const originalIndex = customers.findIndex(c => c.barcode === customer.barcode);
            
            let row = document.createElement("tr");
            // 🚨 ترتيب الخلايا الجديد: إجراء، الباركود/الكود، العنوان، رقم الهاتف، الاسم
            row.innerHTML = `
                <td>
                    <button class="edit-btn" onclick="editCustomer(${originalIndex})">✏️ تعديل</button>
                    <button class="delete-btn" onclick="deleteCustomer(${originalIndex})">🗑 حذف</button>
                </td>
                <td>${customer.barcode || 'N/A'}</td> 
                <td>${customer.email}</td>
                <td>${customer.phone}</td>
                <td>${customer.name}</td>
            `;
            customersList.appendChild(row);
        });
    }

    // ➕ **إضافة عميل جديد**
    addCustomerBtn.addEventListener("click", function () {
        const name = customerNameInput.value.trim();
        const phone = customerPhoneInput.value.trim();
        const email = customerEmailInput.value.trim();
        let barcode = customerBarcodeInput.value.trim();
        
        if (!name || !phone) {
            alert("⚠️ يرجى إدخال اسم العميل ورقم الهاتف على الأقل!");
            return;
        }

        // توليد باركود إذا لم يتم إدخاله
        if (!barcode) {
             barcode = generateUniqueCode();
        } else if (customers.some(c => c.barcode === barcode)) {
             alert("⚠️ هذا الباركود/الكود مستخدم بالفعل لعميل آخر!");
             return;
        }

        // التحقق من التكرار
        if (customers.some(c => c.phone === phone)) {
            alert("⚠️ هذا العميل مسجل بالفعل (رقم الهاتف مكرر)!");
            return;
        }

        customers.push({ name, phone, email, barcode });
        saveCustomers();
        
        // مسح الحقول
        customerNameInput.value = '';
        customerPhoneInput.value = '';
        customerEmailInput.value = '';
        customerBarcodeInput.value = '';

        alert("✅ تمت إضافة العميل بنجاح!");
        displayCustomers();
    });

    // ✏️ **فتح المودال وتعبئة البيانات**
    window.editCustomer = function (index) {
        const customer = customers[index];
        
        editIndexInput.value = index;
        editNameInput.value = customer.name;
        editPhoneInput.value = customer.phone;
        editEmailInput.value = customer.email;
        editBarcodeInput.value = customer.barcode || '';
        
        editModal.style.display = "block";
    }

    // 💾 **حفظ التعديلات من المودال**
    saveEditButton.addEventListener("click", function () {
        const index = parseInt(editIndexInput.value);
        const newName = editNameInput.value.trim();
        const newPhone = editPhoneInput.value.trim();
        const newEmail = editEmailInput.value.trim();
        const newBarcode = editBarcodeInput.value.trim();

        if (!newName || !newPhone) {
            alert("⚠️ يرجى إدخال اسم العميل ورقم الهاتف على الأقل!");
            return;
        }
        
        // التحقق من تكرار الهاتف أو الباركود
        let duplicate = customers.find((c, i) => 
            (c.phone === newPhone || c.barcode === newBarcode) && i !== index
        );
        
        if (duplicate) {
            alert("⚠️ لا يمكن تحديث العميل لأن رقم الهاتف أو الباركود مستخدم بالفعل لعميل آخر!");
            return;
        }
        
        // تحديث بيانات العميل
        customers[index] = { name: newName, phone: newPhone, email: newEmail, barcode: newBarcode };
        saveCustomers();
        
        alert("✅ تم تعديل العميل بنجاح!");
        closeEditModal(); 
        displayCustomers();
    });

    // ✖️ **دوال إغلاق المودال**
    function closeEditModal() {
        editModal.style.display = "none";
    }

    closeModalButton.onclick = function() {
        closeEditModal();
    }
    
    window.onclick = function(event) {
        if (event.target == editModal) {
            closeEditModal();
        }
    }

    // 🗑 **حذف عميل**
    window.deleteCustomer = function (index) {
        let confirmDelete = confirm(`⚠️ هل أنت متأكد من حذف العميل: ${customers[index].name}؟`);
        if (confirmDelete) {
            customers.splice(index, 1);
            saveCustomers();
            alert("✅ تم حذف العميل بنجاح!");
            displayCustomers();
        }
    }
    
    // 🔍 **ربط حقل البحث**
    searchCustomerInput.addEventListener("input", displayCustomers);

    // 🚀 التهيئة الأولية
    displayCustomers();
});
