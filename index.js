document.addEventListener('DOMContentLoaded', () => {

    /* ==========================================================================
       1. STICKY HEADER & SCROLLSPY
       ========================================================================== */
    const header = document.querySelector('.main-header');
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('section[id]');

    window.addEventListener('scroll', () => {
        // Sticky header background
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }

        // Active link highlighting on scroll (Scrollspy)
        let currentSectionId = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop - 120;
            const sectionHeight = section.offsetHeight;
            if (window.scrollY >= sectionTop && window.scrollY < sectionTop + sectionHeight) {
                currentSectionId = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${currentSectionId}` || 
                (window.scrollY < 200 && link.getAttribute('href') === '#')) {
                link.classList.add('active');
            }
        });
    });

    /* ==========================================================================
       2. MOBILE HAMBURGER MENU
       ========================================================================== */
    const hamburgerBtn = document.getElementById('menu-hamburger-btn');
    const navbar = document.getElementById('navbar');

    if (hamburgerBtn && navbar) {
        hamburgerBtn.addEventListener('click', () => {
            navbar.classList.toggle('open');
            hamburgerBtn.classList.toggle('active');
        });

        // Close menu when clicking link
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                navbar.classList.remove('open');
                hamburgerBtn.classList.remove('active');
            });
        });

        // Close menu when clicking outside
        document.addEventListener('click', (e) => {
            if (!navbar.contains(e.target) && !hamburgerBtn.contains(e.target) && navbar.classList.contains('open')) {
                navbar.classList.remove('open');
                hamburgerBtn.classList.remove('active');
            }
        });
    }

    /* ==========================================================================
       3. SHOPPING CART SYSTEM
       ========================================================================== */
    let cart = JSON.parse(localStorage.getItem('la_piazza_cart')) || [];

    const cartToggleBtn = document.getElementById('cart-toggle-btn');
    const cartCloseBtn = document.getElementById('cart-close-btn');
    const cartSidebar = document.getElementById('cart-sidebar');
    const cartOverlay = document.getElementById('cart-overlay');
    const cartBody = document.getElementById('cart-body');
    const cartCount = document.getElementById('cart-count');
    const cartTotalPrice = document.getElementById('cart-total-price');
    const checkoutBtn = document.getElementById('checkout-btn');
    const addCartBtns = document.querySelectorAll('.add-to-cart-btn');

    // Sidebar open/close handlers
    function openCart() {
        cartSidebar.classList.add('open');
        cartOverlay.classList.add('open');
    }

    function closeCart() {
        cartSidebar.classList.remove('open');
        cartOverlay.classList.remove('open');
    }

    if (cartToggleBtn) cartToggleBtn.addEventListener('click', openCart);
    if (cartCloseBtn) cartCloseBtn.addEventListener('click', closeCart);
    if (cartOverlay) cartOverlay.addEventListener('click', closeCart);

    // Save cart to localstorage
    function saveCart() {
        localStorage.setItem('la_piazza_cart', JSON.stringify(cart));
        updateCartUI();
    }

    // Add to cart click
    addCartBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const id = btn.getAttribute('data-id');
            const name = btn.getAttribute('data-name');
            const price = parseInt(btn.getAttribute('data-price'));
            const img = btn.getAttribute('data-img');

            const existingItem = cart.find(item => item.id === id);

            if (existingItem) {
                existingItem.quantity += 1;
            } else {
                cart.push({ id, name, price, img, quantity: 1 });
            }

            saveCart();
            showToast(`تم إضافة ${name} إلى سلتك 🍕`, 'success');
        });
    });

    // Update cart elements in UI
    function updateCartUI() {
        // Update badge count
        const totalItemsCount = cart.reduce((sum, item) => sum + item.quantity, 0);
        cartCount.textContent = totalItemsCount;

        // Render items
        if (cart.length === 0) {
            cartBody.innerHTML = `
                <div class="empty-cart-message">
                    <i class="fa-solid fa-pizza-slice"></i>
                    <p>سلتك فارغة حالياً. ابدأ بإضافة البيتزا اللذيذة!</p>
                </div>
            `;
            cartTotalPrice.textContent = '0 DA';
            if (checkoutBtn) checkoutBtn.disabled = true;
            return;
        }

        if (checkoutBtn) checkoutBtn.disabled = false;

        let cartHTML = '';
        let totalSum = 0;

        cart.forEach(item => {
            const itemTotal = item.price * item.quantity;
            totalSum += itemTotal;

            cartHTML += `
                <div class="cart-item" data-id="${item.id}">
                    <img src="${item.img}" alt="${item.name}" class="cart-item-img">
                    <div class="cart-item-details">
                        <div class="cart-item-title">${item.name}</div>
                        <div class="cart-item-price">${item.price} DA</div>
                    </div>
                    <div class="cart-item-actions">
                        <button class="qty-btn qty-minus" data-id="${item.id}"><i class="fa-solid fa-minus"></i></button>
                        <span>${item.quantity}</span>
                        <button class="qty-btn qty-plus" data-id="${item.id}"><i class="fa-solid fa-plus"></i></button>
                        <button class="remove-item-btn" data-id="${item.id}" aria-label="حذف"><i class="fa-solid fa-trash-can"></i></button>
                    </div>
                </div>
            `;
        });

        cartBody.innerHTML = cartHTML;
        cartTotalPrice.textContent = `${totalSum} DA`;

        // Wire quantity & remove buttons
        document.querySelectorAll('.qty-minus').forEach(btn => {
            btn.addEventListener('click', () => changeQuantity(btn.getAttribute('data-id'), -1));
        });

        document.querySelectorAll('.qty-plus').forEach(btn => {
            btn.addEventListener('click', () => changeQuantity(btn.getAttribute('data-id'), 1));
        });

        document.querySelectorAll('.remove-item-btn').forEach(btn => {
            btn.addEventListener('click', () => removeItem(btn.getAttribute('data-id')));
        });
    }

    function changeQuantity(id, change) {
        const item = cart.find(item => item.id === id);
        if (!item) return;

        item.quantity += change;

        if (item.quantity <= 0) {
            removeItem(id);
        } else {
            saveCart();
        }
    }

    function removeItem(id) {
        const item = cart.find(item => item.id === id);
        const name = item ? item.name : '';
        cart = cart.filter(item => item.id !== id);
        saveCart();
        if (name) showToast(`تمت إزالة ${name} من السلة`, 'order');
    }

    // Initialize Cart UI
    updateCartUI();

    /* ==========================================================================
       4. ORDER CHECKOUT MODAL
       ========================================================================== */
    const checkoutModal = document.getElementById('checkout-modal');
    const modalCloseBtn = document.getElementById('modal-close-btn');
    const checkoutForm = document.getElementById('checkout-form');
    const orderSummaryList = document.getElementById('order-summary-list');
    const summaryTotalPrice = document.getElementById('summary-total-price');

    if (checkoutBtn && checkoutModal) {
        checkoutBtn.addEventListener('click', () => {
            if (cart.length === 0) return;
            
            closeCart();
            
            // Build checkout summary list
            let summaryHTML = '';
            let totalSum = 0;

            cart.forEach(item => {
                const itemTotal = item.price * item.quantity;
                totalSum += itemTotal;
                summaryHTML += `
                    <li>
                        <span>${item.name} × ${item.quantity}</span>
                        <span>${itemTotal} DA</span>
                    </li>
                `;
            });

            orderSummaryList.innerHTML = summaryHTML;
            summaryTotalPrice.textContent = `${totalSum} DA`;
            
            // Open Modal
            checkoutModal.classList.add('open');
        });
    }

    function closeModal() {
        if (checkoutModal) checkoutModal.classList.remove('open');
    }

    if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeModal);
    window.addEventListener('click', (e) => {
        if (e.target === checkoutModal) {
            closeModal();
        }
    });

    // Form Submission
    if (checkoutForm) {
        checkoutForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const name = document.getElementById('checkout-name').value;
            const phone = document.getElementById('checkout-phone').value;
            const address = document.getElementById('checkout-address').value;
            
            // Log for simulator/demo purpose
            console.log('Order submitted:', { name, phone, address, items: cart });
            
            // Toast & UI Updates
            showToast(`تم إرسال طلبك بنجاح يا ${name}! 🚚 سنصلك في أقرب وقت.`, 'order');
            
            // Reset
            cart = [];
            saveCart();
            checkoutForm.reset();
            closeModal();
        });
    }

    /* ==========================================================================
       5. FAQ ACCORDION
       ========================================================================== */
    const accordionHeaders = document.querySelectorAll('.accordion-header');

    accordionHeaders.forEach(header => {
        header.addEventListener('click', () => {
            const item = header.parentElement;
            const body = item.querySelector('.accordion-body');
            const isActive = item.classList.contains('active');

            // Collapse other accordion items
            document.querySelectorAll('.accordion-item').forEach(accItem => {
                if (accItem !== item) {
                    accItem.classList.remove('active');
                    accItem.querySelector('.accordion-body').style.maxHeight = null;
                }
            });

            // Toggle active item
            if (isActive) {
                item.classList.remove('active');
                body.style.maxHeight = null;
            } else {
                item.classList.add('active');
                body.style.maxHeight = body.scrollHeight + 'px';
            }
        });
    });

    /* ==========================================================================
       6. RESERVATION FORM HANDLER
       ========================================================================== */
    const reservationForm = document.getElementById('reservation-form');

    if (reservationForm) {
        // Set default minimum date to today
        const dateInput = document.getElementById('res-date');
        if (dateInput) {
            const today = new Date();
            const year = today.getFullYear();
            const month = String(today.getMonth() + 1).padStart(2, '0');
            const day = String(today.getDate()).padStart(2, '0');
            const hours = String(today.getHours()).padStart(2, '0');
            const minutes = String(today.getMinutes()).padStart(2, '0');
            
            // Format: YYYY-MM-DDThh:mm
            dateInput.min = `${year}-${month}-${day}T${hours}:${minutes}`;
        }

        reservationForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const name = document.getElementById('res-name').value;
            const guests = document.getElementById('res-guests').value;
            const date = new Date(document.getElementById('res-date').value);

            // Options to format date
            const options = { weekday: 'long', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' };
            const formattedDate = date.toLocaleDateString('ar-DZ', options);

            console.log('Reservation booked:', { name, guests, date });

            showToast(`تم تأكيد حجز طاولة لـ ${guests} أفراد باسم ${name} في ${formattedDate} 🍽️`, 'success');
            reservationForm.reset();
        });
    }

    /* ==========================================================================
       7. HERO PARALLAX EFFECTS
       ========================================================================== */
    const heroVisual = document.querySelector('.hero-visual');
    const heroPizzaImg = document.querySelector('.hero-pizza-img');

    if (heroVisual && heroPizzaImg) {
        heroVisual.addEventListener('mousemove', (e) => {
            const width = heroVisual.offsetWidth;
            const height = heroVisual.offsetHeight;
            const mouseX = e.offsetX - (width / 2);
            const mouseY = e.offsetY - (height / 2);

            // Calculate movement amount
            const moveX = (mouseX / width) * 20; // max 20px
            const moveY = (mouseY / height) * 20;

            // Apply style transformations
            heroPizzaImg.style.transform = `translate(${moveX}px, ${moveY}px) rotate(${moveX * 0.5}deg)`;
        });

        heroVisual.addEventListener('mouseleave', () => {
            heroPizzaImg.style.transform = '';
        });
    }

    /* ==========================================================================
       8. TOAST NOTIFICATION UTILITY
       ========================================================================== */
    function showToast(message, type = 'success') {
        const toastContainer = document.getElementById('toast-container');
        if (!toastContainer) return;

        // Create element
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        
        let iconClass = 'fa-circle-check';
        if (type === 'order') {
            iconClass = 'fa-truck-fast';
        }
        
        toast.innerHTML = `
            <i class="fa-solid ${iconClass}"></i>
            <span>${message}</span>
        `;

        // Append
        toastContainer.appendChild(toast);

        // Remove toast after animation completes
        setTimeout(() => {
            toast.style.animation = 'toastIn 0.3s cubic-bezier(0.34, 1.56, 0.64, 1) reverse forwards';
            setTimeout(() => {
                toast.remove();
            }, 300);
        }, 4000);
    }
});
