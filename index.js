document.addEventListener("DOMContentLoaded", function () {
    
    // ⚙️ 1. دالة جلب وعرض الإعدادات
    function loadSettings() {
        // قراءة الإعدادات من localStorage (يجب أن تكون تحت مفتاح 'settings')
        const settings = JSON.parse(localStorage.getItem("settings")) || {};
        
        const storeNameEl = document.getElementById("store-name");
        const storeAddressEl = document.getElementById("store-address");

        // 🚨🚨🚨 التعديل الحاسم: قراءة الاسم والعنوان من المفاتيح الصحيحة 🚨🚨🚨
        
        // قراءة اسم المتجر: (storeName)
        const storeName = settings.storeName || "📊 نظام إدارة المبيعات";
        
        // قراءة العنوان: (storeAddress)
        // الآن سيتم قراءة "دمياط الجديده" بشكل صحيح
        const storeAddress = settings.storeAddress || settings.address || "العنوان غير محدد (يرجى إعداده من صفحة الإعدادات)";
        
        if (storeNameEl) {
            storeNameEl.textContent = storeName; 
        }

        if (storeAddressEl) {
            storeAddressEl.textContent = storeAddress;
        }
    }

    // 🚀 2. استدعاء دالة الإعدادات عند تحميل الصفحة
    loadSettings();
    
    // 🔗 3. منطق التنقل
    document.querySelectorAll(".menu-item").forEach(item => {
        item.addEventListener("click", function () {
            const pageName = this.getAttribute("data-page");
            
            if (pageName) { 
                window.location.href = pageName + ".html";
            } 
        });
    });
});
