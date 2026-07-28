// ===============================
// STORE SETTINGS
// ===============================

const CART_STORAGE_KEY = "novaMobileCart";
const ORDER_STORAGE_KEY = "novaMobileLastOrder";

const STANDARD_DELIVERY_FEE = 20;
const FREE_DELIVERY_THRESHOLD = 250;

// Demo discount code:
// NOVA10 = 10% off, maximum discount AED 300.
const DISCOUNT_CODE = "NOVA10";
const DISCOUNT_PERCENTAGE = 0.1;
const MAXIMUM_DISCOUNT = 300;

// Replace this later with a real hosted payment link.
const TEST_PAYMENT_URL = "success.html";

// ===============================
// ELEMENTS
// ===============================

const header = document.getElementById("header");

const menuButton = document.getElementById("menuButton");
const navigation = document.getElementById("navigation");

const cartCount = document.getElementById("cartCount");
const currentYear = document.getElementById("currentYear");

const checkoutForm = document.getElementById("checkoutForm");
const checkoutCartItems = document.getElementById(
    "checkoutCartItems"
);
const checkoutEmptyCart = document.getElementById(
    "checkoutEmptyCart"
);

const deliveryAddress = document.getElementById(
    "deliveryAddress"
);
const pickupInformation = document.getElementById(
    "pickupInformation"
);

const deliveryOptions = document.querySelectorAll(
    ".delivery-option"
);
const fulfilmentInputs = document.querySelectorAll(
    'input[name="fulfilment"]'
);

const paymentOptions = document.querySelectorAll(
    ".payment-option"
);
const paymentInputs = document.querySelectorAll(
    'input[name="paymentMethod"]'
);

const onlinePaymentNotice = document.getElementById(
    "onlinePaymentNotice"
);

const summarySubtotal = document.getElementById(
    "summarySubtotal"
);
const summaryDelivery = document.getElementById(
    "summaryDelivery"
);
const summaryDiscount = document.getElementById(
    "summaryDiscount"
);
const summaryTotal = document.getElementById(
    "summaryTotal"
);
const discountRow = document.getElementById(
    "discountRow"
);

const couponCode = document.getElementById("couponCode");
const applyCouponButton = document.getElementById(
    "applyCouponButton"
);
const couponMessage = document.getElementById(
    "couponMessage"
);

const placeOrderButton = document.getElementById(
    "placeOrderButton"
);
const placeOrderButtonText = document.getElementById(
    "placeOrderButtonText"
);

const notification = document.getElementById(
    "notification"
);
const notificationText = document.getElementById(
    "notificationText"
);

// ===============================
// STATE
// ===============================

let cart = loadCart();
let discountAmount = 0;
let couponApplied = false;

// ===============================
// INITIAL SETUP
// ===============================

if (currentYear) {
    currentYear.textContent = new Date().getFullYear();
}

updateCartCount();
renderCheckoutCart();
updateOrderSummary();
updateFulfilmentInterface();
updatePaymentInterface();

// ===============================
// HEADER
// ===============================

window.addEventListener("scroll", () => {
    if (!header) {
        return;
    }

    header.classList.toggle(
        "scrolled",
        window.scrollY > 40
    );
});

// ===============================
// MOBILE NAVIGATION
// ===============================

if (menuButton && navigation) {
    menuButton.addEventListener("click", () => {
        const isOpen = navigation.classList.toggle("open");

        menuButton.innerHTML = isOpen
            ? '<i class="fa-solid fa-xmark"></i>'
            : '<i class="fa-solid fa-bars"></i>';

        document.body.classList.toggle(
            "no-scroll",
            isOpen
        );
    });

    navigation.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", () => {
            navigation.classList.remove("open");

            menuButton.innerHTML =
                '<i class="fa-solid fa-bars"></i>';

            document.body.classList.remove(
                "no-scroll"
            );
        });
    });
}

// ===============================
// CART STORAGE
// ===============================

function loadCart() {
    try {
        const savedCart = localStorage.getItem(
            CART_STORAGE_KEY
        );

        if (!savedCart) {
            return [];
        }

        const parsedCart = JSON.parse(savedCart);

        if (!Array.isArray(parsedCart)) {
            return [];
        }

        return parsedCart.filter(item => {
            return (
                item &&
                typeof item.product === "string" &&
                Number.isFinite(Number(item.price)) &&
                Number(item.quantity) > 0
            );
        });
    } catch (error) {
        console.error("Unable to load cart:", error);
        return [];
    }
}

function saveCart() {
    try {
        localStorage.setItem(
            CART_STORAGE_KEY,
            JSON.stringify(cart)
        );
    } catch (error) {
        console.error("Unable to save cart:", error);
    }
}

function updateCartCount() {
    if (!cartCount) {
        return;
    }

    const totalQuantity = cart.reduce(
        (total, item) => {
            return total + Number(item.quantity || 0);
        },
        0
    );

    cartCount.textContent = totalQuantity;
}

// ===============================
// CART RENDERING
// ===============================

function renderCheckoutCart() {
    if (!checkoutCartItems) {
        return;
    }

    checkoutCartItems.innerHTML = "";

    if (cart.length === 0) {
        if (checkoutEmptyCart) {
            checkoutCartItems.appendChild(
                checkoutEmptyCart
            );

            checkoutEmptyCart.style.display = "grid";
        }

        setCheckoutAvailability(false);
        return;
    }

    setCheckoutAvailability(true);

    cart.forEach(item => {
        const itemElement = document.createElement("article");

        itemElement.className = "checkout-cart-item";

        const itemPrice = Number(item.price);
        const itemQuantity = Number(item.quantity);
        const itemTotal = itemPrice * itemQuantity;

        itemElement.innerHTML = `
            <div class="checkout-item-icon">
                <i class="fa-solid fa-mobile-screen-button"></i>
            </div>

            <div class="checkout-item-details">
                <strong>${escapeHtml(item.product)}</strong>

                <span>
                    ${escapeHtml(item.type || "Product")}
                </span>

                <div class="checkout-quantity-controls">
                    <button
                        type="button"
                        class="quantity-button decrease-button"
                        aria-label="Decrease quantity"
                    >
                        <i class="fa-solid fa-minus"></i>
                    </button>

                    <span>${itemQuantity}</span>

                    <button
                        type="button"
                        class="quantity-button increase-button"
                        aria-label="Increase quantity"
                    >
                        <i class="fa-solid fa-plus"></i>
                    </button>
                </div>
            </div>

            <div class="checkout-item-price">
                <strong>
                    ${formatCurrency(itemTotal)}
                </strong>

                <button
                    type="button"
                    class="remove-checkout-item"
                    aria-label="Remove ${escapeHtml(item.product)}"
                >
                    <i class="fa-solid fa-trash"></i>
                </button>
            </div>
        `;

        const decreaseButton = itemElement.querySelector(
            ".decrease-button"
        );

        const increaseButton = itemElement.querySelector(
            ".increase-button"
        );

        const removeButton = itemElement.querySelector(
            ".remove-checkout-item"
        );

        decreaseButton.addEventListener("click", () => {
            changeQuantity(item.product, -1);
        });

        increaseButton.addEventListener("click", () => {
            changeQuantity(item.product, 1);
        });

        removeButton.addEventListener("click", () => {
            removeCartItem(item.product);
        });

        checkoutCartItems.appendChild(itemElement);
    });
}

function changeQuantity(product, amount) {
    const item = cart.find(
        cartItem => cartItem.product === product
    );

    if (!item) {
        return;
    }

    item.quantity = Number(item.quantity) + amount;

    if (item.quantity <= 0) {
        cart = cart.filter(
            cartItem => cartItem.product !== product
        );
    }

    afterCartChange();
}

function removeCartItem(product) {
    cart = cart.filter(
        item => item.product !== product
    );

    afterCartChange();

    showNotification(
        `${product} removed from your order.`
    );
}

function afterCartChange() {
    saveCart();
    updateCartCount();
    renderCheckoutCart();

    if (couponApplied) {
        calculateDiscount();
    }

    updateOrderSummary();
}

function setCheckoutAvailability(isAvailable) {
    if (!placeOrderButton) {
        return;
    }

    placeOrderButton.disabled = !isAvailable;

    if (!isAvailable) {
        placeOrderButtonText.textContent =
            "Your Cart Is Empty";
    } else {
        updatePaymentButtonText();
    }
}

// ===============================
// FULFILMENT
// ===============================

fulfilmentInputs.forEach(input => {
    input.addEventListener("change", () => {
        updateFulfilmentInterface();

        if (couponApplied) {
            calculateDiscount();
        }

        updateOrderSummary();
    });
});

function updateFulfilmentInterface() {
    const selectedFulfilment = getSelectedFulfilment();

    deliveryOptions.forEach(option => {
        const input = option.querySelector(
            'input[name="fulfilment"]'
        );

        option.classList.toggle(
            "active",
            input.checked
        );
    });

    const isDelivery =
        selectedFulfilment === "delivery";

    if (deliveryAddress) {
        deliveryAddress.hidden = !isDelivery;
    }

    if (pickupInformation) {
        pickupInformation.hidden = isDelivery;
    }

    setDeliveryFieldsRequired(isDelivery);

    const storePaymentInput = document.querySelector(
        'input[name="paymentMethod"][value="store"]'
    );

    if (
        storePaymentInput &&
        selectedFulfilment === "delivery" &&
        storePaymentInput.checked
    ) {
        const onlineInput = document.querySelector(
            'input[name="paymentMethod"][value="online"]'
        );

        if (onlineInput) {
            onlineInput.checked = true;
            updatePaymentInterface();
        }
    }
}

function setDeliveryFieldsRequired(required) {
    const requiredFieldIds = [
        "emirate",
        "area",
        "streetAddress"
    ];

    requiredFieldIds.forEach(id => {
        const field = document.getElementById(id);

        if (field) {
            field.required = required;
        }
    });
}

function getSelectedFulfilment() {
    const selected = document.querySelector(
        'input[name="fulfilment"]:checked'
    );

    return selected ? selected.value : "delivery";
}

// ===============================
// PAYMENT OPTIONS
// ===============================

paymentInputs.forEach(input => {
    input.addEventListener("change", () => {
        const selectedFulfilment =
            getSelectedFulfilment();

        if (
            input.value === "store" &&
            selectedFulfilment !== "pickup"
        ) {
            showNotification(
                "Pay in store is only available with store pickup."
            );

            const onlineInput = document.querySelector(
                'input[name="paymentMethod"][value="online"]'
            );

            if (onlineInput) {
                onlineInput.checked = true;
            }
        }

        updatePaymentInterface();
    });
});

function updatePaymentInterface() {
    paymentOptions.forEach(option => {
        const input = option.querySelector(
            'input[name="paymentMethod"]'
        );

        option.classList.toggle(
            "active",
            input.checked
        );
    });

    const paymentMethod = getSelectedPaymentMethod();

    if (onlinePaymentNotice) {
        onlinePaymentNotice.hidden =
            paymentMethod !== "online";
    }

    updatePaymentButtonText();
}

function getSelectedPaymentMethod() {
    const selected = document.querySelector(
        'input[name="paymentMethod"]:checked'
    );

    return selected ? selected.value : "online";
}

function updatePaymentButtonText() {
    if (!placeOrderButtonText || cart.length === 0) {
        return;
    }

    const paymentMethod = getSelectedPaymentMethod();

    if (paymentMethod === "online") {
        placeOrderButtonText.textContent =
            "Continue to Secure Payment";
    } else if (paymentMethod === "cash") {
        placeOrderButtonText.textContent =
            "Place Cash on Delivery Order";
    } else {
        placeOrderButtonText.textContent =
            "Reserve for Store Pickup";
    }
}

// ===============================
// TOTAL CALCULATIONS
// ===============================

function getSubtotal() {
    return cart.reduce((total, item) => {
        return (
            total +
            Number(item.price) *
            Number(item.quantity)
        );
    }, 0);
}

function getDeliveryFee() {
    const fulfilment = getSelectedFulfilment();
    const subtotal = getSubtotal();

    if (fulfilment === "pickup") {
        return 0;
    }

    if (subtotal >= FREE_DELIVERY_THRESHOLD) {
        return 0;
    }

    return cart.length > 0
        ? STANDARD_DELIVERY_FEE
        : 0;
}

function getOrderTotal() {
    const subtotal = getSubtotal();
    const deliveryFee = getDeliveryFee();

    return Math.max(
        0,
        subtotal + deliveryFee - discountAmount
    );
}

function updateOrderSummary() {
    const subtotal = getSubtotal();
    const deliveryFee = getDeliveryFee();
    const total = getOrderTotal();

    if (summarySubtotal) {
        summarySubtotal.textContent =
            formatCurrency(subtotal);
    }

    if (summaryDelivery) {
        if (
            deliveryFee === 0 &&
            cart.length > 0
        ) {
            summaryDelivery.textContent = "Free";
        } else {
            summaryDelivery.textContent =
                formatCurrency(deliveryFee);
        }
    }

    if (summaryDiscount) {
        summaryDiscount.textContent =
            `- ${formatCurrency(discountAmount)}`;
    }

    if (summaryTotal) {
        summaryTotal.textContent =
            formatCurrency(total);
    }

    if (discountRow) {
        discountRow.hidden =
            discountAmount <= 0;
    }
}

// ===============================
// DISCOUNT CODE
// ===============================

if (applyCouponButton) {
    applyCouponButton.addEventListener("click", () => {
        applyCoupon();
    });
}

if (couponCode) {
    couponCode.addEventListener("keydown", event => {
        if (event.key === "Enter") {
            event.preventDefault();
            applyCoupon();
        }
    });
}

function applyCoupon() {
    if (!couponCode || !couponMessage) {
        return;
    }

    const enteredCode = couponCode.value
        .trim()
        .toUpperCase();

    if (cart.length === 0) {
        couponApplied = false;
        discountAmount = 0;

        showCouponMessage(
            "Add products before applying a code.",
            "error"
        );

        updateOrderSummary();
        return;
    }

    if (enteredCode !== DISCOUNT_CODE) {
        couponApplied = false;
        discountAmount = 0;

        showCouponMessage(
            "This discount code is not valid.",
            "error"
        );

        updateOrderSummary();
        return;
    }

    couponApplied = true;
    calculateDiscount();

    showCouponMessage(
        "NOVA10 applied successfully.",
        "success"
    );

    updateOrderSummary();
    showNotification("Discount applied.");
}

function calculateDiscount() {
    if (!couponApplied) {
        discountAmount = 0;
        return;
    }

    const calculatedDiscount =
        getSubtotal() * DISCOUNT_PERCENTAGE;

    discountAmount = Math.min(
        calculatedDiscount,
        MAXIMUM_DISCOUNT
    );
}

function showCouponMessage(message, type) {
    couponMessage.textContent = message;
    couponMessage.className = type;
}

// ===============================
// FORM SUBMISSION
// ===============================

if (checkoutForm) {
    checkoutForm.addEventListener("submit", event => {
        event.preventDefault();

        if (cart.length === 0) {
            showNotification(
                "Add at least one product before checking out."
            );

            return;
        }

        if (!checkoutForm.checkValidity()) {
            checkoutForm.reportValidity();
            return;
        }

        const fulfilment = getSelectedFulfilment();
        const paymentMethod =
            getSelectedPaymentMethod();

        if (
            paymentMethod === "store" &&
            fulfilment !== "pickup"
        ) {
            showNotification(
                "Pay in store requires store pickup."
            );

            return;
        }

        const order = buildOrderData();

        saveOrder(order);
        processOrder(order);
    });
}

function buildOrderData() {
    const fulfilment = getSelectedFulfilment();
    const paymentMethod =
        getSelectedPaymentMethod();

    return {
        orderNumber: createOrderNumber(),
        createdAt: new Date().toISOString(),

        customer: {
            name: getInputValue("customerName"),
            phone: getInputValue("customerPhone"),
            email: getInputValue("customerEmail")
        },

        fulfilment,

        delivery:
            fulfilment === "delivery"
                ? {
                    emirate: getInputValue("emirate"),
                    area: getInputValue("area"),
                    streetAddress:
                        getInputValue("streetAddress"),
                    unitNumber:
                        getInputValue("unitNumber"),
                    preferredTime:
                        getInputValue("deliveryTime"),
                    instructions:
                        getInputValue(
                            "deliveryInstructions"
                        )
                }
                : null,

        paymentMethod,

        items: cart.map(item => ({
            product: item.product,
            price: Number(item.price),
            quantity: Number(item.quantity),
            type: item.type || "Product"
        })),

        coupon:
            couponApplied
                ? DISCOUNT_CODE
                : null,

        subtotal: getSubtotal(),
        deliveryFee: getDeliveryFee(),
        discount: discountAmount,
        total: getOrderTotal(),

        notes: getInputValue("orderNotes"),
        status:
            paymentMethod === "online"
                ? "Awaiting payment"
                : "Order received"
    };
}

function processOrder(order) {
    placeOrderButton.disabled = true;

    placeOrderButtonText.textContent =
        "Processing Order...";

    const buttonIcon =
        placeOrderButton.querySelector("i");

    if (buttonIcon) {
        buttonIcon.className =
            "fa-solid fa-spinner fa-spin";
    }

    setTimeout(() => {
        if (order.paymentMethod === "online") {
            /*
             * PORTFOLIO DEMO:
             * This currently sends the customer to success.html.
             *
             * For a real store, replace TEST_PAYMENT_URL with a
             * secure Stripe, PayTabs, Telr or Network International
             * hosted checkout URL created by a backend/serverless
             * function.
             */

            window.location.href = TEST_PAYMENT_URL;
            return;
        }

        clearCart();
        window.location.href = "success.html";
    }, 1000);
}

function saveOrder(order) {
    try {
        localStorage.setItem(
            ORDER_STORAGE_KEY,
            JSON.stringify(order)
        );
    } catch (error) {
        console.error("Unable to save order:", error);
    }
}

function clearCart() {
    cart = [];

    try {
        localStorage.removeItem(CART_STORAGE_KEY);
    } catch (error) {
        console.error("Unable to clear cart:", error);
    }
}

// ===============================
// HELPERS
// ===============================

function getInputValue(id) {
    const element = document.getElementById(id);

    return element
        ? element.value.trim()
        : "";
}

function createOrderNumber() {
    const datePart = new Date()
        .toISOString()
        .slice(2, 10)
        .replaceAll("-", "");

    const randomPart = Math.floor(
        1000 + Math.random() * 9000
    );

    return `NM-${datePart}-${randomPart}`;
}

function formatCurrency(amount) {
    return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "AED",
        currencyDisplay: "code",
        minimumFractionDigits: 0,
        maximumFractionDigits: 2
    }).format(Number(amount) || 0);
}

function escapeHtml(value) {
    const temporaryElement =
        document.createElement("div");

    temporaryElement.textContent =
        String(value);

    return temporaryElement.innerHTML;
}

// ===============================
// NOTIFICATION
// ===============================

let notificationTimer;

function showNotification(text) {
    if (!notification || !notificationText) {
        return;
    }

    clearTimeout(notificationTimer);

    notificationText.textContent = text;
    notification.classList.add("show");

    notificationTimer = setTimeout(() => {
        notification.classList.remove("show");
    }, 3000);
}

// ===============================
// ESCAPE KEY
// ===============================

document.addEventListener("keydown", event => {
    if (event.key !== "Escape") {
        return;
    }

    if (navigation) {
        navigation.classList.remove("open");
    }

    if (menuButton) {
        menuButton.innerHTML =
            '<i class="fa-solid fa-bars"></i>';
    }

    document.body.classList.remove("no-scroll");
});