document.addEventListener('DOMContentLoaded', () => {
  // Initialize Lucide Icons
  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }

  // Navbar background change on scroll for the marketplace
  const navbar = document.querySelector('.navbar');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 10) {
      navbar.style.background = 'rgba(17, 17, 22, 0.95)';
      navbar.style.boxShadow = '0 4px 30px rgba(0, 0, 0, 0.5)';
      navbar.style.borderBottom = '1px solid rgba(203, 163, 101, 0.2)';
    } else {
      navbar.style.background = 'var(--surface)';
      navbar.style.boxShadow = 'none';
      navbar.style.borderBottom = '1px solid var(--border-color)';
    }
  });

  // Simple Favorite button toggle interaction
  const favBtns = document.querySelectorAll('.favorite-btn');
  favBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const icon = btn.querySelector('svg');
      if (btn.style.color === 'rgb(239, 68, 68)') {
        btn.style.color = '#fff';
        icon.setAttribute('fill', 'none');
      } else {
        btn.style.color = '#ef4444'; // Red
        icon.setAttribute('fill', '#ef4444');
      }
    });
  });

  // ==========================================
  // AUTHENTICATION LOGIC (Registration & Login)
  // ==========================================

  // Registration Modal Elements
  const registerModal = document.getElementById('registerModal');
  const openRegisterModal = document.getElementById('openRegisterModal');
  const closeRegisterModal = document.getElementById('closeRegisterModal');
  const registerStep1 = document.getElementById('registerStep1');
  const registerStep2 = document.getElementById('registerStep2');
  const registerStep3 = document.getElementById('registerStep3');

  const regEmailInput = document.getElementById('regEmailInput');
  const regSendOtpBtn = document.getElementById('regSendOtpBtn');
  const regDisplayEmail = document.getElementById('regDisplayEmail');
  const regOtpInputs = document.querySelectorAll('#regOtpInputs .otp-digit');
  const regVerifyOtpBtn = document.getElementById('regVerifyOtpBtn');
  const regBackBtn = document.getElementById('regBackBtn');
  const regNewPasswordInput = document.getElementById('regNewPasswordInput');
  const GoToLoginFromRegBtn = document.getElementById('GoToLoginFromRegBtn');

  // Login Modal Elements
  const loginModal = document.getElementById('loginModal');
  const openLoginModal = document.getElementById('openLoginModal');
  const closeLoginModal = document.getElementById('closeLoginModal');
  const loginStep1 = document.getElementById('loginStep1');
  const loginStep2 = document.getElementById('loginStep2');
  const loginEmailInput = document.getElementById('loginEmailInput');
  const loginPasswordInput = document.getElementById('loginPasswordInput');
  const loginSubmitBtn = document.getElementById('loginSubmitBtn');

  const loginDisplayEmail = document.getElementById('loginDisplayEmail');
  const loginOtpInputs = document.querySelectorAll('#loginOtpInputs .otp-digit');
  const loginVerifyOtpBtn = document.getElementById('loginVerifyOtpBtn');
  const loginBackBtn = document.getElementById('loginBackBtn');

  // Open/Close Handlers
  if (openRegisterModal) {
    openRegisterModal.addEventListener('click', () => {
      registerModal.classList.add('active');
      setTimeout(() => regEmailInput.focus(), 100);
    });
  }

  if (closeRegisterModal) {
    closeRegisterModal.addEventListener('click', () => {
      registerModal.classList.remove('active');
      setTimeout(resetRegModal, 300);
    });
  }

  if (openLoginModal) {
    openLoginModal.addEventListener('click', () => {
      loginModal.classList.add('active');
      setTimeout(() => loginEmailInput.focus(), 100);
    });
  }

  if (closeLoginModal) {
    closeLoginModal.addEventListener('click', () => {
      loginModal.classList.remove('active');
      setTimeout(() => {
        if (loginStep1 && loginStep2) {
          loginStep1.style.display = 'block';
          loginStep2.style.display = 'none';
        }
        loginEmailInput.value = '';
        loginPasswordInput.value = '';
        if (loginOtpInputs) loginOtpInputs.forEach(i => i.value = '');
      }, 300);
    });
  }

  window.addEventListener('click', (e) => {
    if (e.target === registerModal) closeRegisterModal.click();
    if (e.target === loginModal) closeLoginModal.click();
    if (e.target === cartModal) closeCartModal.click();
    if (typeof provenanceModal !== 'undefined' && e.target === provenanceModal) closeProvenanceModal.click();
  });

  // --- Provenance Modal Logic ---
  const provenanceModal = document.getElementById('provenanceModal');
  const closeProvenanceModal = document.getElementById('closeProvenanceModal');
  const provenanceBtns = document.querySelectorAll('.view-provenance-btn');

  if (provenanceBtns) {
    provenanceBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        if (provenanceModal) provenanceModal.classList.add('active');
      });
    });
  }

  if (closeProvenanceModal) {
    closeProvenanceModal.addEventListener('click', () => {
      if (provenanceModal) provenanceModal.classList.remove('active');
    });
  }

  function resetRegModal() {
    registerStep1.style.display = 'block';
    registerStep2.style.display = 'none';
    registerStep3.style.display = 'none';
    regEmailInput.value = '';
    regOtpInputs.forEach(i => i.value = '');
    if (regNewPasswordInput) regNewPasswordInput.value = '';
  }

  // --- Registration Flow ---

  // OTP Input Auto-advance logic
  regOtpInputs.forEach((input, index) => {
    input.addEventListener('input', (e) => {
      if (e.target.value && index < regOtpInputs.length - 1) regOtpInputs[index + 1].focus();
    });
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Backspace' && !e.target.value && index > 0) regOtpInputs[index - 1].focus();
    });
  });

  if (regSendOtpBtn) {
    regSendOtpBtn.addEventListener('click', async () => {
      const email = regEmailInput.value.trim();
      if (!email) return alert('Please enter a valid email.');

      regSendOtpBtn.textContent = 'Sending...';
      regSendOtpBtn.disabled = true;
      try {
        const res = await fetch('/api/start-register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email })
        });
        const data = await res.json();

        if (res.ok && data.success) {
          regDisplayEmail.textContent = email;
          registerStep1.style.display = 'none';
          registerStep2.style.display = 'block';
          regOtpInputs[0].focus();
        } else {
          alert(data.error || 'Failed to send OTP.');
        }
      } catch (err) {
        alert('Server unreachable. Is Python running?');
      } finally {
        regSendOtpBtn.textContent = 'Send OTP';
        regSendOtpBtn.disabled = false;
      }
    });
  }

  if (regVerifyOtpBtn) {
    regVerifyOtpBtn.addEventListener('click', async () => {
      const email = regEmailInput.value.trim();
      const otp = Array.from(regOtpInputs).map(i => i.value).join('');
      const password = regNewPasswordInput ? regNewPasswordInput.value.trim() : '';

      if (otp.length !== 4) return alert('Enter full 4-digit OTP.');
      if (!password || password.length < 6) return alert('Please enter a password of at least 6 characters.');

      regVerifyOtpBtn.textContent = 'Creating...';
      regVerifyOtpBtn.disabled = true;
      try {
        const res = await fetch('/api/verify-register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, otp, password })
        });
        const data = await res.json();

        if (res.ok && data.success) {
          registerStep2.style.display = 'none';
          registerStep3.style.display = 'block';
        } else {
          alert(data.error || 'Invalid OTP or Registration Failed.');
        }
      } catch (err) {
        alert('Error verifying OTP.');
      } finally {
        regVerifyOtpBtn.textContent = 'Create Account';
        regVerifyOtpBtn.disabled = false;
      }
    });
  }

  if (regBackBtn) {
    regBackBtn.addEventListener('click', () => {
      registerStep2.style.display = 'none';
      registerStep1.style.display = 'block';
      regOtpInputs.forEach(i => i.value = '');
    });
  }

  if (GoToLoginFromRegBtn) {
    GoToLoginFromRegBtn.addEventListener('click', () => {
      const email = regEmailInput.value.trim();
      closeRegisterModal.click();

      setTimeout(() => {
        openLoginModal.click();
        loginEmailInput.value = email;
        loginPasswordInput.focus();
      }, 400);
    });
  }

  // --- Login Flow ---
  if (loginSubmitBtn) {
    loginSubmitBtn.addEventListener('click', async () => {
      const email = loginEmailInput.value.trim();
      const password = loginPasswordInput.value.trim();
      if (!email || !password) return alert('Email and Password required.');

      loginSubmitBtn.textContent = 'Logging in...';
      loginSubmitBtn.disabled = true;

      try {
        const res = await fetch('/api/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password })
        });
        const data = await res.json();

        if (res.ok && data.success) {
          finalizeLogin(email);
        } else {
          alert(data.error || 'Invalid credentials.');
        }
      } catch (err) {
        alert('Error logging in. Server might be down.');
      } finally {
        loginSubmitBtn.textContent = 'Secure Login';
        loginSubmitBtn.disabled = false;
      }
    });
  }


  let currentUserEmail = null;

  function finalizeLogin(email) {
    currentUserEmail = email;
    alert('Logged in Successfully!');
    closeLoginModal.click();

    // Transform Navbar Buttons into User Profile
    const navActions = document.querySelector('.nav-actions');
    navActions.innerHTML = `
      <a href="#" class="icon-link"><i data-lucide="bell"></i></a>
      <button class="btn btn-outline sell-btn" style="padding: 0.5rem 1rem;">
          <i data-lucide="plus-circle" style="width: 18px; margin-right: 4px;"></i> Sell
      </button>
      <button class="btn btn-ghost" onclick="location.reload()" title="Logout">
          <i data-lucide="log-out" style="width: 20px;"></i>
      </button>
      <div id="openCartBtn" class="cart-icon">
        <i data-lucide="shopping-cart"></i>
        <span id="cartCount" class="cart-badge">${cartCountVal}</span>
      </div>
    `;
    lucide.createIcons();
    
    // Explicitly re-attach cart listener
    document.getElementById('openCartBtn').addEventListener('click', () => {
      cartModal.classList.add('active');
    });
  }

  // --- Filtering Logic ---
  const cbTypes = document.querySelectorAll('.cb-type');
  const cbConditions = document.querySelectorAll('.cb-condition');
  const cbRepairs = document.querySelectorAll('.cb-repair');
  const priceMin = document.getElementById('priceMin');
  const priceMax = document.getElementById('priceMax');
  const listingCards = document.querySelectorAll('.listing-card');
  const catLinks = document.querySelectorAll('.cat-link');

  function filterListings() {
    const activeTypes = Array.from(cbTypes).filter(cb => cb.checked).map(cb => cb.value);
    const activeConditions = Array.from(cbConditions).filter(cb => cb.checked).map(cb => cb.value);
    const activeRepairs = Array.from(cbRepairs).filter(cb => cb.checked).map(cb => cb.value);
    
    const minP = priceMin.value ? parseFloat(priceMin.value) : 0;
    const maxP = priceMax.value ? parseFloat(priceMax.value) : Infinity;

    const activeCatLink = document.querySelector('.cat-link.active');
    const activeCat = activeCatLink ? activeCatLink.getAttribute('data-filter') : 'all';

    listingCards.forEach(card => {
      const type = card.getAttribute('data-type');
      const condition = card.getAttribute('data-condition');
      const repair = card.getAttribute('data-repair');
      const category = card.getAttribute('data-category') || '';
      const price = parseFloat(card.getAttribute('data-price')) || 0;

      let show = true;

      if (activeCat !== 'all' && !category.includes(activeCat)) show = false;
      if (activeTypes.length > 0 && !activeTypes.includes(type)) show = false;
      if (activeConditions.length > 0 && !activeConditions.includes(condition)) show = false;
      if (repair !== 'none' && activeRepairs.length > 0 && !activeRepairs.includes(repair)) {
        show = false;
      }
      if (type === 'sale') {
        if (price < minP || price > maxP) show = false;
      }

      card.style.display = show ? 'flex' : 'none';
    });
  }

  [...cbTypes, ...cbConditions, ...cbRepairs].forEach(cb => {
    cb.addEventListener('change', filterListings);
  });
  
  if (priceMin) priceMin.addEventListener('input', filterListings);
  if (priceMax) priceMax.addEventListener('input', filterListings);

  if (catLinks) {
    catLinks.forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        catLinks.forEach(l => l.classList.remove('active'));
        link.classList.add('active');
        filterListings();
      });
    });
  }

  filterListings();

  // --- Multi-Photo Carousels (Dynamic Generation) ---
  const imageWrappers = document.querySelectorAll('.card-image-wrapper');
  imageWrappers.forEach(wrapper => {
    const originalImg = wrapper.querySelector('img');
    if (originalImg) {
      // Create scroller
      const scroller = document.createElement('div');
      scroller.className = 'image-scroller';
      
      // Move original into slide
      const slide1 = document.createElement('div');
      slide1.className = 'slide';
      slide1.appendChild(originalImg.cloneNode()); // Clone for safety
      scroller.appendChild(slide1);

      // Create Detail Shot (zoomed)
      const slide2 = document.createElement('div');
      slide2.className = 'slide';
      const img2 = originalImg.cloneNode();
      img2.style.transform = 'scale(1.8) translate(10%, -10%)';
      img2.alt = (originalImg.alt || 'Item') + ' - Detail Shot';
      slide2.appendChild(img2);
      scroller.appendChild(slide2);

      // Create Alternate Angle (flipped)
      const slide3 = document.createElement('div');
      slide3.className = 'slide';
      const img3 = originalImg.cloneNode();
      img3.style.transform = 'scaleX(-1)';
      img3.alt = (originalImg.alt || 'Item') + ' - Alternate View';
      slide3.appendChild(img3);
      scroller.appendChild(slide3);

      // Remove the original floating img
      originalImg.remove();
      wrapper.insertBefore(scroller, wrapper.firstChild);
      
      // Add optional scroll indicator dots
      const dots = document.createElement('div');
      dots.className = 'scroll-indicator';
      dots.innerHTML = '<span></span><span></span><span></span>';
      wrapper.appendChild(dots);
    }
  });

  // ==========================================
  // SHOPPING CART LOGIC
  // ==========================================
  let cart = JSON.parse(localStorage.getItem('patina_cart')) || [];
  
  // ==========================================
  // CUSTOM LISTINGS PERSISTENCE
  // ==========================================
  const listingsGrid = document.querySelector('.listings-grid');
  const getCustomListings = () => JSON.parse(localStorage.getItem('patinaCustomListings') || '[]');
  const saveCustomListing = (item) => {
    const listings = getCustomListings();
    listings.unshift(item);
    localStorage.setItem('patinaCustomListings', JSON.stringify(listings));
  };

  const renderProductCard = (item, isCustom = false) => {
    const productCard = document.createElement('div');
    productCard.className = 'listing-card';
    
    const priceHTML = item.isSale ? `
       <div class="price-container">
        <div class="item-price current">₹${parseFloat(item.price).toLocaleString('en-IN')}</div>
        <div class="badge sale-tag">SALE</div>
      </div>
    ` : `<div class="item-price">₹${parseFloat(item.price).toLocaleString('en-IN')}</div>`;

    productCard.innerHTML = `
      <div class="card-image-wrapper">
        <div class="card-badges">
          <span class="badge history"><i data-lucide="history"></i> ${item.logs ? item.logs.length : 0} Log Entries</span>
          <span class="badge ${item.isSale ? 'sale-tag' : 'sale'}">${item.isSale ? 'PROMOTIONAL SALE' : 'New Listing'}</span>
        </div>
        <img src="${item.image}" alt="${item.title}" />
        <button class="favorite-btn"><i data-lucide="heart"></i></button>
      </div>
      <div class="card-content">
        <h3 class="item-title"><span style="color:var(--accent); font-weight:800;">${item.brand ? item.brand.toUpperCase() : 'ARCHIVAL'}</span> ${item.title}</h3>
        ${priceHTML}
        <div class="item-specs">
          <span>Size: ${item.size || 'N/A'}</span>
          <span>•</span>
          <span>Category: ${item.category.toUpperCase()}</span>
        </div>
        <div class="seller-info">
            <div class="seller-avatar" style="background:var(--accent)">U</div>
            <div class="seller-details">
                <span class="seller-name">Current_User</span>
                <span class="seller-rating">★ 5.0 (New Seller)</span>
            </div>
            <span class="item-location">India</span>
        </div>
      </div>
      <div class="card-footer" style="display: flex; gap: 0.5rem; flex-wrap: wrap;">
        <button class="btn btn-secondary flex-grow view-provenance-btn">Provenance</button>
        <button class="btn btn-primary add-to-cart-btn" 
          data-id="${item.id}" 
          data-title="${item.title}" 
          data-price="${item.price}" 
          data-image="${item.image}">
          <i data-lucide="shopping-cart" style="width: 16px; height: 16px;"></i>
        </button>
        ${isCustom ? `
          <button class="btn btn-outline delete-listing-btn" style="border-color: #ef4444; color: #ef4444; min-width: 44px; padding: 0.5rem;">
            <i data-lucide="trash-2" style="width: 16px; height: 16px;"></i>
          </button>
        ` : ''}
      </div>
    `;

    if (listingsGrid) {
      if (isCustom) listingsGrid.prepend(productCard);
      else listingsGrid.appendChild(productCard);
      
      lucide.createIcons();
      
      // Re-attach add to cart listener
      productCard.querySelector('.add-to-cart-btn').addEventListener('click', () => {
         cart.push({ id: item.id, title: item.title, price: item.price, image: item.image });
         saveAndRefreshCart();
      });

      // Handle custom deletion
      if (isCustom) {
        productCard.querySelector('.delete-listing-btn').addEventListener('click', () => {
          if (confirm('Are you sure you want to remove this listing?')) {
            const listings = getCustomListings().filter(l => l.id !== item.id);
            localStorage.setItem('patinaCustomListings', JSON.stringify(listings));
            productCard.remove();
          }
        });
      }
    }
  };

  const loadCustomListings = () => {
    const listings = getCustomListings();
    listings.forEach(item => renderProductCard(item, true));
  };

  loadCustomListings();
  
  const cartModal = document.getElementById('cartModal');
  const openCartBtn = document.getElementById('openCartBtn');
  const closeCartModal = document.getElementById('closeCartModal');
  const cartCount = document.getElementById('cartCount');
  const cartItemsList = document.getElementById('cartItemsList');
  const cartTotal = document.getElementById('cartTotal');
  const checkoutBtn = document.getElementById('checkoutBtn');
  const cartView = document.getElementById('cartView');
  const purchaseSuccess = document.getElementById('purchaseSuccess');
  const closeSuccessBtn = document.getElementById('closeSuccessBtn');

  // Checkout Step Elements
  const checkoutStep1 = document.getElementById('checkoutStep1');
  const checkoutStep2 = document.getElementById('checkoutStep2');
  const nextToPaymentBtn = document.getElementById('nextToPaymentBtn');
  const backToAddressBtn = document.getElementById('backToAddressBtn');
  const shipSummaryName = document.querySelector('#shipSummaryName span');

  function updateCartUI() {
    // Update count badge
    cartCount.textContent = cart.length;
    
    // Clear list
    cartItemsList.innerHTML = '';
    
    if (cart.length === 0) {
      cartItemsList.innerHTML = '<div class="empty-cart-msg">Your cart is currently empty.</div>';
    } else {
      let subtotal = 0;
      
      cart.forEach((item, index) => {
        subtotal += parseFloat(item.price);
        const itemEl = document.createElement('div');
        itemEl.className = 'cart-item-checkout';
        itemEl.innerHTML = `
          <img src="${item.image}" alt="${item.title}" class="checkout-item-img">
          <div class="checkout-item-info">
            <h4 class="checkout-item-title">${item.title}</h4>
            <div class="checkout-item-price">$${item.price}</div>
          </div>
          <button class="remove-item" data-index="${index}" style="background:transparent; border:none; color:var(--text-secondary); cursor:pointer;"><i data-lucide="x" style="width:14px;"></i></button>
        `;
        cartItemsList.appendChild(itemEl);
      });
      
      const shipping = 500;
      const checkoutSubtotal = document.getElementById('checkoutSubtotal');
      if (checkoutSubtotal) checkoutSubtotal.textContent = `₹${subtotal.toLocaleString('en-IN')}`;
      if (cartTotal) cartTotal.textContent = `₹${(subtotal + shipping).toLocaleString('en-IN')}`;
      
      // Re-initialize icons for the new remove buttons
      lucide.createIcons();
      
      // Add remove listeners
      document.querySelectorAll('.remove-item').forEach(btn => {
        btn.addEventListener('click', () => {
          const idx = parseInt(btn.getAttribute('data-index'));
          cart.splice(idx, 1);
          saveAndRefreshCart();
        });
      });
    }
  }

  function saveAndRefreshCart() {
    localStorage.setItem('patina_cart', JSON.stringify(cart));
    updateCartUI();
  }

  // Add to cart button listeners
  const addToCartBtns = document.querySelectorAll('.add-to-cart-btn');
  addToCartBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const id = btn.getAttribute('data-id');
      const title = btn.getAttribute('data-title');
      const price = btn.getAttribute('data-price');
      const image = btn.getAttribute('data-image');
      
      // Check if already in cart
      if (cart.some(item => item.id === id)) {
        alert('This unique garment is already in your cart!');
        return;
      }
      
      cart.push({ id, title, price, image });
      saveAndRefreshCart();
      
      // Visual feedback
      const originalIcon = btn.innerHTML;
      btn.innerHTML = '<i data-lucide="check"></i>';
      btn.style.background = '#10b981';
      lucide.createIcons();
      
      setTimeout(() => {
        btn.innerHTML = originalIcon;
        btn.style.background = '';
        lucide.createIcons();
      }, 1500);
    });
  });

  // Cart Modal Open/Close
  if (openCartBtn) {
    openCartBtn.addEventListener('click', (e) => {
      e.preventDefault();
      cartModal.classList.add('active');
      cartView.style.display = 'block';
      purchaseSuccess.style.display = 'none';
      checkoutStep1.style.display = 'block';
      checkoutStep2.style.display = 'none';
      updateCartUI();
    });
  }

  if (closeCartModal) {
    closeCartModal.addEventListener('click', () => {
      cartModal.classList.remove('active');
    });
  }

  // Checkout Navigation Logic
  if (nextToPaymentBtn) {
    nextToPaymentBtn.addEventListener('click', () => {
      const name = document.getElementById('shipName').value.trim();
      const addr = document.getElementById('shipAddress').value.trim();
      
      if (!name || !addr) return alert('Please provide your name and address.');
      if (cart.length === 0) return alert('Your cart is empty.');

      shipSummaryName.textContent = name;
      checkoutStep1.style.display = 'none';
      checkoutStep2.style.display = 'block';
    });
  }

  if (backToAddressBtn) {
    backToAddressBtn.addEventListener('click', () => {
      checkoutStep2.style.display = 'none';
      checkoutStep1.style.display = 'block';
    });
  }

  if (checkoutBtn) {
    checkoutBtn.addEventListener('click', async () => {
      checkoutBtn.disabled = true;
      checkoutBtn.textContent = 'Finalizing Order...';
      
      const totalAmount = cartTotal.textContent.replace('$', '');
      
      try {
        const res = await fetch('/api/purchase', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email: currentUserEmail || 'collector@patina.com',
                cart: cart,
                total: totalAmount
            })
        });
        
        const data = await res.json();
        
        if (res.ok && data.success) {
            cart = [];
            saveAndRefreshCart();
            cartView.style.display = 'none';
            purchaseSuccess.style.display = 'block';
            lucide.createIcons();
        } else {
            alert('Purchase Failed: ' + data.error);
        }
      } catch (err) {
          alert('Error connecting to the payment network.');
      } finally {
        checkoutBtn.disabled = false;
        checkoutBtn.textContent = 'Complete Purchase';
      }
    });
  }

  // ==========================================
  // SELL & DOCUMENT LOGIC
  // ==========================================
  const sellModal = document.getElementById('sellModal');
  const closeSellModal = document.getElementById('closeSellModal');
  const addProvenanceBtn = document.getElementById('addProvenanceBtn');
  const provenanceLogsList = document.getElementById('provenanceLogsList');
  const listItemBtn = document.getElementById('listItemBtn');
  const logCountBadge = document.getElementById('logCountBadge');
  
  // Preview Elements
  const previewTitle = document.getElementById('previewTitle');
  const previewPrice = document.getElementById('previewPrice');
  const previewBrand = document.getElementById('previewBrand');
  const previewCategory = document.getElementById('previewCategory');
  const previewImg = document.getElementById('previewImg');
  const previewBadge = document.getElementById('previewBadge');

  const sellBrand = document.getElementById('sellBrand');
  const sellTitle = document.getElementById('sellTitle');
  const sellPrice = document.getElementById('sellPrice');
  const sellCategory = document.getElementById('sellCategory');
  const sellImageUpload = document.getElementById('sellImageUpload');
  const sellIsSale = document.getElementById('sellIsSale');
  
  let currentProvenanceLogs = [];
  let uploadedImageDataUrl = null;

  // Real-time Preview Logic
  if (sellBrand) {
    sellBrand.addEventListener('input', () => {
      previewBrand.textContent = sellBrand.value.toUpperCase() || 'BRAND';
    });
  }
  if (sellTitle) {
    sellTitle.addEventListener('input', () => {
      previewTitle.textContent = sellTitle.value || 'Selvedge Piece Name';
    });
  }
  if (sellPrice) {
    sellPrice.addEventListener('input', () => {
      const isSale = sellIsSale && sellIsSale.checked;
      const val = sellPrice.value || '0';
      if (isSale) {
        previewPrice.innerHTML = `
          <div class="price-container">
            <span class="item-price current">₹${val}</span>
            <span class="badge sale-tag">SALE</span>
          </div>
        `;
      } else {
        previewPrice.textContent = `₹${val}`;
      }
    });
  }
  if (sellIsSale) {
    sellIsSale.addEventListener('change', () => {
      // Trigger price update to reflect sale
      sellPrice.dispatchEvent(new Event('input'));
    });
  }


  // Open Sell Modal from Navbar
  document.addEventListener('click', (e) => {
    if (e.target.closest('.sell-btn')) {
      sellModal.classList.add('active');
    }
  });

  if (closeSellModal) {
    closeSellModal.addEventListener('click', () => {
      sellModal.classList.remove('active');
    });
  }

  if (addProvenanceBtn) {
    addProvenanceBtn.addEventListener('click', () => {
      const type = document.getElementById('logType').value;
      const date = document.getElementById('logDate').value.trim();
      const desc = document.getElementById('logDesc').value.trim();
      
      if (!date || !desc) return alert('Please provide a date and description.');
      
      const log = { type, date, desc, id: Date.now() };
      currentProvenanceLogs.push(log);
      renderProvenanceLogs();
      
      // Clear inputs
      document.getElementById('logDate').value = '';
      document.getElementById('logDesc').value = '';
    });
  }

  function renderProvenanceLogs() {
    provenanceLogsList.innerHTML = '';
    const logCount = currentProvenanceLogs.length;
    
    // Update Badges
    if (logCountBadge) logCountBadge.textContent = `${logCount} Logs`;
    if (previewBadge) previewBadge.innerHTML = `<i data-lucide="history"></i> ${logCount} Logs`;

    currentProvenanceLogs.forEach(log => {
      const logEl = document.createElement('div');
      logEl.className = 'log-entry-item';
      
      let icon = 'history';
      if (log.type === 'repair') icon = 'hammer';
      if (log.type === 'wash') icon = 'droplets';
      
      logEl.innerHTML = `
        <div class="log-entry-icon"><i data-lucide="${icon}" style="width:16px;"></i></div>
        <div class="log-entry-details">
          <h4>${log.type.charAt(0).toUpperCase() + log.type.slice(1)}</h4>
          <span class="log-date">${log.date}</span>
          <p>${log.desc}</p>
        </div>
        <button class="remove-log" data-id="${log.id}"><i data-lucide="x"></i></button>
      `;
      provenanceLogsList.appendChild(logEl);
    });
    lucide.createIcons();
    
    // Add remove listeners
    document.querySelectorAll('.remove-log').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = parseInt(btn.getAttribute('data-id'));
        currentProvenanceLogs = currentProvenanceLogs.filter(l => l.id !== id);
        renderProvenanceLogs();
      });
    });
  }

  function resetSellModal() {
    document.getElementById('sellBrand').value = '';
    document.getElementById('sellTitle').value = '';
    document.getElementById('sellPrice').value = '';
    document.getElementById('sellImageUpload').value = '';
    uploadedImageDataUrl = null;
    currentProvenanceLogs = [];
    renderProvenanceLogs();
    
    // Reset Preview
    previewImg.src = 'https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&q=80&w=800';
    previewBrand.textContent = 'BRAND';
    previewTitle.textContent = 'Selvedge Piece Name';
    previewPrice.textContent = '₹0';
    previewCategory.textContent = 'DENIM';
    
    // Reset Upload Label
    const uploadLabel = document.querySelector('label[for="sellImageUpload"] span');
    if (uploadLabel) uploadLabel.textContent = 'Click or Drag to Upload Image';
  }

  if (listItemBtn) {
    listItemBtn.addEventListener('click', () => {
      const brand = document.getElementById('sellBrand').value.trim() || 'Archival';
      const title = document.getElementById('sellTitle').value.trim();
      const category = document.getElementById('sellCategory').value;
      const price = document.getElementById('sellPrice').value.trim();
      const isSale = document.getElementById('sellIsSale').checked;
      const image = uploadedImageDataUrl || 'https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&q=80&w=800';
      
      if (!title || !price) return alert('Please provide a title and price.');
      
      const productObj = {
        id: `new-${Date.now()}`,
        brand,
        title,
        category,
        price,
        isSale,
        image,
        logs: [...currentProvenanceLogs]
      };

      saveCustomListing(productObj);
      renderProductCard(productObj, true);
      
      // Success
      alert('Garment Listed Successfully! It is now live in the marketplace.');
      sellModal.classList.remove('active');
      setTimeout(resetSellModal, 300);
    });
  }

  // --- Drag & Drop for Sell Modal ---
  const uploadArea = document.getElementById('uploadArea');
  if (uploadArea) {
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
      uploadArea.addEventListener(eventName, (e) => {
        e.preventDefault();
        e.stopPropagation();
      }, false);
    });

    ['dragenter', 'dragover'].forEach(eventName => {
      uploadArea.addEventListener(eventName, () => uploadArea.classList.add('highlight'), false);
    });

    ['dragleave', 'drop'].forEach(eventName => {
      uploadArea.addEventListener(eventName, () => uploadArea.classList.remove('highlight'), false);
    });

    uploadArea.addEventListener('drop', (e) => {
      const dt = e.dataTransfer;
      const files = dt.files;
      if (files.length > 0) {
        handleUploadFile(files[0]);
      }
    });
  }

  function handleUploadFile(file) {
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (event) => {
        uploadedImageDataUrl = event.target.result;
        previewImg.src = uploadedImageDataUrl;
        
        // Update Label
        const uploadLabel = document.querySelector('label[for="sellImageUpload"] span');
        if (uploadLabel) uploadLabel.textContent = `Selected: ${file.name}`;
      };
      reader.readAsDataURL(file);
    }
  }

  if (sellImageUpload) {
    sellImageUpload.addEventListener('change', (e) => {
      handleUploadFile(e.target.files[0]);
    });
  }

  if (closeSuccessBtn) {
    closeSuccessBtn.addEventListener('click', () => {
      cartModal.classList.remove('active');
    });
  }

  // Initialize
  updateCartUI();

});
