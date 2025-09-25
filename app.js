// Farmer Market Hub - Application Logic (final patch)
// Purpose: Ensure event listeners are registered even if DOMContentLoaded already fired

//--------------------------------------------------------
// STATE
//--------------------------------------------------------
let currentUser = null;
let cart = [];
let searchQuery = '';
let selectedCategory = 'all';

//--------------------------------------------------------
// DATA (unchanged)
//--------------------------------------------------------
const users = [
  { id: 1, name: 'John Smith', email: 'john@example.com', password: 'password123', type: 'farmer', farmName: 'Green Valley Farm', location: 'California, USA', description: 'Organic produce specialist with 20+ years experience' },
  { id: 2, name: 'Sarah Wilson', email: 'sarah@example.com', password: 'password123', type: 'consumer', location: 'Los Angeles, CA' },
  { id: 3, name: 'Mike Johnson', email: 'mike@example.com', password: 'password123', type: 'farmer', farmName: 'Sunrise Organic Farm', location: 'Oregon, USA', description: 'Family-owned farm specializing in heirloom vegetables' }
];

let products=[
  {id:1,name:'Organic Tomatoes',description:'Fresh, vine-ripened organic tomatoes. Perfect for salads and cooking.',price:4.5,unit:'per lb',category:'Vegetables',subcategory:'Nightshades',farmerId:1,farmName:'Green Valley Farm',image:'https://images.unsplash.com/photo-1546470427-e26264d4e8c9?w=400',inStock:true,quantity:50,organic:true,seasonal:true},
  {id:2,name:'Fresh Spinach',description:'Crisp, dark leafy spinach packed with nutrients. Grown without pesticides.',price:3.25,unit:'per bunch',category:'Vegetables',subcategory:'Leafy Greens',farmerId:1,farmName:'Green Valley Farm',image:'https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=400',inStock:true,quantity:30,organic:true,seasonal:false},
  {id:3,name:'Honeycrisp Apples',description:'Sweet, crispy apples perfect for snacking or baking.',price:5.0,unit:'per lb',category:'Fruits',subcategory:'Tree Fruits',farmerId:3,farmName:'Sunrise Organic Farm',image:'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=400',inStock:true,quantity:75,organic:true,seasonal:true},
  {id:4,name:'Fresh Basil',description:'Aromatic basil herbs, perfect for cooking and garnishing.',price:2.5,unit:'per bunch',category:'Herbs',subcategory:'Culinary Herbs',farmerId:1,farmName:'Green Valley Farm',image:'https://images.unsplash.com/photo-1516316590411-de35d70b4c3b?w=400',inStock:true,quantity:25,organic:true,seasonal:false},
  {id:5,name:'Orange Carrots',description:'Sweet, crunchy carrots rich in beta-carotene.',price:2.75,unit:'per lb',category:'Vegetables',subcategory:'Root Vegetables',farmerId:3,farmName:'Sunrise Organic Farm',image:'https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?w=400',inStock:true,quantity:40,organic:true,seasonal:false},
  {id:6,name:'Fresh Strawberries',description:'Juicy, sweet strawberries. Perfect for desserts or eating fresh.',price:6.0,unit:'per basket',category:'Fruits',subcategory:'Berries',farmerId:1,farmName:'Green Valley Farm',image:'https://images.unsplash.com/photo-1464965911861-746a04b4bca6?w=400',inStock:true,quantity:20,organic:true,seasonal:true},
  {id:7,name:'Baby Lettuce Mix',description:'Tender mix of baby lettuces, perfect for salads.',price:4.0,unit:'per bag',category:'Vegetables',subcategory:'Leafy Greens',farmerId:3,farmName:'Sunrise Organic Farm',image:'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=400',inStock:true,quantity:35,organic:true,seasonal:false},
  {id:8,name:'Organic Lemons',description:'Bright, juicy lemons perfect for cooking and beverages.',price:3.5,unit:'per lb',category:'Fruits',subcategory:'Citrus',farmerId:1,farmName:'Green Valley Farm',image:'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=400',inStock:true,quantity:60,organic:true,seasonal:false}
];

//--------------------------------------------------------
// DOM ELEMENT REFERENCES
//--------------------------------------------------------
const pages={login:document.getElementById('login-page'),register:document.getElementById('register-page'),main:document.getElementById('main-app')};
const contentPages={home:document.getElementById('home-page'),cart:document.getElementById('cart-page'),checkout:document.getElementById('checkout-page'),payment:document.getElementById('payment-page'),addProduct:document.getElementById('add-product-page'),profile:document.getElementById('profile-page')};

//--------------------------------------------------------
// INITIALISATION ENTRY (runs immediately)
//--------------------------------------------------------
(function init(){
  registerGlobalEvents();
  showPage('login');
  updateCartCount();
  togglePaymentForm();
})();

//--------------------------------------------------------
// EVENT REGISTRATION
//--------------------------------------------------------
function registerGlobalEvents(){
  // Auth forms
  document.getElementById('login-form').addEventListener('submit',handleLogin);
  document.getElementById('register-form').addEventListener('submit',handleRegister);

  // Auth links
  document.getElementById('show-register').addEventListener('click',e=>{e.preventDefault();showPage('register');});
  document.getElementById('show-login').addEventListener('click',e=>{e.preventDefault();showPage('login');});
  document.getElementById('register-type').addEventListener('change',toggleFarmerFields);

  // Header nav (exists immediately in DOM)
  document.getElementById('home-link').addEventListener('click',()=>navigateTo('home'));
  document.getElementById('cart-btn').addEventListener('click',()=>navigateTo('cart'));
  document.getElementById('profile-btn').addEventListener('click',()=>navigateTo('profile'));
  document.getElementById('logout-btn').addEventListener('click',handleLogout);

  // Search
  document.getElementById('search-btn').addEventListener('click',()=>{searchQuery=document.getElementById('search-input').value.trim();renderProducts();});
  document.getElementById('search-input').addEventListener('keypress',e=>{if(e.key==='Enter'){searchQuery=e.target.value.trim();renderProducts();}});

  // Category filters
  document.querySelectorAll('.category-btn').forEach(btn=>btn.addEventListener('click',()=>{selectedCategory=btn.dataset.category;document.querySelectorAll('.category-btn').forEach(b=>b.classList.remove('active'));btn.classList.add('active');renderProducts();}));

  // Cart & checkout
  document.getElementById('continue-shopping').addEventListener('click',()=>navigateTo('home'));
  document.getElementById('continue-shopping-2').addEventListener('click',()=>navigateTo('home'));
  document.getElementById('proceed-checkout').addEventListener('click',()=>navigateToCheckout());

  // Checkout + payment
  document.getElementById('proceed-payment').addEventListener('click',handleProceedToPayment);
  document.getElementById('place-order').addEventListener('click',handlePlaceOrder);
  document.querySelectorAll('input[name="payment-method"]').forEach(r=>r.addEventListener('change',togglePaymentForm));

  // Farmer pages
  document.getElementById('add-product-btn').addEventListener('click',()=>navigateTo('addProduct'));
  document.getElementById('cancel-add-product').addEventListener('click',()=>navigateTo('home'));
  document.getElementById('add-product-form').addEventListener('submit',handleAddProduct);

  // Modals
  document.getElementById('success-ok').addEventListener('click',closeModal);
  document.getElementById('error-ok').addEventListener('click',closeModal);
}

//--------------------------------------------------------
// PAGE DISPLAY HELPERS
//--------------------------------------------------------
function showPage(key){Object.values(pages).forEach(p=>p.classList.add('hidden'));pages[key].classList.remove('hidden');if(key==='main'){navigateTo('home');showFarmerControls();}}

function navigateTo(key){Object.values(contentPages).forEach(p=>p.classList.add('hidden'));contentPages[key].classList.remove('hidden');switch(key){case 'home':renderProducts();break;case 'cart':renderCart();break;case 'profile':renderProfile();break;case 'checkout':renderCheckout();break;case 'payment':renderPayment();break;}}

//--------------------------------------------------------
// AUTH
//--------------------------------------------------------
function handleLogin(e){e.preventDefault();const email=document.getElementById('login-email').value.trim();const password=document.getElementById('login-password').value;const user=users.find(u=>u.email===email&&u.password===password);if(user){currentUser=user;showPage('main');updateCartCount();}else{showError('Invalid email or password');}}

function handleRegister(e){e.preventDefault();const name=document.getElementById('register-name').value.trim();const email=document.getElementById('register-email').value.trim();const password=document.getElementById('register-password').value;const type=document.getElementById('register-type').value;if(users.some(u=>u.email===email)){showError('Email already registered');return;}const newUser={id:users.length+1,name,email,password,type,location:''};if(type==='farmer'){newUser.farmName=document.getElementById('farm-name').value.trim();newUser.location=document.getElementById('farm-location').value.trim();newUser.description=document.getElementById('farm-description').value.trim();}users.push(newUser);showSuccess('Account created! Please login.',()=>showPage('login'));}

function toggleFarmerFields(){document.getElementById('farmer-fields').classList.toggle('hidden',document.getElementById('register-type').value!=='farmer');}

function handleLogout(){showSuccess('Logged out successfully',()=>{currentUser=null;cart=[];showPage('login');updateCartCount();});}

//--------------------------------------------------------
// HOME / PRODUCTS
//--------------------------------------------------------
function showFarmerControls(){document.getElementById('farmer-actions').classList.toggle('hidden',!(currentUser&&currentUser.type==='farmer'));}

function renderProducts(){const grid=document.getElementById('products-grid');const filtered=products.filter(p=>(selectedCategory==='all'||p.category===selectedCategory)&&(!searchQuery||p.name.toLowerCase().includes(searchQuery.toLowerCase())||p.farmName.toLowerCase().includes(searchQuery.toLowerCase()))&&p.inStock);grid.innerHTML=filtered.map(p=>`<div class="product-card"><img src="${p.image}" alt="${p.name}" class="product-image" onerror="this.src='';this.style.background='var(--color-bg-2)';"><div class="product-info"><div class="product-header"><h3 class="product-name">${p.name}</h3><div class="product-price">$${p.price.toFixed(2)} ${p.unit}</div></div><div class="product-farm">🚜 ${p.farmName}</div><p class="product-description">${p.description}</p><div class="product-tags"><span class="product-tag">${p.category}</span>${p.organic?'<span class="product-tag">🌱 Organic</span>':''}${p.seasonal?'<span class="product-tag">🍂 Seasonal</span>':''}</div><button class="btn btn--primary add-to-cart-btn" data-id="${p.id}">Add to Cart</button></div></div>`).join('');grid.querySelectorAll('.add-to-cart-btn').forEach(btn=>btn.addEventListener('click',()=>addToCart(parseInt(btn.dataset.id))));}

//--------------------------------------------------------
// CART
//--------------------------------------------------------
function addToCart(productId){const item=cart.find(i=>i.productId===productId);item?item.qty++:cart.push({productId,qty:1});updateCartCount();showSuccess('Product added to cart');}
function updateCartCount(){document.getElementById('cart-count').textContent=cart.reduce((sum,i)=>sum+i.qty,0);}
function renderCart(){const container=document.getElementById('cart-items');const empty=document.getElementById('cart-empty');const summary=document.getElementById('cart-summary');if(!cart.length){container.innerHTML='';empty.classList.remove('hidden');summary.classList.add('hidden');return;}empty.classList.add('hidden');summary.classList.remove('hidden');container.innerHTML=cart.map(i=>{const p=products.find(pr=>pr.id===i.productId);const sub=(p.price*i.qty).toFixed(2);return`<div class="cart-item"><img src="${p.image}" alt="${p.name}" class="cart-item-image" onerror="this.src='';this.style.background='var(--color-bg-2)';"><div class="cart-item-info"><h4 class="cart-item-name">${p.name}</h4><div class="cart-item-farm">🚜 ${p.farmName}</div><div class="cart-item-price">$${p.price.toFixed(2)} ${p.unit}</div></div><div class="cart-item-controls"><div class="quantity-controls"><button class="quantity-btn" data-act="dec" data-id="${p.id}">−</button><input class="quantity-input" value="${i.qty}" readonly><button class="quantity-btn" data-act="inc" data-id="${p.id}">+</button></div><div class="cart-item-subtotal">$${sub}</div><button class="remove-btn" data-id="${p.id}">Remove</button></div></div>`}).join('');document.getElementById('cart-total').textContent=getCartTotal().toFixed(2);container.querySelectorAll('.quantity-btn').forEach(b=>b.addEventListener('click',()=>{const id=parseInt(b.dataset.id);const item=cart.find(i=>i.productId===id);b.dataset.act==='inc'?item.qty++:item.qty--;if(item.qty<=0)cart=cart.filter(i=>i.productId!==id);renderCart();updateCartCount();}));container.querySelectorAll('.remove-btn').forEach(btn=>btn.addEventListener('click',()=>{const id=parseInt(btn.dataset.id);cart=cart.filter(i=>i.productId!==id);renderCart();updateCartCount();}));}
function getCartTotal(){return cart.reduce((t,i)=>{const p=products.find(pr=>pr.id===i.productId);return t+p.price*i.qty;},0);}
function navigateToCheckout(){if(!cart.length){showError('Your cart is empty');return;}navigateTo('checkout');}

//--------------------------------------------------------
// CHECKOUT & PAYMENT
//--------------------------------------------------------
function renderCheckout(){const list=document.getElementById('checkout-items');const subtotal=getCartTotal();const total=subtotal+5;list.innerHTML=cart.map(i=>{const p=products.find(pr=>pr.id===i.productId);return`<div class="checkout-item"><span class="checkout-item-name">${p.name} (${i.qty}x)</span><span class="checkout-item-price">$${(p.price*i.qty).toFixed(2)}</span></div>`}).join('');document.getElementById('checkout-subtotal').textContent=subtotal.toFixed(2);document.getElementById('checkout-total').textContent=total.toFixed(2);if(currentUser)document.getElementById('shipping-name').value=currentUser.name;}
function handleProceedToPayment(e){e.preventDefault();const name=document.getElementById('shipping-name').value.trim();const addr=document.getElementById('shipping-address').value.trim();const phone=document.getElementById('shipping-phone').value.trim();if(!name||!addr||!phone){showError('Please complete shipping details');return;}navigateTo('payment');renderPayment();}
function renderPayment(){document.getElementById('final-total').textContent=(getCartTotal()+5).toFixed(2);} 
function togglePaymentForm(){const method=document.querySelector('input[name="payment-method"]:checked').value;document.getElementById('credit-card-form').style.display=method==='credit'?'block':'none';}
function handlePlaceOrder(){const method=document.querySelector('input[name="payment-method"]:checked').value;if(method==='credit'){const cn=document.getElementById('card-number').value.trim();const ce=document.getElementById('card-expiry').value.trim();const cv=document.getElementById('card-cvv').value.trim();const na=document.getElementById('card-name').value.trim();if(!cn||!ce||!cv||!na){showError('Please fill credit card details');return;}}const orderNo='FMH'+Math.floor(Math.random()*900000+100000);cart=[];updateCartCount();showSuccess(`Order placed! Order #: ${orderNo}`,()=>navigateTo('home'));}

//--------------------------------------------------------
// FARMER ADD PRODUCT
//--------------------------------------------------------
function handleAddProduct(e){e.preventDefault();const name=document.getElementById('product-name').value.trim();const description=document.getElementById('product-description').value.trim();const price=parseFloat(document.getElementById('product-price').value);const unit=document.getElementById('product-unit').value;const category=document.getElementById('product-category').value;const qty=parseInt(document.getElementById('product-quantity').value);const organic=document.getElementById('product-organic').checked;if(!name||!description||!price||!unit||!category||!qty){showError('Please complete all fields');return;}const newProd={id:products.length+1,name,description,price,unit,category,subcategory:'',farmerId:currentUser.id,farmName:currentUser.farmName,image:'https://images.unsplash.com/photo-1542838132-92c53300491e?w=400',inStock:true,quantity:qty,organic,seasonal:false};products.push(newProd);document.getElementById('add-product-form').reset();showSuccess('Product added!',()=>navigateTo('home'));}

//--------------------------------------------------------
// PROFILE
//--------------------------------------------------------
function renderProfile(){const info=document.getElementById('profile-info');info.innerHTML=`<div class="profile-field"><span class="profile-label">Name:</span><span class="profile-value">${currentUser.name}</span></div><div class="profile-field"><span class="profile-label">Email:</span><span class="profile-value">${currentUser.email}</span></div><div class="profile-field"><span class="profile-label">Account Type:</span><span class="profile-value">${currentUser.type}</span></div>${currentUser.type==='farmer'?`<div class="profile-field"><span class="profile-label">Farm Name:</span><span class="profile-value">${currentUser.farmName}</span></div>`:''}<div class="profile-field"><span class="profile-label">Location:</span><span class="profile-value">${currentUser.location||'—'}</span></div>`;}

//--------------------------------------------------------
// MODALS
//--------------------------------------------------------
function showSuccess(msg,cb){document.getElementById('success-message').textContent=msg;document.getElementById('success-modal').classList.remove('hidden');document.getElementById('success-ok').onclick=()=>{closeModal();cb&&cb();};}
function showError(msg){document.getElementById('error-message').textContent=msg;document.getElementById('error-modal').classList.remove('hidden');}
function closeModal(){document.getElementById('success-modal').classList.add('hidden');document.getElementById('error-modal').classList.add('hidden');}
