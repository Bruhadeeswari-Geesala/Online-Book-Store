const books = [
  {id:1,title:"The Silent Patient",author:"Alex Michaelides",category:"Mystery",price:399,rating:"4.8",badge:"BESTSELLER",color:"#315b4b",text:"#f8edda",symbol:"◉"},
  {id:2,title:"Atomic Habits",author:"James Clear",category:"Self-help",price:449,rating:"4.9",badge:"POPULAR",color:"#d6a65e",text:"#27372d",symbol:"✳"},
  {id:3,title:"The Alchemist",author:"Paulo Coelho",category:"Fiction",price:299,rating:"4.7",badge:"",color:"#b76c4e",text:"#fff0d7",symbol:"☼"},
  {id:4,title:"The Love Hypothesis",author:"Ali Hazelwood",category:"Romance",price:379,rating:"4.6",badge:"TRENDING",color:"#d98c9b",text:"#fff8f0",symbol:"♡"},
  {id:5,title:"Ikigai",author:"Héctor García",category:"Self-help",price:325,rating:"4.7",badge:"",color:"#78917b",text:"#fff9e8",symbol:"花"},
  {id:6,title:"Clean Code",author:"Robert C. Martin",category:"Technology",price:599,rating:"4.8",badge:"",color:"#354d69",text:"#f4e9d6",symbol:"⌘"},
  {id:7,title:"Gone Girl",author:"Gillian Flynn",category:"Mystery",price:425,rating:"4.5",badge:"",color:"#555b4a",text:"#f2e8d6",symbol:"✦"},
  {id:8,title:"It Ends with Us",author:"Colleen Hoover",category:"Romance",price:349,rating:"4.6",badge:"",color:"#a96f79",text:"#fff1e9",symbol:"❀"}
];

const bookGrid = document.getElementById("bookGrid");
const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");
const resultCount = document.getElementById("resultCount");
const emptyState = document.getElementById("emptyState");
const cartDrawer = document.getElementById("cartDrawer");
const overlay = document.getElementById("overlay");
const cartItems = document.getElementById("cartItems");
const cartEmpty = document.getElementById("cartEmpty");
const cartFooter = document.getElementById("cartFooter");
const toast = document.getElementById("toast");
let cart = JSON.parse(localStorage.getItem("pageturn-cart") || "[]");
let toastTimer;

function formatPrice(value){ return "₹" + value.toLocaleString("en-IN"); }
function renderBooks(){
  const term = searchInput.value.trim().toLowerCase();
  const category = categoryFilter.value;
  const filtered = books.filter(book =>
    (book.title.toLowerCase().includes(term) || book.author.toLowerCase().includes(term)) &&
    (category === "All" || book.category === category)
  );
  resultCount.textContent = `${filtered.length} ${filtered.length === 1 ? "book" : "books"}`;
  bookGrid.innerHTML = filtered.map(book => `
    <article class="book-card">
      <div class="cover-wrap">
        ${book.badge ? `<span class="tag">${book.badge}</span>` : ""}
        <div class="cover" style="background:${book.color};color:${book.text}">
          <span class="cover-title">${book.title}</span>
          <span class="cover-mark">${book.symbol}</span>
          <span class="cover-author">${book.author}</span>
        </div>
        <button class="quick-add" data-add="${book.id}" aria-label="Add ${book.title} to cart">+</button>
      </div>
      <div class="book-info">
        <span class="book-category">${book.category}</span>
        <h3>${book.title}</h3>
        <p class="book-author">by ${book.author}</p>
        <div class="book-bottom"><span class="price">${formatPrice(book.price)}</span><span class="rating">★ ${book.rating}</span></div>
      </div>
    </article>`).join("");
  emptyState.hidden = filtered.length !== 0;
  bookGrid.hidden = filtered.length === 0;
}
function saveCart(){ localStorage.setItem("pageturn-cart", JSON.stringify(cart)); renderCart(); }
function addToCart(id){
  const item = cart.find(entry => entry.id === id);
  if(item) item.quantity += 1;
  else cart.push({id,quantity:1});
  saveCart();
  showToast("Added to your cart!");
}
function removeFromCart(id){ cart = cart.filter(item => item.id !== id); saveCart(); }
function renderCart(){
  const count = cart.reduce((sum,item) => sum + item.quantity, 0);
  document.getElementById("cartCount").textContent = count;
  const populated = cart.length > 0;
  cartEmpty.style.display = populated ? "none" : "block";
  cartFooter.style.display = populated ? "block" : "none";
  cartItems.innerHTML = cart.map(item => {
    const book = books.find(book => book.id === item.id);
    return `<div class="cart-row">
      <div class="mini-cover" style="background:${book.color}"></div>
      <div><h4>${book.title}</h4><p>${book.author} · Qty: ${item.quantity}</p><strong>${formatPrice(book.price * item.quantity)}</strong></div>
      <button class="remove-btn" data-remove="${book.id}">Remove</button>
    </div>`;
  }).join("");
  const total = cart.reduce((sum,item) => sum + books.find(book => book.id === item.id).price * item.quantity, 0);
  document.getElementById("cartTotal").textContent = formatPrice(total);
}
function openCart(){ cartDrawer.classList.add("open"); overlay.classList.add("show"); cartDrawer.setAttribute("aria-hidden","false"); document.body.style.overflow="hidden"; }
function closeCart(){ cartDrawer.classList.remove("open"); overlay.classList.remove("show"); cartDrawer.setAttribute("aria-hidden","true"); document.body.style.overflow=""; }
function showToast(message){
  toast.textContent = message; toast.classList.add("show");
  clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove("show"),2200);
}

bookGrid.addEventListener("click", event => {
  const button = event.target.closest("[data-add]");
  if(button) addToCart(Number(button.dataset.add));
});
cartItems.addEventListener("click", event => {
  const button = event.target.closest("[data-remove]");
  if(button) removeFromCart(Number(button.dataset.remove));
});
searchInput.addEventListener("input", renderBooks);
categoryFilter.addEventListener("change", renderBooks);
document.getElementById("cartToggle").addEventListener("click", openCart);
document.getElementById("closeCart").addEventListener("click", closeCart);
overlay.addEventListener("click", closeCart);
document.addEventListener("keydown", event => { if(event.key === "Escape") closeCart(); });
document.getElementById("checkoutBtn").addEventListener("click", () => {
  if(!cart.length) return;
  cart = []; saveCart(); closeCart();
  showToast("Demo order placed! Thank you for browsing PageTurn.");
});
document.getElementById("year").textContent = new Date().getFullYear();
renderBooks();
renderCart();
