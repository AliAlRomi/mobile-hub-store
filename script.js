// ===============================
// STORE SETTINGS
// ===============================

const WHATSAPP_NUMBER = "971500000000";
const CART_STORAGE_KEY = "novaMobileCart";

// ===============================
// ELEMENTS
// ===============================

const header = document.getElementById("header");

const menuButton = document.getElementById("menuButton");
const navigation = document.getElementById("navigation");
const navLinks = document.querySelectorAll(".nav-link");

const searchButton = document.getElementById("searchButton");
const searchOverlay = document.getElementById("searchOverlay");
const closeSearch = document.getElementById("closeSearch");
const productSearch = document.getElementById("productSearch");
const searchResults = document.getElementById("searchResults");

const cartButton = document.getElementById("cartButton");
const cartPanel = document.getElementById("cartPanel");
const closeCart = document.getElementById("closeCart");
const pageOverlay = document.getElementById("pageOverlay");

const cartItemsContainer = document.getElementById("cartItems");
const emptyCart = document.getElementById("emptyCart");
const cartCount = document.getElementById("cartCount");
const cartTotal = document.getElementById("cartTotal");

const productFilters = document.querySelectorAll(".product-filter");
const productCards = document.querySelectorAll(".product-card");

const addCartButtons = document.querySelectorAll(".add-cart-button");

const whatsappOrderButtons = document.querySelectorAll(
    ".whatsapp-order-button"
);

const wishlistButtons = document.querySelectorAll(".wishlist-button");

const repairForm = document.getElementById("repairForm");

const tradeInButton = document.getElementById("tradeInButton");
const tradeModal = document.getElementById("tradeModal");
const closeTradeModal = document.getElementById("closeTradeModal");
const tradeForm = document.getElementById("tradeForm");

const newsletterForm = document.getElementById("newsletterForm");

const notification = document.getElementById("notification");
const notificationText = document.getElementById("notificationText");

const currentYear = document.getElementById("currentYear");

// ===============================
// SEARCH DATA
// ===============================

const searchableItems = [
    {
        name: "iPhone 15 Pro",
        category: "New Phone",
        price: "AED 4,099",
        target: "#phones"
    },
    {
        name: "Galaxy S24 Ultra",
        category: "New Phone",
        price: "AED 4,299",
        target: "#phones"
    },
    {
        name: "Pixel 8 Pro",
        category: "New Phone",
        price: "AED 3,299",
        target: "#phones"
    },
    {
        name: "Xiaomi 14",
        category: "New Phone",
        price: "AED 2,699",
        target: "#phones"
    },
    {
        name: "Used Phones",
        category: "Pre-Owned Devices",
        price: "Browse stock",
        target: "used.html"
    },
    {
        name: "Wireless Earbuds",
        category: "Accessory",
        price: "AED 349",
        target: "#accessories"
    },
    {
        name: "Premium Headphones",
        category: "Accessory",
        price: "AED 599",
        target: "#accessories"
    },
    {
        name: "Fast Charger",
        category: "Accessory",
        price: "AED 129",
        target: "#accessories"
    },
    {
        name: "Smartwatch Series 5",
        category: "Wearable",
        price: "AED 749",
        target: "#accessories"
    },
    {
        name: "Screen Replacement",
        category: "Repair Service",
        price: "Request quote",
        target: "#repairs"
    },
    {
        name: "Battery Replacement",
        category: "Repair Service",
        price: "Request quote",
        target: "#repairs"
    },
    {
        name: "Trade-In Evaluation",
        category: "Trade-In Service",
        price: "Request quote",
        target: "#trade-in"
    }
];

// ===============================
// CART STATE
// ===============================

let cart = loadCart();

// ===============================
// INITIAL SETUP
// ===============================

if (currentYear) {
    currentYear.textContent = new Date().getFullYear();
}

renderCart();

// ===============================
// HEADER
// ===============================

window.addEventListener("scroll", () => {
    if (!header) {
        return;
    }

    header.classList.toggle("scrolled", window.scrollY > 40);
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

        document.body.classList.toggle("no-scroll", isOpen);
    });

    navigation.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", () => {
            closeMobileNavigation();
        });
    });
}

function closeMobileNavigation() {
    if (navigation) {
        navigation.classList.remove("open");
    }

    if (menuButton) {
        menuButton.innerHTML =
            '<i class="fa-solid fa-bars"></i>';
    }

    document.body.classList.remove("no-scroll");
}

// ===============================
// ACTIVE NAVIGATION
// ===============================

const sections = document.querySelectorAll("main section[id]");

window.addEventListener("scroll", () => {
    let activeSection = "";

    sections.forEach(section => {
        const sectionTop = section.offsetTop - 170;

        if (window.scrollY >= sectionTop) {
            activeSection = section.id;
        }
    });

    navLinks.forEach(link => {
        const linkTarget = link.getAttribute("href");

        if (!linkTarget || !linkTarget.startsWith("#")) {
            return;
        }

        link.classList.toggle(
            "active",
            linkTarget === `#${activeSection}`
        );
    });
});

// ===============================
// PRODUCT FILTERS
// ===============================

productFilters.forEach(button => {
    button.addEventListener("click", () => {
        productFilters.forEach(filterButton => {
            filterButton.classList.remove("active");
        });

        button.classList.add("active");

        const selectedBrand = button.dataset.filter;

        productCards.forEach(card => {
            const cardBrand = card.dataset.brand;

            const shouldShow =
                selectedBrand === "all" ||
                cardBrand === selectedBrand;

            card.classList.toggle("hidden", !shouldShow);
        });
    });
});

// ===============================
// WISHLIST
// ===============================

wishlistButtons.forEach(button => {
    button.addEventListener("click", () => {
        button.classList.toggle("active");

        const icon = button.querySelector("i");

        if (!icon) {
            return;
        }

        if (button.classList.contains("active")) {
            icon.classList.remove("fa-regular");
            icon.classList.add("fa-solid");

            showNotification("Added to wishlist.");
        } else {
            icon.classList.remove("fa-solid");
            icon.classList.add("fa-regular");

            showNotification("Removed from wishlist.");
        }
    });
});

// ===============================
// CART STORAGE
// ===============================

function loadCart() {
    try {
        const savedCart = localStorage.getItem(CART_STORAGE_KEY);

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

// ===============================
// ADD TO CART
// ===============================

addCartButtons.forEach(button => {
    button.addEventListener("click", () => {
        const product = button.dataset.product;
        const price = Number(button.dataset.price);

        if (!product || !Number.isFinite(price)) {
            return;
        }

        addToCart(product, price);
    });
});

function addToCart(product, price) {
    const existingItem = cart.find(
        item => item.product === product
    );

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            product,
            price,
            quantity: 1,
            type: getProductType(product)
        });
    }

    saveCart();
    renderCart();

    showNotification(`${product} added to your cart.`);
}

function getProductType(product) {
    const accessories = [
        "Wireless Earbuds",
        "Premium Headphones",
        "Fast Charger",
        "Smartwatch Series 5"
    ];

    return accessories.includes(product)
        ? "Accessory"
        : "New Phone";
}

// ===============================
// CART QUANTITY
// ===============================

function changeCartQuantity(product, amount) {
    const item = cart.find(
        cartItem => cartItem.product === product
    );

    if (!item) {
        return;
    }

    item.quantity =
        Number(item.quantity) + amount;

    if (item.quantity <= 0) {
        cart = cart.filter(
            cartItem => cartItem.product !== product
        );
    }

    saveCart();
    renderCart();
}

function removeFromCart(product) {
    cart = cart.filter(
        item => item.product !== product
    );

    saveCart();
    renderCart();

    showNotification(`${product} removed from your cart.`);
}

// ===============================
// RENDER CART
// ===============================

function renderCart() {
    updateCartCount();

    if (!cartItemsContainer || !cartTotal) {
        return;
    }

    cartItemsContainer.innerHTML = "";

    if (cart.length === 0) {
        const emptyState = document.createElement("div");

        emptyState.className = "empty-cart";
        emptyState.id = "emptyCart";

        emptyState.innerHTML = `
            <i class="fa-solid fa-bag-shopping"></i>

            <h3>Your cart is empty</h3>

            <p>
                Add products to prepare your order.
            </p>
        `;

        cartItemsContainer.appendChild(emptyState);
    } else {
        cart.forEach(item => {
            const cartItem = document.createElement("div");

            cartItem.className = "cart-item";

            const itemTotal =
                Number(item.price) *
                Number(item.quantity);

            cartItem.innerHTML = `
                <div class="cart-item-information">
                    <strong>
                        ${escapeHtml(item.product)}
                    </strong>

                    <span>
                        ${formatCurrency(itemTotal)}
                    </span>

                    <div class="cart-quantity-controls">
                        <button
                            type="button"
                            class="cart-quantity-button decrease-cart-item"
                            aria-label="Decrease quantity"
                        >
                            <i class="fa-solid fa-minus"></i>
                        </button>

                        <span>${Number(item.quantity)}</span>

                        <button
                            type="button"
                            class="cart-quantity-button increase-cart-item"
                            aria-label="Increase quantity"
                        >
                            <i class="fa-solid fa-plus"></i>
                        </button>
                    </div>
                </div>

                <button
                    class="remove-cart-item"
                    type="button"
                    aria-label="Remove ${escapeHtml(item.product)}"
                >
                    <i class="fa-solid fa-trash"></i>
                </button>
            `;

            cartItem
                .querySelector(".decrease-cart-item")
                .addEventListener("click", () => {
                    changeCartQuantity(item.product, -1);
                });

            cartItem
                .querySelector(".increase-cart-item")
                .addEventListener("click", () => {
                    changeCartQuantity(item.product, 1);
                });

            cartItem
                .querySelector(".remove-cart-item")
                .addEventListener("click", () => {
                    removeFromCart(item.product);
                });

            cartItemsContainer.appendChild(cartItem);
        });
    }

    cartTotal.textContent = formatCurrency(getCartTotal());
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

function getCartTotal() {
    return cart.reduce((total, item) => {
        return (
            total +
            Number(item.price) *
            Number(item.quantity)
        );
    }, 0);
}

// ===============================
// CART PANEL
// ===============================

if (cartButton) {
    cartButton.addEventListener("click", openCart);
}

if (closeCart) {
    closeCart.addEventListener("click", closeCartPanel);
}

if (pageOverlay) {
    pageOverlay.addEventListener("click", closeCartPanel);
}

function openCart() {
    if (!cartPanel || !pageOverlay) {
        return;
    }

    cartPanel.classList.add("open");
    pageOverlay.classList.add("show");
    document.body.classList.add("no-scroll");
}

function closeCartPanel() {
    if (cartPanel) {
        cartPanel.classList.remove("open");
    }

    if (pageOverlay) {
        pageOverlay.classList.remove("show");
    }

    document.body.classList.remove("no-scroll");
}

// ===============================
// DIRECT WHATSAPP ORDER
// ===============================

whatsappOrderButtons.forEach(button => {
    button.addEventListener("click", () => {
        const product = button.dataset.product;

        const message = `Hello Nova Mobile,

I am interested in the ${product}.

Please confirm:
- Current availability
- Final price
- Available colors
- Storage options
- Warranty information
- Delivery or collection options`;

        openWhatsApp(message);
    });
});

// ===============================
// SEARCH
// ===============================

if (searchButton) {
    searchButton.addEventListener("click", () => {
        if (!searchOverlay) {
            return;
        }

        searchOverlay.classList.add("open");
        document.body.classList.add("no-scroll");

        setTimeout(() => {
            if (productSearch) {
                productSearch.focus();
            }
        }, 250);
    });
}

if (closeSearch) {
    closeSearch.addEventListener("click", closeSearchPanel);
}

if (searchOverlay) {
    searchOverlay.addEventListener("click", event => {
        if (event.target === searchOverlay) {
            closeSearchPanel();
        }
    });
}

function closeSearchPanel() {
    if (searchOverlay) {
        searchOverlay.classList.remove("open");
    }

    if (productSearch) {
        productSearch.value = "";
    }

    if (searchResults) {
        searchResults.innerHTML = "";
    }

    document.body.classList.remove("no-scroll");
}

if (productSearch) {
    productSearch.addEventListener("input", () => {
        const query = productSearch.value
            .trim()
            .toLowerCase();

        if (!searchResults) {
            return;
        }

        searchResults.innerHTML = "";

        if (!query) {
            return;
        }

        const matches = searchableItems.filter(item => {
            return (
                item.name.toLowerCase().includes(query) ||
                item.category.toLowerCase().includes(query)
            );
        });

        if (matches.length === 0) {
            searchResults.innerHTML = `
                <div class="search-result-item">
                    <strong>No results found</strong>
                    <span>Try another search</span>
                </div>
            `;

            return;
        }

        matches.forEach(item => {
            const result = document.createElement("a");

            result.className = "search-result-item";
            result.href = item.target;

            result.innerHTML = `
                <div>
                    <strong>
                        ${escapeHtml(item.name)}
                    </strong>

                    <small>
                        ${escapeHtml(item.category)}
                    </small>
                </div>

                <span>
                    ${escapeHtml(item.price)}
                </span>
            `;

            result.addEventListener(
                "click",
                closeSearchPanel
            );

            searchResults.appendChild(result);
        });
    });
}

// ===============================
// REPAIR FORM
// ===============================

if (repairForm) {
    repairForm.addEventListener("submit", event => {
        event.preventDefault();

        const name = getInputValue("repairName");
        const phone = getInputValue("repairPhone");
        const brand = getInputValue("deviceBrand");
        const model = getInputValue("deviceModel");
        const repairType = getInputValue("repairType");
        const details = getInputValue("repairMessage");

        const message = `Hello Nova Mobile,

I would like to request a device repair inspection.

Name: ${name}
Phone: ${phone}
Brand: ${brand}
Model: ${model}
Repair required: ${repairType}
Issue details: ${details || "Not provided"}

Please confirm the inspection time and estimated cost.`;

        openWhatsApp(message);
        repairForm.reset();

        showNotification("Opening your repair request.");
    });
}

// ===============================
// TRADE-IN MODAL
// ===============================

if (tradeInButton) {
    tradeInButton.addEventListener("click", () => {
        if (!tradeModal) {
            return;
        }

        tradeModal.classList.add("open");
        document.body.classList.add("no-scroll");
    });
}

if (closeTradeModal) {
    closeTradeModal.addEventListener(
        "click",
        closeTradeInModal
    );
}

if (tradeModal) {
    tradeModal.addEventListener("click", event => {
        if (event.target === tradeModal) {
            closeTradeInModal();
        }
    });
}

function closeTradeInModal() {
    if (tradeModal) {
        tradeModal.classList.remove("open");
    }

    document.body.classList.remove("no-scroll");
}

// ===============================
// TRADE-IN FORM
// ===============================

if (tradeForm) {
    tradeForm.addEventListener("submit", event => {
        event.preventDefault();

        const name = getInputValue("tradeName");
        const phone = getInputValue("tradePhone");
        const brand = getInputValue("tradeBrand");
        const model = getInputValue("tradeModel");
        const condition = getInputValue("tradeCondition");
        const details = getInputValue("tradeDetails");

        const message = `Hello Nova Mobile,

I would like to request a trade-in evaluation.

Name: ${name}
Phone: ${phone}
Device brand: ${brand}
Device model: ${model}
Condition: ${condition}
Additional details: ${details || "Not provided"}

Please provide an estimated trade-in value.`;

        openWhatsApp(message);

        tradeForm.reset();
        closeTradeInModal();

        showNotification("Opening your trade-in request.");
    });
}

// ===============================
// NEWSLETTER
// ===============================

if (newsletterForm) {
    newsletterForm.addEventListener("submit", event => {
        event.preventDefault();

        const email = getInputValue("newsletterEmail");

        if (!email) {
            return;
        }

        newsletterForm.reset();

        showNotification(
            "Thanks for subscribing to Nova Mobile updates."
        );
    });
}

// ===============================
// WHATSAPP
// ===============================

function openWhatsApp(message) {
    const url =
        `https://wa.me/${WHATSAPP_NUMBER}` +
        `?text=${encodeURIComponent(message)}`;

    window.open(
        url,
        "_blank",
        "noopener,noreferrer"
    );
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

    temporaryElement.textContent = String(value);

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

    closeSearchPanel();
    closeCartPanel();
    closeTradeInModal();
    closeMobileNavigation();
});

// ===============================
// SCROLL ANIMATIONS
// ===============================

const animatedElements = document.querySelectorAll(`
    .category-card,
    .product-card,
    .accessory-card,
    .repair-services > div,
    .trade-steps > div,
    .offer-card,
    .review-card,
    .contact-list > *,
    .store-card
`);

if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
        entries => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) {
                    return;
                }

                entry.target.style.opacity = "1";
                entry.target.style.transform =
                    "translateY(0)";

                observer.unobserve(entry.target);
            });
        },
        {
            threshold: 0.12
        }
    );

    animatedElements.forEach(element => {
        element.style.opacity = "0";
        element.style.transform = "translateY(35px)";
        element.style.transition =
            "opacity 0.7s ease, transform 0.7s ease";

        observer.observe(element);
    });
}