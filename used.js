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

const filterButtons = document.querySelectorAll(".used-filter");
const productCards = document.querySelectorAll(".used-product-card");
const searchInput = document.getElementById("usedSearch");

const cartButtons = document.querySelectorAll(".used-cart-button");
const whatsappButtons = document.querySelectorAll(
    ".whatsapp-used-button"
);

const cartCount = document.getElementById("cartCount");
const currentYear = document.getElementById("currentYear");

const notification = document.getElementById("notification");
const notificationText = document.getElementById(
    "notificationText"
);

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

updateCartCount();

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
// MOBILE MENU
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
// FILTERING
// ===============================

let activeBrand = "all";
let searchQuery = "";

filterButtons.forEach(button => {
    button.addEventListener("click", () => {
        filterButtons.forEach(filterButton => {
            filterButton.classList.remove("active");
        });

        button.classList.add("active");
        activeBrand = button.dataset.filter;

        applyFilters();
    });
});

if (searchInput) {
    searchInput.addEventListener("input", () => {
        searchQuery = searchInput.value
            .trim()
            .toLowerCase();

        applyFilters();
    });
}

function applyFilters() {
    let visibleProducts = 0;

    productCards.forEach(card => {
        const brand = card.dataset.brand;
        const name = card.dataset.name.toLowerCase();

        const matchesBrand =
            activeBrand === "all" ||
            brand === activeBrand;

        const matchesSearch =
            !searchQuery ||
            name.includes(searchQuery) ||
            brand.includes(searchQuery);

        const shouldShow =
            matchesBrand && matchesSearch;

        card.classList.toggle(
            "hidden",
            !shouldShow
        );

        if (shouldShow) {
            visibleProducts += 1;
        }
    });

    showNoResultsMessage(visibleProducts === 0);
}

function showNoResultsMessage(show) {
    const productGrid =
        document.getElementById("usedProductGrid");

    if (!productGrid) {
        return;
    }

    let message = document.getElementById(
        "usedNoResults"
    );

    if (show && !message) {
        message = document.createElement("div");

        message.id = "usedNoResults";
        message.className = "used-no-results";

        message.innerHTML = `
            <i class="fa-solid fa-magnifying-glass"></i>
            <h3>No phones found</h3>
            <p>
                Try another brand or search term.
            </p>
        `;

        productGrid.appendChild(message);
    }

    if (message) {
        message.style.display = show
            ? "block"
            : "none";
    }
}

// ===============================
// ADD USED PHONE TO CART
// ===============================

cartButtons.forEach(button => {
    button.addEventListener("click", () => {
        const product = button.dataset.product;
        const price = Number(button.dataset.price);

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
            type: "Used Phone"
        });
    }

    saveCart();
    updateCartCount();

    showNotification(
        `${product} added to your cart.`
    );
}

// ===============================
// LOCAL STORAGE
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

        return Array.isArray(parsedCart)
            ? parsedCart
            : [];
    } catch (error) {
        console.error(
            "Unable to load cart:",
            error
        );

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
        console.error(
            "Unable to save cart:",
            error
        );
    }
}

function updateCartCount() {
    if (!cartCount) {
        return;
    }

    const totalQuantity = cart.reduce(
        (total, item) =>
            total + Number(item.quantity || 0),
        0
    );

    cartCount.textContent = totalQuantity;
}

// ===============================
// WHATSAPP INQUIRY
// ===============================

whatsappButtons.forEach(button => {
    button.addEventListener("click", () => {
        const product = button.dataset.product;

        const message = `Hello Nova Mobile,

I am interested in this used phone:

${product}

Please confirm:
- Current availability
- Exact device condition
- Battery health
- Included accessories
- Warranty period
- Final price
- Delivery or collection options`;

        openWhatsApp(message);
    });
});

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

// ===============================
// SCROLL ANIMATIONS
// ===============================

const animatedElements =
    document.querySelectorAll(`
        .used-product-card,
        .condition-grid article,
        .promise-grid article
    `);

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
    element.style.transform =
        "translateY(35px)";

    element.style.transition =
        "opacity 0.7s ease, transform 0.7s ease";

    observer.observe(element);
});