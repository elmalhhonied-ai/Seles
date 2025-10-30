document.addEventListener("DOMContentLoaded", function () {
    
    let allProducts = []; 
    let products = []; 
    let cart = []; 

    // 🔑 جلب العناصر
    const productList = document.getElementById("product-list");
    const cartList = document.getElementById("cart-list");
    const subTotalEl = document.getElementById("sub-total-el"); 
    const taxEl = document.getElementById("tax-el");           
    const totalPriceEl = document.getElementById("total-price");
    const goToPaymentBtn = document.getElementById("go-to-payment");
    const barcodeInput = document.getElementById("barcode-input");
    const searchInput = document.getElementById("search-input"); 
    
    // ⚙️ التعديل الحاسم: جلب الإعدادات ومعدل الضريبة ديناميكياً
    const settings = JSON.parse(localStorage.getItem("settings")) || {};
    // تحويل معدل الضريبة من نسبة مئوية إلى كسر عشري (مثال: 14% تصبح 0.14)
    const TAX_RATE = parseFloat(settings.taxRate) / 100 || 0.0; 

    // 🔑 ربط حقل البحث
    if (searchInput) {
        searchInput.addEventListener("input", filterProducts);
    }
    
    // 🚨🚨🚨 التعديل الحاسم: معالج ضغط المفتاح (keydown) 🚨🚨🚨
    if (barcodeInput) {
        barcodeInput.addEventListener("keydown", function (e) {
            // 🔑 التحقق من أن المفتاح المضغوط هو Enter (الكود 13)
            if (e.key === 'Enter' || e.keyCode === 13) {
                e.preventDefault(); // منع إرسال النموذج الافتراضي
                const barcode = barcodeInput.value.trim();
                if (barcode) {
                    const product = allProducts.find(p => p.barcode === barcode);
                    if (product) {
                        addItemToCart(product);
                    } else {
                        alert("❌ المنتج غير موجود في المخزون بهذا الباركود.");
                    }
                    barcodeInput.value = ''; // مسح حقل الباركود بعد الإضافة أو الفشل
                }
            }
        });
    }

    // 🛒 دالة تحديث السلة والملخص
    function updateCartSummary() {
        cartList.innerHTML = "";
        
        let subTotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        
        // 🚨 التعديل: حساب الضريبة باستخدام TAX_RATE
        let taxAmount = subTotal * TAX_RATE; 
        let total = subTotal + taxAmount;
        
        cart.forEach((item, index) => {
            const itemTotal = item.price * item.quantity;
            const row = document.createElement("tr");
            row.innerHTML = `
                <td>${item.name}</td>
                <td>${item.barcode}</td>
                <td>${parseFloat(item.price).toFixed(2)} ج.م</td>
                <td><input type="number" min="1" value="${item.quantity}" class="quantity-input" data-index="${index}"></td>
                <td>${itemTotal.toFixed(2)} ج.م</td>
                <td><button class="remove-btn" data-index="${index}">❌</button></td>
            `;
            cartList.appendChild(row);
        });

        subTotalEl.textContent = subTotal.toFixed(2);
        taxEl.textContent = taxAmount.toFixed(2);
        totalPriceEl.textContent = total.toFixed(2);

        // 💾 التعديل: حفظ قيمة الضريبة (مهمة لصفحة الدفع)
        localStorage.setItem("currentCart", JSON.stringify(cart));
        localStorage.setItem("currentSubTotal", subTotal.toFixed(2));
        localStorage.setItem("currentTax", taxAmount.toFixed(2)); // ✅ هذا هو السطر المهم
        localStorage.setItem("currentTotal", total.toFixed(2));
        localStorage.setItem("pendingInventoryUpdate", JSON.stringify(allProducts)); 

        // 🔗 ربط الأحداث
        bindCartEvents();
    }

    // ➕ دالة إضافة منتج للسلة
    function addItemToCart(product) {
        const existingItem = cart.find(item => item.barcode === product.barcode);
        
        // الكمية المتوفرة في المخزون المؤقت
        const inventoryProduct = allProducts.find(p => p.barcode === product.barcode);
        const availableQuantity = Number(inventoryProduct.quantity) || 0;

        if (existingItem) {
            if (availableQuantity > 0) {
                existingItem.quantity += 1;
            } else {
                alert("❌ الكمية المطلوبة غير متوفرة في المخزون!");
                return;
            }
        } else {
            if (availableQuantity > 0) {
                cart.push({
                    name: product.name,
                    barcode: product.barcode,
                    price: product.salePrice,
                    quantity: 1,
                    inventoryIndex: allProducts.findIndex(p => p.barcode === product.barcode)
                });
            } else {
                 alert("❌ هذا المنتج غير متوفر في المخزون حالياً.");
                 return;
            }
        }

        // تحديث كمية المنتج في المخزون المؤقت (تقليلها بواحد)
        if (inventoryProduct) {
            inventoryProduct.quantity -= 1;
        }

        updateCartSummary();
        filterProducts(); // لتحديث عرض الكمية في قائمة المنتجات
    }

    // 🔗 ربط أحداث تعديل الكمية وحذف المنتج
    function bindCartEvents() {
        // تعديل الكمية
        document.querySelectorAll(".quantity-input").forEach(input => {
            input.onchange = function () {
                const index = parseInt(this.getAttribute("data-index"));
                const newQuantity = parseInt(this.value);
                const item = cart[index];
                
                if (newQuantity < 1 || isNaN(newQuantity)) {
                    this.value = item.quantity;
                    return;
                }

                // حساب الفرق في الكمية
                const quantityDifference = newQuantity - item.quantity;

                const inventoryProduct = allProducts.find(p => p.barcode === item.barcode);
                
                if (inventoryProduct) {
                    if (inventoryProduct.quantity - quantityDifference < 0) {
                        alert("❌ الكمية المطلوبة غير متوفرة في المخزون!");
                        this.value = item.quantity; // العودة للكمية السابقة
                        return;
                    }

                    // تحديث الكميات
                    inventoryProduct.quantity -= quantityDifference;
                    item.quantity = newQuantity;
                }

                updateCartSummary();
                filterProducts(); // لتحديث عرض الكمية في قائمة المنتجات
            };
        });

        // حذف المنتج
        document.querySelectorAll(".remove-btn").forEach(button => {
            button.onclick = function () {
                const index = parseInt(this.getAttribute("data-index"));
                const itemToRemove = cart[index];
                
                // إعادة الكمية إلى المخزون المؤقت
                const inventoryProduct = allProducts.find(p => p.barcode === itemToRemove.barcode);
                if (inventoryProduct) {
                    inventoryProduct.quantity += itemToRemove.quantity;
                }
                
                cart.splice(index, 1);
                updateCartSummary();
                filterProducts(); // لتحديث عرض الكمية في قائمة المنتجات
            };
        });
    }

    // 🔍 دالة عرض وتصفية المنتجات
    function filterProducts() {
        const query = searchInput.value.toLowerCase().trim();
        const filteredProducts = allProducts.filter(product => {
            return product.name.toLowerCase().includes(query) || 
                   product.barcode.toString().includes(query);
        });
        displayProducts(filteredProducts);
    }
    
    // 🔍 دالة عرض المنتجات
    function displayProducts(productsToDisplay) {
        productList.innerHTML = "";
        
        if (productsToDisplay.length === 0) {
            productList.innerHTML = '<tr><td colspan="4">🚫 لا توجد منتجات مطابقة في المخزون.</td></tr>';
            return;
        }

        productsToDisplay.forEach(product => {
            const row = document.createElement("tr");
            const quantityText = product.quantity > 0 ? `${product.quantity} قطعة` : 'نفد';
            const quantityClass = product.quantity > 0 ? 'available' : 'out-of-stock';
            const buttonDisabled = product.quantity === 0 ? 'disabled' : '';
            
            row.innerHTML = `
                <td>${product.name}</td>
                <td>${product.barcode}</td>
                <td>${parseFloat(product.salePrice).toFixed(2)} ج.م</td>
                <td class="${quantityClass}">${quantityText}</td>
                <td>
                    <button class="add-to-cart-btn" data-barcode="${product.barcode}" ${buttonDisabled}>➕ إضافة</button>
                </td>
            `;
            productList.appendChild(row);
        });

        // ربط زر "الإضافة للسلة"
        document.querySelectorAll(".add-to-cart-btn").forEach(button => {
            button.onclick = function () {
                const barcode = this.getAttribute("data-barcode");
                const product = allProducts.find(p => p.barcode === barcode);
                if (product) {
                    addItemToCart(product);
                }
            };
        });
    }

    // 💸 الانتقال لصفحة الدفع
    goToPaymentBtn.addEventListener("click", function () {
        if (cart.length === 0) {
            alert("❌ لا يمكن المتابعة. السلة فارغة.");
            return;
        }
        window.location.href = "payment.html";
    });
    
    // 🔄 دالة إعادة تحميل البيانات من المخزون وتحديث السلة
    function initializeData() {
        const latestInventory = JSON.parse(localStorage.getItem("inventory")) || []; 
        const currentCart = JSON.parse(localStorage.getItem("currentCart")) || [];

        allProducts = [...latestInventory]; 
        cart = currentCart; 

        // إذا كان هناك سلة سابقة، يجب أن نقلل الكميات من المخزون
        if (cart.length > 0) {
            allProducts = allProducts.map(latestProduct => {
                const cartItem = cart.find(item => item.barcode === latestProduct.barcode);
                
                if (cartItem) {
                    const latestQuantity = Number(latestProduct.quantity) || 0;
                    const cartQuantity = Number(cartItem.quantity) || 0;
                    
                    latestProduct.quantity = latestQuantity - cartQuantity;
                    if (latestProduct.quantity < 0) latestProduct.quantity = 0;
                }
                
                return latestProduct; 
            });
            
            // حفظ المخزون المؤقت بعد خصم كميات السلة
            localStorage.setItem("pendingInventoryUpdate", JSON.stringify(allProducts));
        } else {
            localStorage.removeItem("pendingInventoryUpdate");
        }
        
        // التأكد من أن جميع الكميات أرقام صحيحة وإضافة باركود مؤقت للضرورة
        allProducts = allProducts.map(p => {
            p.quantity = Number(p.quantity) || 0;
            if (!p.barcode || p.barcode.trim() === '' || p.barcode === 'null') {
                p.barcode = 'TEMP' + Math.random().toString(36).substring(2, 9).toUpperCase();
            }
            return p;
        });

        products = [...allProducts];
        
        updateCartSummary(); 
        filterProducts();
    }


    // 🚀 التهيئة الأولية
    initializeData();
});
