document.addEventListener("DOMContentLoaded", function () {
    let suppliers = JSON.parse(localStorage.getItem("suppliers")) || [];

    const supplierNameInput = document.getElementById("supplier-name");
    const supplierPhoneInput = document.getElementById("supplier-phone");
    const supplierAddressInput = document.getElementById("supplier-address");
    const supplierCompanyInput = document.getElementById("supplier-company");
    const addSupplierBtn = document.getElementById("add-supplier");
    const suppliersList = document.getElementById("suppliers-list");

    // 📝 **عرض الموردين عند تحميل الصفحة**
    function displaySuppliers() {
        suppliersList.innerHTML = ""; // تفريغ القائمة قبل التحديث

        suppliers.forEach((supplier, index) => {
            let row = document.createElement("tr");
            row.innerHTML = `
                <td>${supplier.name}</td>
                <td>${supplier.phone}</td>
                <td>${supplier.address}</td>
                <td>${supplier.company}</td>
                <td>
                    <button class="edit-btn" data-index="${index}">✏️ تعديل</button>
                    <button class="delete-btn" data-index="${index}">🗑 حذف</button>
                </td>
            `;
            suppliersList.appendChild(row);
        });

        // ✅ **إضافة أحداث الأزرار بعد تحميل القائمة**
        document.querySelectorAll(".edit-btn").forEach(button => {
            button.addEventListener("click", function () {
                let index = this.getAttribute("data-index");
                editSupplier(index);
            });
        });

        document.querySelectorAll(".delete-btn").forEach(button => {
            button.addEventListener("click", function () {
                let index = this.getAttribute("data-index");
                deleteSupplier(index);
            });
        });
    }

    // ➕ **إضافة مورد جديد**
    addSupplierBtn.addEventListener("click", function () {
        let name = supplierNameInput.value.trim();
        let phone = supplierPhoneInput.value.trim();
        let address = supplierAddressInput.value.trim();
        let company = supplierCompanyInput.value.trim();

        if (name === "" || phone === "" || address === "" || company === "") {
            alert("❌ الرجاء ملء جميع الحقول!");
            return;
        }

        let existingSupplier = suppliers.find(supplier => supplier.phone === phone || supplier.name === name);
        if (existingSupplier) {
            alert("⚠️ المورد مسجل بالفعل!");
            return;
        }

        let newSupplier = { name, phone, address, company };
        suppliers.push(newSupplier);
        localStorage.setItem("suppliers", JSON.stringify(suppliers));

        alert(`✅ تم إضافة المورد: ${name}`);
        
        supplierNameInput.value = "";
        supplierPhoneInput.value = "";
        supplierAddressInput.value = "";
        supplierCompanyInput.value = "";

        displaySuppliers();
    });

    // ✏️ **تعديل بيانات المورد**
    function editSupplier(index) {
        let supplier = suppliers[index];

        let newName = prompt("✏️ تعديل الاسم:", supplier.name);
        let newPhone = prompt("📞 تعديل رقم الهاتف:", supplier.phone);
        let newAddress = prompt("🌍 تعديل العنوان:", supplier.address);
        let newCompany = prompt("🏢 تعديل اسم الشركة:", supplier.company);

        if (newName && newPhone && newAddress && newCompany) {
            // التحقق من أن رقم الهاتف الجديد أو الاسم الجديد غير موجود بالفعل لمورد آخر
            let duplicate = suppliers.find((s, i) => (s.phone === newPhone || s.name === newName) && i !== index);
            if (duplicate) {
                alert("⚠️ لا يمكن تحديث المورد لأن الاسم أو رقم الهاتف مستخدم بالفعل!");
                return;
            }

            suppliers[index] = { name: newName, phone: newPhone, address: newAddress, company: newCompany };
            localStorage.setItem("suppliers", JSON.stringify(suppliers));
            alert("✅ تم تحديث بيانات المورد بنجاح!");
            displaySuppliers();
        } else {
            alert("⚠️ لم يتم تحديث البيانات!");
        }
    }

    // 🗑 **حذف مورد**
    function deleteSupplier(index) {
        let confirmDelete = confirm("⚠️ هل أنت متأكد من حذف هذا المورد؟");
        if (confirmDelete) {
            suppliers.splice(index, 1);
            localStorage.setItem("suppliers", JSON.stringify(suppliers));
            displaySuppliers();
        }
    }

    displaySuppliers(); // عرض الموردين عند تحميل الصفحة
});