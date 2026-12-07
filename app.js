const PRODUCTS = window.TENDO_PRODUCTS || [];
const money = n => "₦ " + Number(n || 0).toLocaleString("en-NG",{minimumFractionDigits:2,maximumFractionDigits:2});
const read = (key, fallback=[]) => { try { const v=JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
const write = (key,value) => localStorage.setItem(key,JSON.stringify(value));
const getCart = () => read("tendoCart",[]);
const getCards = () => read("tendoOwnedCards",[]);
const getActivity = () => read("tendoActivity",[]);
const saveActivity = list => write("tendoActivity",list);
const walletBalance = () => getCards().reduce((sum,card)=>sum+Number(card.balance||0),0);
const countCart = cart => cart.reduce((s,x)=>s+x.qty,0);

/* --------------------------------------------------------------------------
   Session / demo auth helpers
   -------------------------------------------------------------------------- */
function getSession() {
  try {
    const raw = localStorage.getItem("tendoSession");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function clearSession() {
  localStorage.removeItem("tendoSession");
  sessionStorage.setItem("tendoLoggedOut", "1");
}

function requireSessionOptional() {
  // Soft gate: used by profile to show signed-in identity
  return getSession();
}

const esc = s => String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function toast(msg){const el=document.getElementById("toast");if(!el)return;el.textContent=msg;el.classList.add("show");clearTimeout(window.tendoToastTimer);window.tendoToastTimer=setTimeout(()=>el.classList.remove("show"),2400);}
function updateBadges(){const count=countCart(getCart());document.querySelectorAll("[data-cart-count]").forEach(el=>el.textContent=count);document.querySelectorAll("[data-wallet-balance]").forEach(el=>el.textContent=money(walletBalance()));}
function playCartSound(){try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return;const ctx=new C(),now=ctx.currentTime;[880,1174].forEach((freq,i)=>{const osc=ctx.createOscillator(),gain=ctx.createGain();osc.type="sine";osc.frequency.setValueAtTime(freq,now+i*.075);gain.gain.setValueAtTime(.0001,now+i*.075);gain.gain.exponentialRampToValueAtTime(.075,now+i*.075+.012);gain.gain.exponentialRampToValueAtTime(.0001,now+i*.075+.12);osc.connect(gain);gain.connect(ctx.destination);osc.start(now+i*.075);osc.stop(now+i*.075+.13);});setTimeout(()=>ctx.close(),350);}catch(e){}}
function buttonFeedback(button,doneText="Added"){if(!button||button.dataset.busy==="1")return;button.dataset.busy="1";const original=button.innerHTML;button.disabled=true;button.classList.add("is-loading");button.innerHTML='<span class="mini-spinner"></span>';setTimeout(()=>{button.classList.remove("is-loading");button.classList.add("is-done");button.innerHTML='<i data-lucide="check"></i>';icons();setTimeout(()=>{button.classList.remove("is-done");button.innerHTML=original;button.disabled=false;delete button.dataset.busy;icons();},650);},430);}
function addToCart(id,button){const p=PRODUCTS.find(x=>x.id===Number(id));if(!p)return;if(button?.dataset.busy==="1")return;const cart=getCart(),row=cart.find(x=>x.id===p.id);if(row)row.qty++;else cart.push({...p,qty:1});write("tendoCart",cart);updateBadges();buttonFeedback(button);playCartSound();toast(`${p.name} added to your cart`);}
function changeQty(id,delta,button){if(button?.dataset.busy==="1")return;buttonFeedback(button);setTimeout(()=>{let cart=getCart(),row=cart.find(x=>x.id===Number(id));if(row){row.qty+=delta;if(row.qty<=0)cart=cart.filter(x=>x.id!==Number(id));}write("tendoCart",cart);renderCart();updateBadges();},430);}
function removeItem(id, button) {
  if (button?.dataset.busy === "1") return;
  if (button) {
    buttonFeedback(button, "Removed");
    setTimeout(() => {
      write("tendoCart", getCart().filter(x => x.id !== Number(id)));
      renderCart();
      updateBadges();
    }, 430);
  } else {
    write("tendoCart", getCart().filter(x => x.id !== Number(id)));
    renderCart();
    updateBadges();
  }
}
function renderProducts() {
  const target = document.getElementById("products");
  if (!target) return;

  const query = (document.getElementById("searchInput")?.value || "").toLowerCase();
  const activeCategory = document.querySelector(".filter.active")?.dataset.category || "All";

  const filteredProducts = PRODUCTS.filter(product => {
    const matchesCategory = activeCategory === "All" || product.category === activeCategory;
    const searchableContent = [
      product.name,
      product.type,
      product.use,
      product.detail
    ].join(" ").toLowerCase();
    return matchesCategory && searchableContent.includes(query);
  });

  if (!filteredProducts.length) {
    target.innerHTML = `
      <div class="empty-state">
        <p>No cards found. Try another search.</p>
      </div>
    `;
    icons();
    return;
  }

  // Same catalogue card style on Home and Search
  target.innerHTML = filteredProducts.map(product => `
    <article class="home-product-card">
      <div class="home-product-image">
        <img
          src="${product.image}"
          alt="${esc(product.name)}"
          loading="lazy"
        >
      </div>
      <div class="home-product-body">
        <h3 class="home-product-name">${esc(product.name)}</h3>
        <div class="home-price-tag" aria-label="Card value ${money(product.value)}">
          <span>Card value</span>
          <strong>${money(product.value)}</strong>
        </div>
        <p class="home-product-detail">${esc(product.detail)}</p>
        <button
          class="home-add-button"
          type="button"
          onclick="addToCart(${product.id}, this)"
        >
          Add to cart
        </button>
      </div>
    </article>
  `).join("");

  icons();
}
function renderCart() {
  const target = document.getElementById("cartList");
  if (!target) return;

  const cart = getCart();
  const subtotal = cart.reduce((s, x) => s + x.value * x.qty, 0);
  const fees = cart.reduce((s, x) => s + x.fee * x.qty, 0);
  const count = countCart(cart);

  if (!cart.length) {
    target.innerHTML = `
      <div class="empty-cart">
        <i data-lucide="shopping-bag"></i>
        <h3>Your cart is empty</h3>
        <p>Choose a card from the store and it will appear here.</p>
        <a class="primary-button" href="index.html">Explore the store</a>
      </div>
    `;
  } else {
    target.innerHTML = cart.map(x => `
      <article class="cart-line">
        <img src="${x.image}" alt="${esc(x.name)}">
        <div>
          <h3>${esc(x.name)}</h3>
          <p>${money(x.value)} each</p>
          <div class="quantity">
            <button
              aria-label="Decrease ${esc(x.name)} quantity"
              onclick="changeQty(${x.id}, -1, this)"
            >
              <i data-lucide="minus"></i>
            </button>
            <strong>${x.qty}</strong>
            <button
              aria-label="Increase ${esc(x.name)} quantity"
              onclick="changeQty(${x.id}, 1, this)"
            >
              <i data-lucide="plus"></i>
            </button>
          </div>
          <button
            class="remove-link"
            onclick="removeItem(${x.id}, this)"
          >
            Remove
          </button>
        </div>
        <div class="line-total">${money(x.value * x.qty)}</div>
      </article>
    `).join("");
  }

  const set = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.textContent = money(val);
  };
  set("cartSubtotal", subtotal);
  set("cartFees", fees);
  set("cartTotal", subtotal + fees);

  const countEl = document.getElementById("cartItemCount");
  if (countEl) {
    countEl.textContent = `${count} item${count === 1 ? "" : "s"}`;
  }

  icons();
  updateBadges();
}
function makeCard(p){const n=String(Math.floor(1000+Math.random()*9000))+String(Math.floor(1000+Math.random()*9000))+String(Math.floor(1000+Math.random()*9000))+String(Math.floor(1000+Math.random()*9000));const now=new Date(),exp=new Date(now.getFullYear()+3,now.getMonth());return{id:`tc_${Date.now()}_${Math.random().toString(36).slice(2,7)}`,productId:p.id,name:p.name,value:p.value,originalBalance:p.value,balance:p.value,fee:p.fee,image:p.image,number:n,expiry:`${String(exp.getMonth()+1).padStart(2,"0")}/${String(exp.getFullYear()).slice(-2)}`,createdAt:new Date().toISOString(),transactions:[]};}
function checkout(){const cart=getCart();if(!cart.length){toast("Your cart is empty");return;}if(!confirm(`Confirm purchase of ${countCart(cart)} card(s) for ${money(cart.reduce((s,x)=>s+(x.value+x.fee)*x.qty,0))}?`))return;const cards=getCards(),activity=getActivity();cart.forEach(item=>{for(let i=0;i<item.qty;i++){const card=makeCard(item);cards.push(card);activity.unshift({id:`act_${Date.now()}_${Math.random()}`,type:"purchase",title:`${card.name} card purchased`,description:`Card ending ${card.number.slice(-4)}`,amount:card.value+card.fee,status:"success",createdAt:new Date().toISOString(),cardId:card.id});}});write("tendoOwnedCards",cards);saveActivity(activity);write("tendoCart",[]);updateBadges();toast("Purchase complete. Your new card is ready.");setTimeout(()=>location.href="cards.html",700);}
function renderOwnedCards() {
  const target = document.getElementById("ownedCards");
  if (!target) return;

  const cards = getCards();
  const total = cards.reduce((s, c) => s + Number(c.balance || 0), 0);

  const totalEl = document.getElementById("cardsWalletTotal");
  if (totalEl) totalEl.textContent = money(total);

  const countEl = document.getElementById("ownedCardCount");
  if (countEl) {
    countEl.textContent = `${cards.length} active card${cards.length === 1 ? "" : "s"}`;
  }

  if (!cards.length) {
    target.innerHTML = `
      <div class="empty-state-card">
        <div class="empty-icon"><i data-lucide="credit-card"></i></div>
        <h3>No purchased cards yet</h3>
        <p>
          Cards you successfully purchase from the Tendo store will appear here
          with their card number, expiry date and balance.
        </p>
        <a class="primary-button" href="index.html">Go to store</a>
      </div>
    `;
  } else {
    target.innerHTML = cards.map(c => `
      <article class="owned-card">
        <div
          class="owned-card-visual"
          style="background-image: url('${c.image}')"
        >
          <div class="owned-brand">tendo.</div>
          <div class="owned-name">${esc(c.name)}</div>
          <div class="owned-number" id="number-${c.id}">
            •••• •••• •••• ${c.number.slice(-4)}
          </div>
          <div class="owned-bottom">
            <span>EXPIRES ${c.expiry}</span>
            <strong>${money(c.balance)}</strong>
          </div>
        </div>
        <div class="owned-card-actions">
          <button class="secondary-button" onclick="toggleCardNumber('${c.id}')">
            <i data-lucide="eye" id="eye-${c.id}"></i>
            <span id="reveal-label-${c.id}">Show number</span>
          </button>
          <button
            class="info-button"
            aria-label="Card details"
            onclick="openOwnedCardInfo('${c.id}')"
          >
            <i data-lucide="info"></i>
            <span>Details</span>
          </button>
        </div>
      </article>
    `).join("");
  }

  icons();
  updateBadges();
}

function ensureModal(){let modal=document.getElementById("tendoModal");if(!modal){modal=document.createElement("div");modal.id="tendoModal";modal.className="tendo-modal";modal.innerHTML='<div class="modal-backdrop" onclick="closeTendoModal()"></div><section class="modal-dialog" role="dialog" aria-modal="true" aria-labelledby="modalTitle"><button class="modal-close" aria-label="Close details" onclick="closeTendoModal()"><i data-lucide="x"></i></button><div id="modalContent"></div></section>';document.body.appendChild(modal);}return modal;}
function showModal(html){const modal=ensureModal();document.getElementById("modalContent").innerHTML=html;modal.classList.add("open");document.body.classList.add("modal-open");icons();}
function closeTendoModal(){document.getElementById("tendoModal")?.classList.remove("open");document.body.classList.remove("modal-open");}
function addFromModal(id,button){addToCart(id,button);setTimeout(closeTendoModal,1100);}
function openProductInfo(id){const p=PRODUCTS.find(x=>x.id===Number(id));if(!p)return;showModal(`<div class="modal-kicker">TENDO PREPAID CARD</div><h2 id="modalTitle">${esc(p.name)}</h2><p class="modal-description">${esc(p.detail)}</p><div class="modal-value-row"><span>Card value</span><strong>${money(p.value)}</strong></div><div class="modal-value-row"><span>Service fee</span><strong>${money(p.fee)}</strong></div><div class="modal-value-row modal-total"><span>Total at checkout</span><strong>${money(p.value+p.fee)}</strong></div><div class="modal-use"><i data-lucide="shopping-bag"></i><div><strong>Made for ${esc(p.use.toLowerCase())}</strong><span>${esc(p.type)}</span></div></div><button class="primary-button modal-add" onclick="addFromModal(${p.id},this)">Add card to cart</button>`);}
function openOwnedCardInfo(id){const c=getCards().find(x=>x.id===id);if(!c)return;const deductions=c.transactions?.length?c.transactions.map(t=>`<div class="deduction-row"><span>${esc(t.merchant)} · ${new Date(t.createdAt).toLocaleDateString()}</span><strong>−${money(t.amount)}</strong></div>`).join(""):`<p class="muted-note">No deductions yet. Payments made with this card will appear here.</p>`;showModal(`<div class="modal-kicker">YOUR TENDO CARD</div><h2 id="modalTitle">${esc(c.name)}</h2><p class="modal-description">Your purchased prepaid card details and spending activity.</p><div class="modal-value-row"><span>Card number</span><strong class="modal-card-number">${c.number.replace(/(.{4})/g,"$1 ").trim()}</strong></div><div class="modal-value-row"><span>Expiry date</span><strong>${c.expiry}</strong></div><div class="modal-value-row"><span>Available balance</span><strong>${money(c.balance)}</strong></div><div class="modal-value-row"><span>Card status</span><strong>Active</strong></div><h3 class="modal-subheading">Card deductions</h3><div class="modal-deductions">${deductions}</div>`);}
function toggleCardNumber(id){const c=getCards().find(x=>x.id===id);if(!c)return;const el=document.getElementById(`number-${id}`),eye=document.getElementById(`eye-${id}`),label=document.getElementById(`reveal-label-${id}`),revealed=el.dataset.revealed!=="1";el.textContent=revealed?c.number.replace(/(.{4})/g,"$1 ").trim():`•••• •••• •••• ${c.number.slice(-4)}`;el.dataset.revealed=revealed?"1":"0";eye.setAttribute("data-lucide",revealed?"eye-off":"eye");label.textContent=revealed?"Hide number":"Show number";icons();}
function renderActivity(){const pendingEl=document.getElementById("pendingRequests"),listEl=document.getElementById("activityHistory");const pending=getActivity().filter(a=>a.type==="pos"&&a.status==="pending");if(pendingEl)pendingEl.innerHTML=pending.length?pending.map(a=>`<article class="request-card"><div class="request-heading"><div class="activity-icon"><i data-lucide="store"></i></div><div><strong>${esc(a.merchant)}</strong><span>POS payment request · ${new Date(a.createdAt).toLocaleString()}</span></div><span class="status-pill pending">Awaiting confirmation</span></div><div class="request-details"><div><span>Pay to account</span><strong>${esc(a.destinationName)} · ${esc(a.destinationAccount)}</strong></div><div><span>Charge card</span><strong>•••• ${a.cardLast4}</strong></div><div><span>Amount requested</span><strong>${money(a.amount)}</strong></div></div><div class="request-actions"><button class="decline-button" onclick="resolvePayment('${a.id}',false)">Decline</button><button class="primary-button" onclick="resolvePayment('${a.id}',true)">Confirm payment</button></div></article>`).join(""):`<div class="empty-state-card compact"><div class="empty-icon"><i data-lucide="bell-ring"></i></div><h3>No pending payment requests</h3><p>When a Tendo POS sends a payment request, it will appear here for your confirmation.</p></div>`;const history=getActivity().filter(a=>a.status!=="pending");if(listEl)listEl.innerHTML=history.length?history.map(a=>`<div class="activity-item"><div class="activity-icon"><i data-lucide="${a.type==="pos"?"shopping-bag":"credit-card"}"></i></div><div><strong>${esc(a.title)}</strong><span>${esc(a.description||"")} · ${new Date(a.createdAt).toLocaleString()}</span></div><div class="activity-amount ${a.type==="pos"?"negative":""}">${a.status==="success"&&a.type==="pos"?"−":a.status==="success"?"+":""}${a.status==="declined"?"—":money(a.amount)}</div><span class="status-pill ${a.status}">${a.status}</span></div>`).join(""):`<p class="muted-note">Confirmed payments and card purchases will be listed here.</p>`;icons();}
function simulatePosRequest(){const merchant=document.getElementById("posMerchant")?.value.trim(),dest=document.getElementById("posDestination")?.value.trim(),account=document.getElementById("posAccount")?.value.trim(),amount=Number(document.getElementById("posAmount")?.value),cardId=document.getElementById("posCard")?.value;const card=getCards().find(c=>c.id===cardId);if(!merchant||!dest||!account||!Number.isFinite(amount)||amount<=0||!card){toast("Complete the payment details and select a card");return;}if(amount>card.balance){toast("This card does not have enough balance");return;}const activity=getActivity();activity.unshift({id:`pos_${Date.now()}`,type:"pos",title:`Payment to ${merchant}`,merchant,destinationName:dest,destinationAccount:account,cardId:card.id,cardLast4:card.number.slice(-4),amount,status:"pending",createdAt:new Date().toISOString()});saveActivity(activity);document.getElementById("posRequestForm")?.reset();renderActivity();toast("Payment request created. Confirm it below.");}
function resolvePayment(id,approved){const activity=getActivity(),request=activity.find(a=>a.id===id);if(!request||request.status!=="pending")return;if(!approved){request.status="declined";request.title=`Payment declined · ${request.merchant}`;request.description=`Card ending ${request.cardLast4}`;saveActivity(activity);renderActivity();toast("Payment request declined");return;}const cards=getCards(),card=cards.find(c=>c.id===request.cardId);if(!card||card.balance<request.amount){toast("The selected card no longer has enough balance");return;}card.balance-=request.amount;card.transactions=card.transactions||[];card.transactions.unshift({merchant:request.merchant,amount:request.amount,createdAt:new Date().toISOString(),destination:request.destinationName});request.status="success";request.title=`Payment to ${request.merchant}`;request.description=`Paid from card ending ${request.cardLast4} to ${request.destinationName}`;request.completedAt=new Date().toISOString();write("tendoOwnedCards",cards);saveActivity(activity);renderActivity();updateBadges();toast("Payment confirmed. Card and wallet balances updated.");}
function setupPosForm(){const select=document.getElementById("posCard");if(!select)return;const cards=getCards();select.innerHTML=cards.length?cards.map(c=>`<option value="${c.id}">${esc(c.name)} · •••• ${c.number.slice(-4)} · ${money(c.balance)}</option>`).join(""):`<option value="">Purchase a card first</option>`;select.disabled=!cards.length;document.getElementById("sendPosRequest")?.addEventListener("click",simulatePosRequest);}
function renderProfile() {
  const session = getSession();
  const img = document.getElementById("profilePhoto");
  const input = document.getElementById("photoInput");
  const saved = localStorage.getItem("tendoProfilePhoto");

  if (img && saved) img.src = saved;

  // Prefer live session identity when present
  if (session) {
    const nameEl = document.querySelector(".profile-identity h2");
    const emailEl = document.querySelector(".profile-identity p");
    const rowName = document.querySelectorAll(".profile-row strong");
    if (nameEl) nameEl.textContent = session.name || "Alex Morgan";
    if (emailEl) emailEl.textContent = session.email || "alex.morgan@example.com";
    if (rowName && rowName[0]) rowName[0].textContent = session.name || "Alex Morgan";
    if (rowName && rowName[1]) rowName[1].textContent = session.email || "alex.morgan@example.com";
  }

  input?.addEventListener("change", () => {
    const file = input.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast("Choose an image file");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      localStorage.setItem("tendoProfilePhoto", reader.result);
      document.querySelectorAll(".avatar, .profile-photo").forEach(el => {
        el.src = reader.result;
      });
      toast("Profile picture updated");
    };
    reader.readAsDataURL(file);
  });

  document.getElementById("logoutButton")?.addEventListener("click", () => {
    if (confirm("Log out of this demo session?")) {
      clearSession();
      toast("You are signed out.");
      setTimeout(() => { location.href = "login.html"; }, 600);
    }
  });

  document.getElementById("deleteAccountButton")?.addEventListener("click", () => {
    if (confirm("Delete this demo account and permanently clear its local cards, activity, cart and profile data from this browser?")) {
      ["tendoCart", "tendoOwnedCards", "tendoActivity", "tendoProfilePhoto", "tendoSession"].forEach(k => {
        localStorage.removeItem(k);
      });
      toast("Demo account data cleared");
      setTimeout(() => { location.href = "login.html"; }, 800);
    }
  });
}

function setupWalletToggle(){const btn=document.getElementById("walletToggle"),amount=document.getElementById("walletAmount");if(!btn||!amount)return;let hidden=false;const render=()=>{amount.textContent=hidden?"••••••••":money(walletBalance());btn.innerHTML=`<i data-lucide="${hidden?"eye-off":"eye"}"></i>`;btn.setAttribute("aria-label",hidden?"Show wallet balance":"Hide wallet balance");icons();};btn.addEventListener("click",()=>{hidden=!hidden;render();});render();}
function updateWelcomeGreeting() {
  const heading = document.getElementById("welcomeGreeting");
  if (!heading) return;

  const hour = Number(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: "Africa/Lagos",
      hour: "2-digit",
      hourCycle: "h23"
    }).format(new Date())
  );
  const greeting =
    hour >= 5 && hour < 12
      ? "Good morning"
      : hour >= 12 && hour < 17
        ? "Good afternoon"
        : "Good evening";

  const session = getSession();
  const firstName = (session?.name || "Alex").split(" ")[0];
  heading.innerHTML = `${greeting}, ${firstName}<span>.</span>`;
}

function icons(){if(window.lucide)window.lucide.createIcons();}
document.addEventListener("DOMContentLoaded", () => {
  const loader = document.querySelector(".page-preloader");
  if (loader) {
    setTimeout(() => loader.classList.add("done"), 550);
  }

  updateBadges();

  const menu = document.getElementById("menuToggle");
  const panel = document.getElementById("menuPanel");
  menu?.addEventListener("click", () => {
    const open = panel.classList.toggle("open");
    menu.setAttribute("aria-expanded", String(open));
  });

  document.addEventListener("click", (e) => {
    if (panel && !e.target.closest(".menu-wrap")) {
      panel.classList.remove("open");
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeTendoModal();
  });

  document.querySelectorAll(".filter").forEach((b) => {
    b.addEventListener("click", () => {
      document.querySelectorAll(".filter").forEach((x) => {
        x.classList.toggle("active", x === b);
      });
      renderProducts();
    });
  });

  document.getElementById("searchInput")?.addEventListener("input", renderProducts);

  if (document.getElementById("products")) renderProducts();
  if (document.getElementById("cartList")) renderCart();
  document.getElementById("checkout")?.addEventListener("click", checkout);
  if (document.getElementById("ownedCards")) renderOwnedCards();
  if (document.getElementById("activityHistory")) renderActivity();
  if (document.getElementById("posCard")) setupPosForm();

  renderProfile();
  setupWalletToggle();
  updateWelcomeGreeting();
  icons();
});
