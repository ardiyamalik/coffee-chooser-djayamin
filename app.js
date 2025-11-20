// ====== DATA MENU (sesuai input user, dengan klasifikasi rasa) ======
const menu = [
  // Coffee
  { name: "Es Kopi Djaya", price: 23000, category: "coffee", type: "kopi_susu", taste: ["strong","manis"], id: "eskopidjaya" },
  { name: "Es Kopi Rahayu", price: 23000, category: "coffee", type: "kopi_susu", taste: ["creamy","manis"], id: "eskopirahayu" },
  { name: "Cappuccino", price: 23000, category: "coffee", type: "kopi_susu", taste: ["creamy"], id: "cappuccino" },
  { name: "Americano", price: 23000, category: "coffee", type: "bukan_kopi_susu", taste: ["strong"], id: "americano" },
  { name: "Peach Coffee", price: 23000, category: "coffee", type: "bukan_kopi_susu", taste: ["manis","asam"], id: "peachcoffee" },
  { name: "Citrus Coffee", price: 23000, category: "coffee", type: "bukan_kopi_susu", taste: ["asam"], id: "citruscoffee" },
  { name: "Filter Coffee", price: 25000, category: "coffee", type: "bukan_kopi_susu", taste: ["strong"], id: "filtercoffee" },
  { name: "Dirty Latte", price: 25000, category: "coffee", type: "kopi_susu", taste: ["creamy","strong"], id: "dirtylatte" },
  { name: "Liberica Coffee", price: 25000, category: "coffee", type: "bukan_kopi_susu", taste: ["strong"], id: "liberica" },

  // Non-Coffee
  { name: "Metcha", price: 25000, category: "non-coffee", type: "noncoffee", taste: ["creamy"], id: "metcha" },
  { name: "Lychee Sensation", price: 23000, category: "non-coffee", type: "noncoffee", taste: ["manis","asam"], id: "lychee1" },
  { name: "Peach Tea Shaken", price: 23000, category: "non-coffee", type: "noncoffee", taste: ["manis","fresh"], id: "peachtea" },
  { name: "Lychee Tea", price: 25000, category: "non-coffee", type: "noncoffee", taste: ["manis","asam"], id: "lychee2" },

  // Food
  { name: "Mie Goreng", price: 21000, category: "food", type: "food", id: "miegoreng" },
  { name: "Bihun Goreng", price: 21000, category: "food", type: "food", id: "bihun" },
  { name: "Pisang Goreng Djaya", price: 18000, category: "food", type: "snack", id: "pisanggoreng" },
  { name: "Tahu Cabai Garam", price: 18000, category: "food", type: "snack", id: "tahu" },
  { name: "Cireng", price: 18000, category: "food", type: "snack", id: "cireng" },
  { name: "Kentang Sosis", price: 18000, category: "food", type: "snack", id: "kentangsosis" },

  // Toast
  { name: "Cheese Custard", price: 18000, category: "toast", type: "toast", id: "cheesecustard" },
  { name: "Palm Cheese", price: 18000, category: "toast", type: "toast", id: "palmcheese" }
];

// ====== Helper: favoritos disimpan di localStorage ======
const FAVORITES_KEY = "coffee_chooser_favorites_v1";
function loadFavorites(){ try{ return JSON.parse(localStorage.getItem(FAVORITES_KEY)||"[]"); }catch(e){ return []; } }
function saveFavorites(arr){ localStorage.setItem(FAVORITES_KEY, JSON.stringify(arr)); }

let favorites = loadFavorites(); // array of ids

// ====== UI nodes ======
const categoryEl = document.getElementById("category");
const tasteEl = document.getElementById("taste");
const kopiSusuEl = document.getElementById("kopisusu");
const priceEl = document.getElementById("price");
const modeEl = document.getElementById("mode");
const chooseBtn = document.getElementById("choose-btn");
const anotherBtn = document.getElementById("another-btn");
const nameEl = document.getElementById("drink-name");
const infoEl = document.getElementById("drink-info");
const imgWrap = document.getElementById("img-wrap");
const favBtn = document.getElementById("fav-btn");
const toastEl = document.getElementById("toast");

// show toast
function showToast(msg, time=1500){
  toastEl.textContent = msg;
  toastEl.classList.remove("hidden");
  setTimeout(()=> toastEl.classList.add("hidden"), time);
}

// ====== SVG generator (data URI) for simple thumbnail (no external file needed) ======
function makeItemSVG(name, category){
  // pick a color base by category
  const colorMap = {
    coffee: "#6f4e37",
    "non-coffee": "#5aa973",
    food: "#d99b3f",
    toast: "#f3c46b"
  };
  const bg = colorMap[category] || "#6b6b6b";
  const short = name.split(" ").map(s=>s[0]).slice(0,2).join("").toUpperCase();
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300' viewBox='0 0 300 300'>
    <rect width='100%' height='100%' rx='24' fill='${bg}' />
    <rect x='18' y='18' width='264' height='200' rx='14' fill='rgba(0,0,0,0.12)' />
    <text x='50%' y='58%' text-anchor='middle' font-family='Poppins, sans-serif' font-weight='600' font-size='52' fill='#fff'>${short}</text>
    <text x='50%' y='86%' text-anchor='middle' font-family='Poppins, sans-serif' font-size='20' fill='rgba(255,255,255,0.9)'>${name}</text>
  </svg>`;
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
}

// ====== Price filter util ======
function priceMatches(item, priceFilter){
  if(!priceFilter || priceFilter === "all") return true;
  const p = item.price;
  if(priceFilter === "<=18000") return p <= 18000;
  if(priceFilter === "18001-21000") return p >= 18001 && p <= 21000;
  if(priceFilter === "22000-24000") return p >= 22000 && p <= 24000;
  if(priceFilter === ">=25000") return p >= 25000;
  return true;
}

// ====== Main filter function based on UI ======
function buildFilteredList(){
  const category = categoryEl.value;
  const taste = tasteEl.value; // manis/strong/creamy/asam/all
  const kopisusu = kopiSusuEl.value; // all/yes/no
  const price = priceEl.value; // price group

  let filtered = menu.slice();

  // category
  if(category !== "all"){
    filtered = filtered.filter(i => i.category === category);
  }

  // taste
  if(taste !== "all"){
    filtered = filtered.filter(i => (i.taste && i.taste.includes(taste)) || false );
  }

  // kopi susu
  if(kopisusu === "yes"){
    filtered = filtered.filter(i => i.type && i.type === "kopi_susu");
  } else if(kopisusu === "no"){
    filtered = filtered.filter(i => !(i.type && i.type === "kopi_susu"));
  }

  // price
  filtered = filtered.filter(i => priceMatches(i, price));

  return filtered;
}

// ====== Modes handling ======
function pickNormal(filtered){
  if(filtered.length === 0) return null;
  return filtered[Math.floor(Math.random()*filtered.length)];
}

function pickRandomTotal(){
  return menu[Math.floor(Math.random()*menu.length)];
}

// Surprise Extreme: prefer items with 'asam' or highest uniqueness
function pickSurprise(){
  // prefer items that have 'asam' or 'strong'
  const priority = menu.filter(i => i.taste && (i.taste.includes("asam") || i.taste.includes("strong")));
  if(priority.length){
    return priority[Math.floor(Math.random()*priority.length)];
  }
  return pickRandomTotal();
}

// Food random
function pickFood(){
  const pool = menu.filter(i => i.category === "food" || i.category === "toast");
  if(pool.length === 0) return null;
  return pool[Math.floor(Math.random()*pool.length)];
}

// Favorite mode: bias towards favorites
function pickFavoriteMode(filtered){
  if(filtered.length === 0) return null;
  const favInFiltered = filtered.filter(i => favorites.includes(i.id));
  // if there are favorites, give them 70% chance
  if(favInFiltered.length && Math.random() < 0.7){
    return favInFiltered[Math.floor(Math.random()*favInFiltered.length)];
  }
  // otherwise normal
  return pickNormal(filtered);
}

// ====== Render result ======
let currentPicked = null;
function renderPicked(item){
  currentPicked = item;
  if(!item){
    nameEl.innerText = "Tidak ada pilihan cocok 😢";
    infoEl.innerText = "Coba ubah filter atau pilih mode lain.";
    imgWrap.innerHTML = "";
    favBtn.textContent = "☆";
    favBtn.title = "Tambah ke favorit";
    return;
  }

  nameEl.innerText = item.name;
  infoEl.innerText = `${item.category.toUpperCase()} • Rp ${item.price.toLocaleString()}` + (item.taste ? ` • rasa: ${item.taste.join(", ")}` : "");
  imgWrap.innerHTML = `<img src="${makeItemSVG(item.name, item.category)}" alt="${item.name}" />`;

  // update fav button
  const isFav = favorites.includes(item.id);
  favBtn.textContent = isFav ? "★" : "☆";
  favBtn.title = isFav ? "Hapus dari favorit" : "Tambah ke favorit";
}

// ====== Choose action ======
function chooseAction(){
  const mode = modeEl.value;
  let result = null;

  if(mode === "random-total"){
    result = pickRandomTotal();
  } else if(mode === "surprise"){
    result = pickSurprise();
  } else if(mode === "food"){
    result = pickFood();
  } else {
    // mode normal or favorite
    const filtered = buildFilteredList();
    if(mode === "favorite"){
      result = pickFavoriteMode(filtered);
    } else {
      // normal
      result = pickNormal(filtered);
    }
  }

  renderPicked(result);
}

// ====== Event listeners ======
chooseBtn.addEventListener("click", () => {
  chooseAction();
});

anotherBtn.addEventListener("click", () => {
  chooseAction();
});

// toggle favorite for current item
favBtn.addEventListener("click", () => {
  if(!currentPicked) { showToast("Belum ada item untuk difavoritkan"); return; }
  const id = currentPicked.id;
  if(favorites.includes(id)){
    favorites = favorites.filter(x => x !== id);
    showToast(`${currentPicked.name} dihapus dari favorit`);
  } else {
    favorites.push(id);
    showToast(`${currentPicked.name} ditambahkan ke favorit`);
  }
  saveFavorites(favorites);
  renderPicked(currentPicked);
});

// quick keyboard: press space to choose
document.addEventListener("keydown", (e)=> {
  if(e.code === "Space"){
    e.preventDefault();
    chooseAction();
  }
});

// Load last filters (simple persistence)
function loadFilters(){
  try{
    const s = localStorage.getItem("coffee_chooser_filters_v1");
    if(!s) return;
    const obj = JSON.parse(s);
    if(obj.category) categoryEl.value = obj.category;
    if(obj.taste) tasteEl.value = obj.taste;
    if(obj.kopisusu) kopiSusuEl.value = obj.kopisusu;
    if(obj.price) priceEl.value = obj.price;
    if(obj.mode) modeEl.value = obj.mode;
  }catch(e){}
}

function saveFilters(){
  const obj = {
    category: categoryEl.value,
    taste: tasteEl.value,
    kopisusu: kopiSusuEl.value,
    price: priceEl.value,
    mode: modeEl.value
  };
  localStorage.setItem("coffee_chooser_filters_v1", JSON.stringify(obj));
}

// save filters on change
[categoryEl, tasteEl, kopiSusuEl, priceEl, modeEl].forEach(el => {
  el.addEventListener("change", () => {
    saveFilters();
  });
});

// initialize
loadFilters();
renderPicked(null);

// helpful tip on first load
if(!localStorage.getItem("coffee_chooser_seen_tip")){
  showToast("Tip: tekan Space untuk pilih cepat. Tandai favorit dengan ☆");
  localStorage.setItem("coffee_chooser_seen_tip","1");
}
