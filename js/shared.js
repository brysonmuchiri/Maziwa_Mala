// =========================================
// 1. Initialize Supabase Client (if keys are set in data.js)
// =========================================
let supabaseClient = null;
if (
    typeof window.supabase !== "undefined" &&
    BUSINESS_CONFIG.supabaseUrl &&
    !BUSINESS_CONFIG.supabaseUrl.includes("YOUR_PROJECT_ID")
) {
    supabaseClient = window.supabase.createClient(
        BUSINESS_CONFIG.supabaseUrl,
        BUSINESS_CONFIG.supabaseAnonKey
    );
}

// =========================================
// 2. Security Helpers (XSS Escaping & Phone Validation)
// =========================================
function escapeHTML(str) {
    if (!str) return "";
    return String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

function isValidKenyanPhone(phone) {
    const cleaned = phone.replace(/\s+/g, "");
    return /^(\+254|254|0)[17]\d{8}$/.test(cleaned);
}

// =========================================
// 3. Shopping Cart State & UI Rendering
// =========================================
let cart = JSON.parse(localStorage.getItem("mala_cart")) || [];
let savedOrders = JSON.parse(localStorage.getItem("mala_orders")) || [];

function saveCart() {
    localStorage.setItem("mala_cart", JSON.stringify(cart));
    updateCartBadge();
}

function updateCartBadge() {
    const countEl = document.getElementById("cart-count");
    if (!countEl) return;
    const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
    countEl.textContent = totalItems;
}

function showToast(message) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    setTimeout(() => toast.classList.remove("show"), 2200);
}

function addToCart(productId) {
    const product = PRODUCTS.find(p => p.id === productId);
    if (!product) return;

    const existing = cart.find(item => item.id === productId);
    if (existing) {
        existing.qty += 1;
    } else {
        cart.push({ ...product, qty: 1 });
    }
    saveCart();
    showToast("Added " + product.name + " to cart");
}

function changeQty(productId, delta) {
    const index = cart.findIndex(item => item.id === productId);
    if (index === -1) return;

    cart[index].qty += delta;
    if (cart[index].qty <= 0) {
        cart.splice(index, 1);
    }
    saveCart();
    renderCartPage();
}

function createProductCardHTML(p) {
    const badgeHTML = p.badge
        ? '<span class="deal-badge">' + escapeHTML(p.badge) + '</span>'
        : "";

    return (
        '<article class="product-card">' +
            badgeHTML +
            '<img src="' + escapeHTML(p.image) + '" alt="' + escapeHTML(p.name) + '">' +
            '<div class="product-info">' +
                '<h3>' + escapeHTML(p.name) + '</h3>' +
                '<p>' + escapeHTML(p.description) + '</p>' +
                '<div class="product-bottom">' +
                    '<strong>KES ' + p.price + '</strong>' +
                    '<button class="btn btn-primary btn-sm" onclick="addToCart(\'' + escapeHTML(p.id) + '\')">+ Add to Cart</button>' +
                '</div>' +
            '</div>' +
        '</article>'
    );
}

function renderFeaturedProducts() {
    const container = document.getElementById("featured-products");
    if (!container) return;
    const featuredIds = ["milk-1l", "mala-1l", "yoghurt-1l"];
    const featured = PRODUCTS.filter(p => featuredIds.includes(p.id));
    container.innerHTML = featured.map(createProductCardHTML).join("");
}

let currentCatalogCategory = "All";

function renderAllProducts() {
    const container = document.getElementById("all-products");
    if (!container) return;
    const filtered = PRODUCTS.filter(p => {
        if (currentCatalogCategory === "All") return true;
        if (currentCatalogCategory === "Wholesale") return p.badge === "WHOLESALE";
        return p.category === currentCatalogCategory;
    });
    container.innerHTML = filtered.map(createProductCardHTML).join("");
}

function filterCatalog(category, btnEl) {
    currentCatalogCategory = category;
    document.querySelectorAll(".filter-tabs .tab-btn").forEach(b => b.classList.remove("active"));
    if (btnEl) btnEl.classList.add("active");
    renderAllProducts();
}

function getDeliveryFee() {
    const fulfillmentEl = document.getElementById("fulfillment-type");
    if (fulfillmentEl && fulfillmentEl.value === "delivery") {
        return BUSINESS_CONFIG.kerugoyaDeliveryFee;
    }
    return 0;
}

function renderCartPage() {
    const container = document.getElementById("cart-items-container");
    if (!container) return;

    const subtotalCountEl = document.getElementById("subtotal-count");
    const cartTotalEl = document.getElementById("cart-total");
    const summarySubtotalEl = document.getElementById("summary-subtotal");
    const summaryDeliveryEl = document.getElementById("summary-delivery-fee");
    const summaryTotalEl = document.getElementById("summary-total");

    const deliveryFee = cart.length > 0 ? getDeliveryFee() : 0;

    if (cart.length === 0) {
        container.innerHTML = '<p style="color: var(--muted); padding: 24px 0;">Your shopping cart is empty. <a href="products.html" style="color: var(--primary); font-weight: 700;">Browse our dairy catalog</a>.</p>';
        if (subtotalCountEl) subtotalCountEl.textContent = "0";
        if (cartTotalEl) cartTotalEl.textContent = "KSh 0.00";
        if (summarySubtotalEl) summarySubtotalEl.textContent = "KSh 0.00";
        if (summaryDeliveryEl) summaryDeliveryEl.textContent = "KSh 0.00";
        if (summaryTotalEl) summaryTotalEl.textContent = "KSh 0.00";
        return;
    }

    let itemsSubtotal = 0;
    let totalCount = 0;

    container.innerHTML = cart.map(item => {
        const subtotal = item.price * item.qty;
        itemsSubtotal += subtotal;
        totalCount += item.qty;
        return (
            '<div class="cart-item-row">' +
                '<div class="cart-item-left">' +
                    '<img src="' + escapeHTML(item.image) + '" alt="' + escapeHTML(item.name) + '" class="cart-item-thumb">' +
                    '<div class="cart-item-meta">' +
                        '<h4>' + escapeHTML(item.name) + '</h4>' +
                        '<small>' + escapeHTML(item.sizeLabel || "Fresh Dairy") + '</small>' +
                        '<small>Unit Price: KES ' + item.price + '</small>' +
                        '<div class="qty-controls">' +
                            '<button class="qty-btn" onclick="changeQty(\'' + escapeHTML(item.id) + '\', -1)">-</button>' +
                            '<span><strong>' + item.qty + '</strong></span>' +
                            '<button class="qty-btn" onclick="changeQty(\'' + escapeHTML(item.id) + '\', 1)">+</button>' +
                        '</div>' +
                    '</div>' +
                '</div>' +
                '<strong>KSh ' + subtotal.toFixed(2) + '</strong>' +
            '</div>'
        );
    }).join("");

    const grandTotal = itemsSubtotal + deliveryFee;

    if (subtotalCountEl) subtotalCountEl.textContent = totalCount;
    if (cartTotalEl) cartTotalEl.textContent = "KSh " + grandTotal.toLocaleString() + ".00";
    if (summarySubtotalEl) summarySubtotalEl.textContent = "KSh " + itemsSubtotal.toLocaleString() + ".00";
    if (summaryDeliveryEl) summaryDeliveryEl.textContent = "KSh " + deliveryFee.toFixed(2);
    if (summaryTotalEl) summaryTotalEl.textContent = "KSh " + grandTotal.toLocaleString() + ".00";
}

// =========================================
// 4. Order Submission (Supabase + Local Backup + WhatsApp)
// =========================================
async function recordOrderInDatabase(orderDetails, paymentStatus, refCode) {
    const itemsSummary = cart.map(i => i.qty + "x " + i.name).join(", ");
    const fulfillmentInfo = orderDetails.fulfillmentType === "delivery"
        ? "Kerugoya Delivery (" + orderDetails.deliveryAddress + ")"
        : (orderDetails.sameCollector
            ? "Kutus Pickup (Self)"
            : "Kutus Pickup: " + orderDetails.collectorName + " (" + orderDetails.collectorPhone + ")");

    const payLabel = paymentStatus.includes("POCHI PAID")
        ? "Paid (" + orderDetails.mpesaCode + ")"
        : "Pay on Pickup/Delivery";

    if (supabaseClient) {
        await supabaseClient.from("orders").insert([{
            order_id: refCode,
            buyer_name: orderDetails.buyerName,
            buyer_phone: orderDetails.buyerPhone,
            buyer_county: orderDetails.buyerCounty,
            collector_info: fulfillmentInfo,
            pickup_date: orderDetails.pickupDate,
            pickup_time: orderDetails.pickupTime,
            items: itemsSummary,
            total_kes: orderDetails.grandTotal,
            order_status: "Pending",
            pay_status: payLabel
        }]);
    }

    savedOrders.unshift({
        orderId: refCode,
        buyerName: orderDetails.buyerName,
        buyerPhone: orderDetails.buyerPhone,
        buyerCounty: orderDetails.buyerCounty,
        collectorInfo: fulfillmentInfo,
        pickupDate: orderDetails.pickupDate,
        pickupTime: orderDetails.pickupTime,
        items: itemsSummary,
        totalKes: orderDetails.grandTotal,
        orderStatus: "Pending",
        payStatus: payLabel
    });
    localStorage.setItem("mala_orders", JSON.stringify(savedOrders));
}

function buildWhatsAppMessage(orderDetails, paymentStatus, refCode) {
    const itemsText = cart
        .map(item => "- " + item.qty + "x " + item.name + " (KES " + (item.price * item.qty) + ")")
        .join("\n");

    let fulfillmentLines = "";
    if (orderDetails.fulfillmentType === "delivery") {
        fulfillmentLines =
            "Fulfillment: Delivery within Kerugoya (+KES " + orderDetails.deliveryFee + ")\n" +
            "Delivery Location: " + orderDetails.deliveryAddress + "\n" +
            "Delivery Date: " + orderDetails.pickupDate + " (" + orderDetails.pickupTime + ")";
    } else {
        const collectorLine = orderDetails.sameCollector
            ? "Collector: Same as Customer (" + orderDetails.buyerName + ")"
            : "Person Collecting in Kutus: " + orderDetails.collectorName + " (" + orderDetails.collectorPhone + ")";
        fulfillmentLines =
            "Fulfillment: Collection in Kutus (Free)\n" +
            "" + collectorLine + "\n" +
            "Pickup Date: " + orderDetails.pickupDate + " (" + orderDetails.pickupTime + ")\n" +
            "Pickup Point: " + BUSINESS_CONFIG.pickupLocation;
    }

    return (
        "NEW POSITIVE PRODUCE ORDER (" + refCode + ") 🥛\n" +
        "-------------------------\n" +
        "Items Ordered:\n" +
        itemsText + "\n\n" +
        "Items Subtotal: KES " + orderDetails.itemsSubtotal + "\n" +
        "Delivery Fee: KES " + orderDetails.deliveryFee + "\n" +
        "Total Amount: KES " + orderDetails.grandTotal + "\n" +
        "Payment: " + paymentStatus + "\n\n" +
        "Customer: " + orderDetails.buyerName + " (" + orderDetails.buyerCounty + ")\n" +
        "Phone: " + orderDetails.buyerPhone + "\n" +
        fulfillmentLines
    );
}

function sendToWhatsApp(message) {
    const encoded = encodeURIComponent(message);
    const url = "https://wa.me/" + BUSINESS_CONFIG.whatsappNumber + "?text=" + encoded;
    window.open(url, "_blank", "noopener,noreferrer");
}

function setupCheckoutForm() {
    const form = document.getElementById("checkout-form");
    if (!form) return;

    const fulfillmentSelect = document.getElementById("fulfillment-type");
    const deliveryAddressGroup = document.getElementById("delivery-address-group");
    const collectorToggleWrapper = document.getElementById("collector-toggle-wrapper");
    const sameCheckbox = document.getElementById("same-collector");
    const collectorFields = document.getElementById("collector-fields");
    const dateInput = document.getElementById("pickup-date");
    const dateLabel = document.getElementById("date-label");
    const timeLabel = document.getElementById("time-label");
    const deliveryFeeLabel = document.getElementById("delivery-fee-label");
    const fulfillmentNote = document.getElementById("fulfillment-note");
    const paymentSelect = document.getElementById("payment-method");
    const pochiBox = document.getElementById("pochi-instructions-box");
    const copyPochiBtn = document.getElementById("copy-pochi-btn");
    const submitBtn = document.getElementById("place-order-btn");

    const today = new Date().toISOString().split("T")[0];
    dateInput.min = today;
    dateInput.value = today;

    if (copyPochiBtn) {
        copyPochiBtn.addEventListener("click", () => {
            navigator.clipboard.writeText(BUSINESS_CONFIG.pochiRawNumber);
            copyPochiBtn.textContent = "Copied ✓";
            setTimeout(() => (copyPochiBtn.textContent = "Copy"), 2000);
        });
    }

    fulfillmentSelect.addEventListener("change", () => {
        const isDelivery = fulfillmentSelect.value === "delivery";
        deliveryAddressGroup.classList.toggle("hidden", !isDelivery);
        collectorToggleWrapper.classList.toggle("hidden", isDelivery);

        dateLabel.textContent = isDelivery ? "Delivery Date *" : "Pickup Date *";
        timeLabel.textContent = isDelivery ? "Delivery Time Slot *" : "Preferred Time *";
        deliveryFeeLabel.textContent = isDelivery
            ? "Kerugoya Delivery Fee"
            : "Station Pickup Fee";
        fulfillmentNote.innerHTML = isDelivery
            ? "🚚 <strong>Kerugoya Delivery:</strong> KSh 50 delivery fee added to your total."
            : "📍 <strong>Station Address:</strong> Samsong Highway past Joy Millers, Kutus.";

        renderCartPage();
    });

    sameCheckbox.addEventListener("change", () => {
        collectorFields.classList.toggle("hidden", sameCheckbox.checked);
    });

    paymentSelect.addEventListener("change", () => {
        const isPayNow = paymentSelect.value.includes("Pay Now");
        pochiBox.classList.toggle("hidden", !isPayNow);
        submitBtn.textContent = isPayNow
            ? "Verify Payment & Submit Order"
            : "Place Order (Pay via Pochi on Handover)";
    });

    form.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (cart.length === 0) {
            alert("Please add at least one item to your cart first.");
            return;
        }

        const itemsSubtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
        const deliveryFee = getDeliveryFee();
        const grandTotal = itemsSubtotal + deliveryFee;
        const fulfillmentType = fulfillmentSelect.value;
        const sameCollector = sameCheckbox.checked;
        const isPayNow = paymentSelect.value.includes("Pay Now");

        const orderDetails = {
            fulfillmentType,
            deliveryAddress: document.getElementById("delivery-address").value.trim(),
            buyerName: document.getElementById("buyer-name").value.trim(),
            buyerPhone: document.getElementById("buyer-phone").value.trim(),
            buyerCounty: document.getElementById("buyer-county").value.trim(),
            sameCollector,
            collectorName: document.getElementById("collector-name").value.trim(),
            collectorPhone: document.getElementById("collector-phone").value.trim(),
            pickupDate: document.getElementById("pickup-date").value,
            pickupTime: document.getElementById("pickup-time").value,
            mpesaCode: document.getElementById("mpesa-code").value.trim().toUpperCase(),
            itemsSubtotal,
            deliveryFee,
            grandTotal
        };

        if (!isValidKenyanPhone(orderDetails.buyerPhone)) {
            alert("Please enter a valid Kenyan phone number (e.g., 0712345678 or +254712345678).");
            return;
        }

        if (fulfillmentType === "delivery" && !orderDetails.deliveryAddress) {
            alert("Please enter your delivery landmark or building in Kerugoya.");
            return;
        }

        if (fulfillmentType === "pickup" && !sameCollector) {
            if (!orderDetails.collectorName || !isValidKenyanPhone(orderDetails.collectorPhone)) {
                alert("Please enter a valid name and phone number for your representative in Kutus.");
                return;
            }
        }

        if (isPayNow && !/^[A-Z0-9]{10}$/.test(orderDetails.mpesaCode)) {
            alert("Please complete the M-Pesa Pochi La Biashara payment to 0792707443 and enter the 10-character M-Pesa confirmation code.");
            return;
        }

        submitBtn.disabled = true;
        submitBtn.textContent = "Submitting Order...";

        const orderRef = "MALA-" + Math.floor(100000 + Math.random() * 900000);
        const statusText = isPayNow
            ? "POCHI PAID ✅ (Code: " + orderDetails.mpesaCode + " to +254792707443)"
            : "Pay via Pochi La Biashara (+254792707443) upon Handover";

        await recordOrderInDatabase(orderDetails, statusText, orderRef);
        const msg = buildWhatsAppMessage(orderDetails, statusText, orderRef);

        cart = [];
        saveCart();
        renderCartPage();
        submitBtn.disabled = false;
        submitBtn.textContent = "Verify Payment & Submit Order";
        sendToWhatsApp(msg);
    });
}

// =========================================
// 5. Protected Admin Login & Dashboard (admin.html)
// =========================================
let currentAdminFilter = "All";

async function initAdminAuth() {
    const loginScreen = document.getElementById("admin-login-screen");
    const dashboardWrapper = document.getElementById("admin-dashboard-wrapper");
    const loginForm = document.getElementById("admin-login-form");
    const logoutBtn = document.getElementById("admin-logout-btn");

    if (!loginScreen || !dashboardWrapper) return;

    if (!supabaseClient) {
        loginScreen.classList.add("hidden");
        dashboardWrapper.classList.remove("hidden");
        renderAdminDashboard();
        return;
    }

    const { data: { session } } = await supabaseClient.auth.getSession();
    if (session) {
        loginScreen.classList.add("hidden");
        dashboardWrapper.classList.remove("hidden");
        await fetchOrdersFromSupabase();
    }

    if (loginForm) {
        loginForm.addEventListener("submit", async (e) => {
            e.preventDefault();
            const email = document.getElementById("admin-email").value.trim();
            const password = document.getElementById("admin-password").value;

            const { error } = await supabaseClient.auth.signInWithPassword({ email, password });
            if (error) {
                alert("Login failed: " + error.message);
                return;
            }
            loginScreen.classList.add("hidden");
            dashboardWrapper.classList.remove("hidden");
            await fetchOrdersFromSupabase();
        });
    }

    if (logoutBtn) {
        logoutBtn.addEventListener("click", async (e) => {
            e.preventDefault();
            await supabaseClient.auth.signOut();
            window.location.reload();
        });
    }
}

async function fetchOrdersFromSupabase() {
    if (!supabaseClient) return;
    const { data, error } = await supabaseClient
        .from("orders")
        .select("*")
        .order("created_at", { ascending: false });

    if (!error && data) {
        savedOrders = data.map(row => ({
            dbId: row.id,
            orderId: row.order_id,
            buyerName: row.buyer_name,
            buyerPhone: row.buyer_phone,
            buyerCounty: row.buyer_county,
            collectorInfo: row.collector_info,
            pickupDate: row.pickup_date,
            pickupTime: row.pickup_time,
            items: row.items,
            totalKes: row.total_kes,
            orderStatus: row.order_status,
            payStatus: row.pay_status
        }));
    }
    renderAdminDashboard();
}

function renderAdminDashboard() {
    const tbody = document.getElementById("admin-orders-tbody");
    if (!tbody) return;

    document.getElementById("stat-total-orders").textContent = savedOrders.length;
    document.getElementById("stat-collected-orders").textContent = savedOrders.filter(o => o.orderStatus === "Collected").length;
    document.getElementById("stat-pending-orders").textContent = savedOrders.filter(o => o.orderStatus === "Pending").length;
    document.getElementById("stat-paid-orders").textContent = savedOrders.filter(o => o.payStatus.startsWith("Paid")).length;

    const searchQuery = (document.getElementById("admin-search-input") ? document.getElementById("admin-search-input").value : "").toLowerCase();

    const filtered = savedOrders.filter(o => {
        const matchesTab = currentAdminFilter === "All" || o.orderStatus === currentAdminFilter;
        const matchesSearch =
            o.orderId.toLowerCase().includes(searchQuery) ||
            o.buyerName.toLowerCase().includes(searchQuery) ||
            o.buyerPhone.toLowerCase().includes(searchQuery) ||
            o.payStatus.toLowerCase().includes(searchQuery);
        return matchesTab && matchesSearch;
    });

    if (filtered.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" style="text-align:center; color: var(--muted); padding: 24px;">No orders found yet.</td></tr>';
        return;
    }

    tbody.innerHTML = filtered.map(o => {
        const payClass = o.payStatus.startsWith("Paid") ? "paid" : "pending";
        const actionHTML = o.orderStatus === "Pending"
            ? '<button class="action-btn-sm" onclick="markOrderCollected(\'' + escapeHTML(o.orderId) + '\')">Mark Done</button>'
            : '<span style="color:#16a34a; font-weight:700;">✓ Done</span>';

        return (
            '<tr>' +
                '<td><strong>' + escapeHTML(o.orderId) + '</strong></td>' +
                '<td>' + escapeHTML(o.pickupDate) + '<br><small style="color:var(--muted)">' + escapeHTML(o.pickupTime) + '</small></td>' +
                '<td><strong>' + escapeHTML(o.buyerName) + '</strong> (' + escapeHTML(o.buyerCounty) + ')<br><small>Tel: ' + escapeHTML(o.buyerPhone) + ' | ' + escapeHTML(o.collectorInfo) + '</small></td>' +
                '<td>' + escapeHTML(o.items) + '</td>' +
                '<td><span class="status-pill ' + escapeHTML(o.orderStatus.toLowerCase()) + '">' + escapeHTML(o.orderStatus) + '</span></td>' +
                '<td><strong>KES ' + o.totalKes + '</strong></td>' +
                '<td><span class="status-pill ' + payClass + '">' + escapeHTML(o.payStatus) + '</span></td>' +
                '<td>' + actionHTML + '</td>' +
            '</tr>'
        );
    }).join("");
}

function filterOrders(status, btnEl) {
    currentAdminFilter = status;
    document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
    if (btnEl) btnEl.classList.add("active");
    renderAdminDashboard();
}

async function markOrderCollected(orderId) {
    const order = savedOrders.find(o => o.orderId === orderId);
    if (!order) return;

    const updatedPay = order.payStatus.startsWith("Paid")
        ? order.payStatus
        : "Paid (Pochi Verified)";

    if (supabaseClient && order.dbId) {
        await supabaseClient
            .from("orders")
            .update({ order_status: "Collected", pay_status: updatedPay })
            .eq("id", order.dbId);
        await fetchOrdersFromSupabase();
    } else {
        order.orderStatus = "Collected";
        order.payStatus = updatedPay;
        localStorage.setItem("mala_orders", JSON.stringify(savedOrders));
        renderAdminDashboard();
    }
}

// =========================================
// 6. Initialize Page Modules on Load
// =========================================
document.addEventListener("DOMContentLoaded", () => {
    updateCartBadge();
    renderFeaturedProducts();
    renderAllProducts();
    renderCartPage();
    setupCheckoutForm();
    initAdminAuth();

    const searchInput = document.getElementById("admin-search-input");
    if (searchInput) {
        searchInput.addEventListener("input", renderAdminDashboard);
    }
})