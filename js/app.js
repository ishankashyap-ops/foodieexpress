// ----- State -----
let cart = JSON.parse(localStorage.getItem("cart")) || [];
let selectedCategory = "All";
let searchText = "";

// ----- HTML elements -----
const categoryBox = document.getElementById("categories");
const foodList = document.getElementById("foodList");
const resultTitle = document.getElementById("resultTitle");
const searchInput = document.getElementById("searchInput");
const cartBtn = document.getElementById("cartBtn");
const closeCart = document.getElementById("closeCart");
const cartPanel = document.getElementById("cartPanel");
const cartItems = document.getElementById("cartItems");
const cartCount = document.getElementById("cartCount");
const cartTotal = document.getElementById("cartTotal");
const orderBtn = document.getElementById("orderBtn");
const custName = document.getElementById("custName");
const custAddress = document.getElementById("custAddress");
const message = document.getElementById("message");

// ----- Show category buttons -----
const showCategories = () => {
  categoryBox.innerHTML = categories
    .map(c => `<button class="cat-btn ${c === selectedCategory ? "active" : ""}" data-cat="${c}">${c}</button>`)
    .join("");
};

// ----- Show food items (filter by category and search) -----
const showFoods = () => {
  const text = searchText.toLowerCase();

  const list = foods.filter(({ name, restaurant, category }) =>
    (selectedCategory === "All" || category === selectedCategory) &&
    (name.toLowerCase().includes(text) || restaurant.toLowerCase().includes(text))
  );

  resultTitle.textContent = `${selectedCategory} Items (${list.length})`;

  if (list.length === 0) {
    foodList.innerHTML = "<p>No items found.</p>";
    return;
  }

  foodList.innerHTML = list
    .map(({ id, name, restaurant, price, rating, emoji }) => `
      <div class="card">
        <div class="emoji">${emoji}</div>
        <h4>${name}</h4>
        <p>${restaurant}</p>
        <p>&#9733; ${rating}</p>
        <p class="price">&#8377;${price}</p>
        <button class="add-btn" data-id="${id}">Add</button>
      </div>`)
    .join("");
};

// ----- Cart functions -----
const addToCart = (id) => {
  const item = cart.find(i => i.id === id);

  if (item) {
    item.qty++;
  } else {
    const food = foods.find(f => f.id === id);
    cart = [...cart, { ...food, qty: 1 }];
  }
  updateCart();
};

const changeQty = (id, change) => {
  cart = cart
    .map(i => (i.id === id ? { ...i, qty: i.qty + change } : i))
    .filter(i => i.qty > 0);
  updateCart();
};

const updateCart = () => {
  localStorage.setItem("cart", JSON.stringify(cart));

  const count = cart.reduce((sum, i) => sum + i.qty, 0);
  const total = cart.reduce((sum, i) => sum + i.price * i.qty, 0);

  cartCount.textContent = count;
  cartTotal.textContent = total;

  if (cart.length === 0) {
    cartItems.innerHTML = "<p>Your cart is empty.</p>";
    return;
  }

  cartItems.innerHTML = cart
    .map(({ id, name, price, qty }) => `
      <div class="cart-row">
        <span>${name}<br>&#8377;${price * qty}</span>
        <span class="qty">
          <button data-id="${id}" data-change="-1">-</button>
          <span>${qty}</span>
          <button data-id="${id}" data-change="1">+</button>
        </span>
      </div>`)
    .join("");
};

// ----- Place order -----
const placeOrder = () => {
  const name = custName.value.trim();
  const address = custAddress.value.trim();

  if (cart.length === 0) {
    showMessage("Your cart is empty.", "error");
  } else if (name === "" || address === "") {
    showMessage("Please enter your name and address.", "error");
  } else {
    showMessage(`Thank you ${name}! Your order is placed.`, "success");
    cart = [];
    custName.value = "";
    custAddress.value = "";
    updateCart();
  }
};

const showMessage = (text, type) => {
  message.textContent = text;
  message.className = type;
};

// ----- Events -----
categoryBox.addEventListener("click", (e) => {
  if (e.target.dataset.cat) {
    selectedCategory = e.target.dataset.cat;
    showCategories();
    showFoods();
  }
});

searchInput.addEventListener("input", (e) => {
  searchText = e.target.value;
  showFoods();
});

foodList.addEventListener("click", (e) => {
  if (e.target.classList.contains("add-btn")) {
    addToCart(Number(e.target.dataset.id));
  }
});

cartItems.addEventListener("click", (e) => {
  const { id, change } = e.target.dataset;
  if (id) {
    changeQty(Number(id), Number(change));
  }
});

cartBtn.addEventListener("click", () => cartPanel.classList.add("open"));
closeCart.addEventListener("click", () => cartPanel.classList.remove("open"));
orderBtn.addEventListener("click", placeOrder);

// ----- Start -----
showCategories();
showFoods();
updateCart();
