// Products Data
const products = [
    { id: 1, name: "Premium AirPods", price: 25000, description: "Wireless earbuds with charging case", image: "image-500.jpg", category: "audio" },
    { id: 2, name: "Fast Charger 65W", price: 8000, description: "USB-C fast charging adapter", image: "image-200.jpg", category: "chargers" },
    { id: 3, name: "Tempered Glass", price: 1500, description: "Screen protector for all phones", image: "image-300.jpg", category: "protection" },
    { id: 4, name: "Phone Case", price: 3500, description: "Shockproof protective case", image: "image-400.jpg", category: "cases" },
    { id: 5, name: "Power Bank 10000mAh", price: 12000, description: "Portable charger", image: "image-700.jpg", category: "chargers" },
    { id: 6, name: "USB-C Cable", price: 2500, description: "Fast charging cable", image: "image-900.jpg", category: "chargers" },
    { id: 7, name: "Car Phone Holder", price: 4500, description: "Dashboard mount", image: "image-1.jpg", category: "accessories" },
    { id: 8, name: "Selfie Stick", price: 5000, description: "Bluetooth remote included", image: "image-600.jpg", category: "accessories" }
];

// Wishlist - Load from localStorage
let wishlist = JSON.parse(localStorage.getItem('hafeezWishlist')) || [];

// Cart - Load from localStorage
let cart = JSON.parse(localStorage.getItem('hafeezCart')) || [];

// ========== TOAST NOTIFICATION ==========
function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.style.cssText = `
        position: fixed;
        bottom: 30px;
        right: 30px;
        background: ${type === 'success' ? '#27ae60' : '#e74c3c'};
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 12px;
        z-index: 2000;
        animation: slideIn 0.3s ease;
        font-weight: 500;
        box-shadow: 0 5px 20px rgba(0,0,0,0.2);
    `;
    toast.innerHTML = message;
    document.body.appendChild(toast);
    setTimeout(() => {
        toast.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => { if (toast) toast.remove(); }, 300);
    }, 2000);
}

// ========== CART FUNCTIONS ==========
function updateCartCount() {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    document.querySelectorAll('#cartCount, #cartCountMobile, #mobileCartCount').forEach(el => {
        if (el) el.textContent = totalItems;
    });
}

function saveCart() {
    localStorage.setItem('hafeezCart', JSON.stringify(cart));
    updateCartCount();
}

function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    const existingItem = cart.find(item => item.id === productId);
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({ ...product, quantity: 1 });
    }
    saveCart();
    showToast(`${product.name} added to cart! 🛒`);
    if (document.getElementById('cartContainer')) displayCartItems();
    if (document.getElementById('cartTotal')) updateCartTotal();
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    saveCart();
    if (document.getElementById('cartContainer')) displayCartItems();
    if (document.getElementById('cartTotal')) updateCartTotal();
    showToast('Item removed from cart');
}

function updateCartTotal() {
    const totalSpan = document.getElementById('cartTotal');
    if (totalSpan) {
        const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        totalSpan.textContent = total.toLocaleString();
    }
}

// ========== WISHLIST FUNCTIONS ==========
function updateWishlistIcon(productId) {
    const wishlistBtn = document.querySelector(`.wishlist-btn[data-id="${productId}"]`);
    if (wishlistBtn) {
        if (wishlist.includes(productId)) {
            wishlistBtn.innerHTML = '<i class="fas fa-heart"></i>';
            wishlistBtn.style.color = '#e74c3c';
        } else {
            wishlistBtn.innerHTML = '<i class="far fa-heart"></i>';
            wishlistBtn.style.color = '#999';
        }
    }
}

function toggleWishlist(productId) {
    if (wishlist.includes(productId)) {
        wishlist = wishlist.filter(id => id !== productId);
        showToast('Removed from wishlist 💔');
    } else {
        wishlist.push(productId);
        showToast('Added to wishlist ❤️');
    }
    localStorage.setItem('hafeezWishlist', JSON.stringify(wishlist));
    updateWishlistIcon(productId);
}

// ========== UPDATE RESULTS COUNT ==========
function updateResultsCount(count) {
    const resultsSpan = document.querySelector('#resultsCount span');
    if (resultsSpan) {
        resultsSpan.textContent = `${count} Product${count !== 1 ? 's' : ''} Found`;
    }
}

// ========== DISPLAY FEATURED PRODUCTS (HOME PAGE) ==========
function displayFeaturedProducts() {
    const container = document.getElementById('featuredProducts');
    if (!container) return;
    const featured = products.slice(0, 4);
    container.innerHTML = featured.map(p => `
        <div class="product-card">
            <div class="product-img">
                <img src="${p.image}" alt="${p.name}" onerror="this.src='https://via.placeholder.com/300x250?text=${p.name}'">
                <button class="wishlist-btn" data-id="${p.id}" onclick="toggleWishlist(${p.id})">
                    <i class="${wishlist.includes(p.id) ? 'fas' : 'far'} fa-heart"></i>
                </button>
            </div>
            <div class="product-info">
                <div class="product-title">${p.name}</div>
                <div class="product-price">₦${p.price.toLocaleString()}</div>
                <button class="add-to-cart" data-id="${p.id}">Add to Cart</button>
            </div>
        </div>
    `).join('');
    document.querySelectorAll('.add-to-cart').forEach(btn => {
        btn.addEventListener('click', () => addToCart(parseInt(btn.dataset.id)));
    });
}

// ========== DISPLAY ALL PRODUCTS (PRODUCTS PAGE) ==========
function displayAllProducts() {
    const container = document.getElementById('productsContainer');
    if (!container) return;
    
    let filteredProducts = [...products];
    const sortSelect = document.getElementById('sortSelect');
    const categorySelect = document.getElementById('categorySelect');
    
    if (sortSelect && categorySelect) {
        const sortValue = sortSelect.value;
        const categoryValue = categorySelect.value;
        
        if (categoryValue !== 'all') {
            filteredProducts = filteredProducts.filter(p => p.category === categoryValue);
        }
        
        if (sortValue === 'price-low') filteredProducts.sort((a,b) => a.price - b.price);
        if (sortValue === 'price-high') filteredProducts.sort((a,b) => b.price - a.price);
        if (sortValue === 'name-asc') filteredProducts.sort((a,b) => a.name.localeCompare(b.name));
    }
    
    updateResultsCount(filteredProducts.length);
    
    container.innerHTML = filteredProducts.map(p => `
        <div class="product-card">
            <div class="product-img">
                <img src="${p.image}" alt="${p.name}" onerror="this.src='https://via.placeholder.com/300x250?text=${p.name}'">
                <button class="wishlist-btn" data-id="${p.id}" onclick="toggleWishlist(${p.id})">
                    <i class="${wishlist.includes(p.id) ? 'fas' : 'far'} fa-heart"></i>
                </button>
            </div>
            <div class="product-info">
                <div class="product-title">${p.name}</div>
                <div class="product-price">₦${p.price.toLocaleString()}</div>
                <div class="product-desc">${p.description}</div>
                <button class="add-to-cart" data-id="${p.id}">Add to Cart</button>
            </div>
        </div>
    `).join('');
    
    document.querySelectorAll('.add-to-cart').forEach(btn => {
        btn.addEventListener('click', () => addToCart(parseInt(btn.dataset.id)));
    });
}

// ========== DISPLAY CART ITEMS (CART PAGE) ==========
function displayCartItems() {
    const container = document.getElementById('cartContainer');
    if (!container) return;
    
    if (cart.length === 0) {
        container.innerHTML = '<div class="empty-cart" style="text-align:center; padding:3rem;">🛒 Your cart is empty<br><a href="products.html" class="btn-primary" style="display:inline-block; margin-top:1rem;">Continue Shopping</a></div>';
        return;
    }
    
    container.innerHTML = cart.map(item => `
        <div class="cart-item">
            <div class="cart-item-info">
                <strong>${item.name}</strong>
                <div class="cart-item-price-sm">₦${item.price.toLocaleString()} each</div>
            </div>
            <div class="cart-item-quantity">
                <button class="qty-btn" data-id="${item.id}" data-change="-1">-</button>
                <span>${item.quantity}</span>
                <button class="qty-btn" data-id="${item.id}" data-change="1">+</button>
            </div>
            <div class="cart-item-price">
                ₦${(item.price * item.quantity).toLocaleString()}
                <button class="remove-btn" data-id="${item.id}"><i class="fas fa-trash"></i></button>
            </div>
        </div>
    `).join('');
    
    document.querySelectorAll('.qty-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const id = parseInt(btn.dataset.id);
            const change = parseInt(btn.dataset.change);
            const item = cart.find(i => i.id === id);
            if (item) {
                item.quantity += change;
                if (item.quantity <= 0) {
                    removeFromCart(id);
                } else {
                    saveCart();
                    displayCartItems();
                    updateCartTotal();
                }
            }
        });
    });
    
    document.querySelectorAll('.remove-btn').forEach(btn => {
        btn.addEventListener('click', () => removeFromCart(parseInt(btn.dataset.id)));
    });
    updateCartTotal();
}

// ========== DISPLAY CHECKOUT SUMMARY (CHECKOUT PAGE) ==========
function displayCheckoutSummary() {
    const container = document.getElementById('checkoutItems');
    const totalSpan = document.getElementById('checkoutTotal');
    if (!container) return;
    
    if (cart.length === 0) {
        container.innerHTML = '<div class="empty-checkout">Your cart is empty</div>';
        if (totalSpan) totalSpan.textContent = '0';
        return;
    }
    
    container.innerHTML = cart.map(item => `
        <div class="checkout-item">
            <div class="checkout-item-info">
                <strong>${item.name}</strong>
                <div>Quantity: ${item.quantity}</div>
            </div>
            <div class="checkout-item-price">₦${(item.price * item.quantity).toLocaleString()}</div>
        </div>
    `).join('');
    
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    if (totalSpan) totalSpan.textContent = total.toLocaleString();
}

// ========== HANDLE CHECKOUT FORM ==========
function handleCheckout() {
    const form = document.getElementById('checkoutForm');
    if (!form) return;
    
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        if (cart.length === 0) { 
            showToast('Your cart is empty!', 'error'); 
            return; 
        }
        
        const name = form.querySelector('input[placeholder="Full Name"]');
        const email = form.querySelector('input[placeholder="Email Address"]');
        const address = form.querySelector('input[placeholder="Delivery Address"]');
        const phone = form.querySelector('input[placeholder="Phone Number"]');
        const payment = form.querySelector('select');
        
        if (!name.value || !email.value || !address.value || !phone.value || !payment.value) {
            showToast('Please fill all fields!', 'error');
            return;
        }
        
        showToast('✅ Order placed successfully! Thank you for shopping at HAFEEZ PHONE!', 'success');
        cart = [];
        saveCart();
        setTimeout(() => { window.location.href = 'index.html'; }, 2000);
    });
}

// ========== RESET FILTERS ==========
const resetBtn = document.getElementById('resetFilters');
if (resetBtn) {
    resetBtn.addEventListener('click', () => {
        const sortSelect = document.getElementById('sortSelect');
        const categorySelect = document.getElementById('categorySelect');
        if (sortSelect) sortSelect.value = 'default';
        if (categorySelect) categorySelect.value = 'all';
        displayAllProducts();
        showToast('Filters reset!', 'success');
    });
}

// ========== HAMBURGER MENU ==========
const hamburger = document.getElementById('hamburger');
const mobileNav = document.getElementById('mobileNav');
const closeMenu = document.getElementById('closeMenu');

if (hamburger && mobileNav && closeMenu) {
    hamburger.addEventListener('click', () => {
        mobileNav.classList.add('open');
    });
    closeMenu.addEventListener('click', () => {
        mobileNav.classList.remove('open');
    });
}

// ========== SEARCH OVERLAY ==========
const searchIcon = document.getElementById('searchIcon');
const searchOverlay = document.getElementById('searchOverlay');
const closeSearch = document.getElementById('closeSearch');
const searchInput = document.getElementById('searchInput');
const searchResults = document.getElementById('searchResults');

if (searchIcon && searchOverlay && closeSearch) {
    searchIcon.addEventListener('click', () => {
        searchOverlay.classList.add('active');
        if (searchInput) searchInput.focus();
    });
    closeSearch.addEventListener('click', () => {
        searchOverlay.classList.remove('active');
    });
}

if (searchInput && searchResults) {
    searchInput.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase();
        const filtered = products.filter(p => p.name.toLowerCase().includes(query));
        
        if (filtered.length > 0) {
            searchResults.innerHTML = filtered.map(p => `
                <div class="search-result-item">
                    <img src="${p.image}" onerror="this.src='https://via.placeholder.com/50'">
                    <div>
                        <strong>${p.name}</strong>
                        <span class="search-price">₦${p.price.toLocaleString()}</span>
                    </div>
                    <button class="search-add-btn" data-id="${p.id}">Add to Cart</button>
                </div>
            `).join('');
            
            document.querySelectorAll('.search-add-btn').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    addToCart(parseInt(btn.dataset.id));
                    searchOverlay.classList.remove('active');
                    if (searchInput) searchInput.value = '';
                    searchResults.innerHTML = '';
                });
            });
        } else {
            searchResults.innerHTML = '<div class="no-results">No products found</div>';
        }
    });
}

// ========== HERO SLIDER ==========
let currentSlide = 0;
const slides = document.querySelectorAll('.slide');
const dots = document.querySelectorAll('.dot');
const prevBtn = document.getElementById('prevSlide');
const nextBtn = document.getElementById('nextSlide');

function showSlide(index) {
    if (slides.length === 0) return;
    slides.forEach(s => s.classList.remove('active'));
    dots.forEach(d => d.classList.remove('active'));
    if (index < 0) index = slides.length - 1;
    if (index >= slides.length) index = 0;
    slides[index].classList.add('active');
    if (dots[index]) dots[index].classList.add('active');
    currentSlide = index;
}

if (prevBtn && nextBtn && slides.length > 0) {
    prevBtn.addEventListener('click', () => showSlide(currentSlide - 1));
    nextBtn.addEventListener('click', () => showSlide(currentSlide + 1));
    dots.forEach((dot, i) => {
        dot.addEventListener('click', () => showSlide(i));
    });
    setInterval(() => {
        showSlide(currentSlide + 1);
    }, 5000);
}

// ========== NEWSLETTER ==========
const newsletterForm = document.getElementById('newsletterForm');
if (newsletterForm) {
    newsletterForm.addEventListener('submit', (e) => {
        e.preventDefault();
        showToast('Thanks for subscribing! 📧');
        newsletterForm.reset();
    });
}

// ========== BACK TO TOP BUTTON ==========
const backToTop = document.getElementById('backToTop');
if (backToTop) {
    window.addEventListener('scroll', () => {
        if (window.scrollY > 300) {
            backToTop.classList.add('show');
        } else {
            backToTop.classList.remove('show');
        }
    });
    backToTop.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

// ========== CHECK CART BEFORE CHECKOUT ==========
const checkoutLink = document.getElementById('checkoutLink');
if (checkoutLink) {
    checkoutLink.addEventListener('click', (e) => {
        if (cart.length === 0) {
            e.preventDefault();
            showToast('Your cart is empty! Add some products first.', 'error');
        }
    });
}

// ========== WISHLIST ICON IN HEADER ==========
const wishlistIcon = document.getElementById('wishlistIcon');
if (wishlistIcon) {
    wishlistIcon.addEventListener('click', () => {
        const wishlistProducts = products.filter(p => wishlist.includes(p.id));
        if (wishlistProducts.length === 0) {
            showToast('Your wishlist is empty! ❤️', 'error');
        } else {
            let message = 'Wishlist: ';
            wishlistProducts.forEach(p => message += `${p.name}, `);
            showToast(message.slice(0, -2), 'success');
        }
    });
}

// ========== ADD EVENT LISTENERS FOR FILTERS ==========
const sortSelect = document.getElementById('sortSelect');
const categorySelect = document.getElementById('categorySelect');

if (sortSelect) {
    sortSelect.addEventListener('change', () => displayAllProducts());
}
if (categorySelect) {
    categorySelect.addEventListener('change', () => displayAllProducts());
}

// ========== INITIALIZE EVERYTHING ==========
document.addEventListener('DOMContentLoaded', function() {
    updateCartCount();
    displayFeaturedProducts();
    displayAllProducts();
    displayCartItems();
    displayCheckoutSummary();
    handleCheckout();
});