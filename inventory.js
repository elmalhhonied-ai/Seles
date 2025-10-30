document.addEventListener("DOMContentLoaded", function () {
    const productNameInput = document.getElementById("product-name");
    const productBarcodeInput = document.getElementById("product-barcode");
    const costPriceInput = document.getElementById("product-cost-price");
    const salePriceInput = document.getElementById("product-sale-price");
    const productQuantityInput = document.getElementById("product-quantity");
    const addProductButton = document.getElementById("add-product");
    const inventoryList = document.getElementById("inventory-list");
    
    // حقول البحث
    const searchInput = document.getElementById("search-input");
    const barcodeInput = document.getElementById("barcode-input");

    // ✅ متغيرات الـ Modal
    const editModal = document.getElementById("editModal");
    const closeModalButton = document.getElementById("closeModal");
    const saveEditButton = document.getElementById("save-edit-product");
    const editIndexInput = document.getElementById("edit-product-index");
    const editNameInput = document.getElementById("edit-product-name");
    const editBarcodeInput = document.getElementById("edit-product-barcode");
    const editCostPriceInput = document.getElementById("edit-product-cost-price");
    const editSalePriceInput = document.getElementById("edit-product-sale-price");
    const editQuantityInput = document.getElementById("edit-product-quantity");
    
    function getInventory() {
        return JSON.parse(localStorage.getItem("inventory")) || [];
    }

    function saveInventory(inventory) {
        localStorage.setItem("inventory", JSON.stringify(inventory));
    }

    // 💡 دالة إغلاق المودال مع إزالة الكلاس is-active
    function closeEditModal() {
        editModal.classList.remove("is-active");
    }

    // 🔄 **دالة تحميل وعرض المخزون**
    function loadInventory() {
        let inventory = getInventory();
        inventoryList.innerHTML = "";
        
        const searchText = searchInput.value.toLowerCase().trim();
        const barcodeText = barcodeInput.value.trim();
        
        // تصفية المخزون
        let filteredInventory = inventory.filter(product => {
            const matchesName = product.name.toLowerCase().includes(searchText);
            const matchesBarcode = barcodeText === '' || (product.barcode && product.barcode.includes(barcodeText));
            
            if (searchText && barcodeText) {
                 return matchesName && matchesBarcode;
            } else if (searchText) {
                return matchesName;
            } else if (barcodeText) {
                return matchesBarcode;
            }
            return true;
        });

        filteredInventory.forEach((product, index) => {
            // نجد الـ index الأصلي للمنتج غير المصفى، لاستخدامه في وظائف التعديل والحذف
            const originalIndex = inventory.findIndex(item => item.barcode === product.barcode);
            
            // 1. إنشاء الصف الأساسي
            let row = document.createElement("tr");
            row.classList.add('product-row');
            
            // 🚨 تحديث: ترتيب الأعمدة ليتناسب مع HTML: المنتج - الباركود - عرض - إجراء
            row.innerHTML = `
                <td>${product.name}</td>
                <td>${product.barcode || 'N/A'}</td> 
                <td>
                    <button class="details-btn" data-target="details-${originalIndex}">عرض</button>
                </td>
                <td>
                    <button class="edit-btn" onclick="editProduct(${originalIndex})">✏️ تعديل</button>
                    <button class="delete-btn" onclick="confirmDelete(${originalIndex})">🗑️ حذف</button>
                </td>
            `;
            inventoryList.appendChild(row);

            // 2. إنشاء صف التفاصيل المخفي (يتطلب colspan=4)
            let detailsRow = document.createElement("tr");
            detailsRow.classList.add('product-details-row', 'hidden-details');
            detailsRow.id = `details-${originalIndex}`;
            detailsRow.innerHTML = `
                <td colspan="4">
                    <p><strong>سعر التكلفة:</strong> ${parseFloat(product.costPrice).toFixed(2)} ج.م</p>
                    <p><strong>سعر البيع:</strong> ${parseFloat(product.salePrice).toFixed(2)} ج.م</p>
                    <p><strong>الكمية:</strong> ${product.quantity}</p>
                </td>
            `;
            inventoryList.appendChild(detailsRow);
        });

        // 3. إضافة وظيفة عرض/إخفاء التفاصيل
        document.querySelectorAll('.details-btn').forEach(button => {
            button.addEventListener('click', function() {
                const targetId = this.getAttribute('data-target');
                const detailsElement = document.getElementById(targetId);
                detailsElement.classList.toggle('hidden-details');
                
                // تغيير نص الزر
                this.textContent = detailsElement.classList.contains('hidden-details') ? 'عرض' : 'إخفاء';
            });
        });
        
        if (filteredInventory.length === 0 && (searchText || barcodeText)) {
            inventoryList.innerHTML = `<tr><td colspan="4">لا يوجد نتائج للبحث.</td></tr>`;
        }
    }
    
    // 🔑 ربط حقول البحث والتصفية
    if(searchInput) {
        searchInput.addEventListener("input", loadInventory);
    }
    if(barcodeInput) {
        barcodeInput.addEventListener("input", loadInventory);
    }
    
    // ➕ **إضافة منتج**
    addProductButton.addEventListener("click", function () {
        const name = productNameInput.value.trim();
        const barcode = productBarcodeInput.value.trim();
        const costPrice = parseFloat(costPriceInput.value);
        const salePrice = parseFloat(salePriceInput.value);
        const quantity = parseInt(productQuantityInput.value);

        // 🚨 التحقق الجديد: التأكد من أن الباركود أرقام صحيحة وموجبة
        if (isNaN(barcode) || barcode <= 0 || !barcode || !name || isNaN(costPrice) || isNaN(salePrice) || isNaN(quantity) || costPrice < 0 || salePrice <= 0 || quantity < 0) {
            alert("❌ يرجى إدخال جميع البيانات بشكل صحيح! (تأكد أن الباركود أرقام صحيحة وغير صفرية، وسعر البيع يجب أن يكون أكبر من صفر).");
            return;
        }

        let inventory = getInventory();
        
        // التحقق من تكرار الباركود
        let duplicateBarcode = inventory.find(item => item.barcode === barcode);
        if (duplicateBarcode) {
            alert("⚠️ لا يمكن إضافة المنتج! هذا الباركود مستخدم بالفعل.");
            return;
        }
        
        inventory.push({ name, barcode, costPrice, salePrice, quantity });
        saveInventory(inventory);
        alert("✅ تم إضافة المنتج بنجاح!");
        
        // تفريغ الحقول
        productNameInput.value = '';
        productBarcodeInput.value = '';
        costPriceInput.value = '';
        salePriceInput.value = '';
        productQuantityInput.value = '';
        
        loadInventory();
    });


    // ✏️ **تعديل منتج (لفتح نافذة المودال)**
    window.editProduct = function (index) {
        let inventory = getInventory();
        let product = inventory[index];
        
        // تعبئة حقول المودال
        editIndexInput.value = index; 
        editNameInput.value = product.name;
        editBarcodeInput.value = product.barcode;
        editCostPriceInput.value = product.costPrice;
        editSalePriceInput.value = product.salePrice;
        editQuantityInput.value = product.quantity;
        
        // 🚀 فتح النافذة عبر إضافة الكلاس is-active
        editModal.classList.add("is-active"); 
    }

    // 💾 **حفظ التعديلات من المودال**
    saveEditButton.addEventListener("click", function () {
        const index = parseInt(editIndexInput.value);
        const newName = editNameInput.value.trim();
        const newBarcode = editBarcodeInput.value.trim();
        const newCostPrice = parseFloat(editCostPriceInput.value);
        const newSalePrice = parseFloat(editSalePriceInput.value);
        const newQuantity = parseInt(editQuantityInput.value);

        // 🚨 التحقق الجديد: التأكد من أن الباركود أرقام صحيحة وموجبة
        if (isNaN(newBarcode) || newBarcode <= 0 || !newName || !newBarcode || isNaN(newCostPrice) || isNaN(newSalePrice) || isNaN(newQuantity) || newCostPrice < 0 || newSalePrice <= 0 || newQuantity < 0) {
            alert("❌ يرجى إدخال جميع البيانات بشكل صحيح! (تأكد أن الباركود أرقام صحيحة وغير صفرية).");
            return;
        }
        
        let inventory = getInventory();
        
        // تحقق من عدم تكرار الباركود الجديد مع منتجات أخرى
        let duplicateBarcode = inventory.find((item, i) => item.barcode === newBarcode && i !== index);
        if (duplicateBarcode) {
            alert("⚠️ لا يمكن تعديل المنتج! هذا الباركود مستخدم بالفعل لمنتج آخر.");
            return;
        }
        
        // تحديث بيانات المنتج
        inventory[index] = { 
            name: newName, 
            barcode: newBarcode,
            costPrice: newCostPrice, 
            salePrice: newSalePrice, 
            quantity: newQuantity
        };
        
        saveInventory(inventory);
        alert("✅ تم تعديل المنتج بنجاح!");
        closeEditModal(); // إغلاق المودال عبر الدالة
        loadInventory();
    });
    
    // ✖️ **وظيفة إغلاق المودال عند الضغط على زر X**
    closeModalButton.onclick = function() {
        closeEditModal();
    }
    
    // ✖️ **إغلاق المودال عند الضغط خارجها**
    window.onclick = function(event) {
        if (event.target == editModal) {
            closeEditModal();
        }
    }

    // 🗑️ **دالة حذف منتج** (بقي كما هو)
    function deleteProduct(index) {
        let inventory = getInventory();
        inventory.splice(index, 1);
        saveInventory(inventory);
        alert("✅ تم حذف المنتج بنجاح!");
        loadInventory();
    }
    
    // ❓ **تأكيد الحذف (متاحة عالمياً)**
    window.confirmDelete = function (index) {
        if (confirm("⚠️ هل أنت متأكد من حذف هذا المنتج؟ لا يمكن التراجع عن هذا الإجراء!")) {
            deleteProduct(index);
        }
    }

    loadInventory();
});
