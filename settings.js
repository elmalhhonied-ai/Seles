document.addEventListener("DOMContentLoaded", function () {
    // 🔑 جلب العناصر
    const storeNameInput = document.getElementById("store-name");
    const storeAddressInput = document.getElementById("store-address");
    const taxRateInput = document.getElementById("tax-rate");
    const saveSettingsButton = document.getElementById("save-settings");

    // 🌐 **1. دالة تحميل الإعدادات**
    function loadSettings() {
        const settings = JSON.parse(localStorage.getItem("settings")) || {};
        
        // تعيين القيم الافتراضية
        storeNameInput.value = settings.storeName || "";
        storeAddressInput.value = settings.storeAddress || "";
        // يجب أن تكون قيمة الضريبة رقمية
        taxRateInput.value = settings.taxRate !== undefined ? settings.taxRate : 0; 
    }

    // 💾 **2. دالة حفظ الإعدادات**
    function saveSettings() {
        const storeName = storeNameInput.value.trim();
        const storeAddress = storeAddressInput.value.trim();
        let taxRate = parseFloat(taxRateInput.value);

        // التحقق من صحة معدل الضريبة
        if (isNaN(taxRate) || taxRate < 0 || taxRate > 100) {
            alert("❌ يرجى إدخال معدل ضريبة صحيح بين 0 و 100.");
            taxRateInput.focus();
            return;
        }

        const newSettings = {
            storeName: storeName,
            storeAddress: storeAddress,
            taxRate: taxRate.toFixed(2) // حفظها كرقم عشري بدقة
        };

        localStorage.setItem("settings", JSON.stringify(newSettings));
        alert("✅ تم حفظ الإعدادات بنجاح!");
    }

    // 🔗 ربط زر الحفظ بالدالة
    saveSettingsButton.addEventListener("click", saveSettings);

    // 🚀 التهيئة الأولية: تحميل الإعدادات عند فتح الصفحة
    loadSettings();
});
