// ============================================================
//  APP.JS - MAIN WEBSITE FUNCTIONS
// ============================================================

// ===== UPI & WHATSAPP CONFIG =====
const UPI_ID = "rishicreation4@okhdfcbank";
const WHATSAPP_NO = "919259118523";
let currentOrder = {};

// ===== OPEN PAYMENT MODAL =====
function openPayment(amount, service, pkg) {
  currentOrder = { amount: Number(amount), service: service, pkg: pkg };
  document.getElementById('modalService').textContent = service;
  document.getElementById('modalPackage').textContent = pkg;
  document.getElementById('modalAmount').textContent = '₹' + amount;
  document.getElementById('qrImage').src = 'https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=upi://pay?pa=' + UPI_ID + '&pn=Boostora&am=' + amount + '&cu=INR';
  document.getElementById('qrModal').classList.add('show');
  document.body.style.overflow = 'hidden';
}

// ===== CLOSE MODAL =====
function closeModal() {
  document.getElementById('qrModal').classList.remove('show');
  document.body.style.overflow = 'auto';
  document.getElementById('custLink').value = '';
  document.getElementById('txnId').value = '';
}

// ===== COPY UPI =====
function copyUPIModal() {
  navigator.clipboard.writeText(UPI_ID).then(() => {
    const b = document.querySelector('.copy-btn-modal');
    b.textContent = '✅ Copied!';
    setTimeout(() => b.textContent = '📋 Copy', 2000);
  });
}

// ===== CONFIRM ORDER =====
async function confirmOrder() {
  const link = document.getElementById('custLink').value.trim();
  const txnId = document.getElementById('txnId').value.trim();
  if (!link) { showToast('⚠️ Please enter profile URL', true); return; }
  if (!txnId) { showToast('⚠️ Please enter UPI Transaction ID', true); return; }

  // Get current user
  const user = await getCurrentUser();
  const customerName = user?.user_metadata?.full_name || 'Customer';
  const whatsapp = user?.user_metadata?.whatsapp || '';

  let platform = '';
  if (currentOrder.service.includes('Instagram')) platform = 'Instagram';
  else if (currentOrder.service.includes('YouTube')) platform = 'YouTube';
  else if (currentOrder.service.includes('WhatsApp')) platform = 'WhatsApp';
  else if (currentOrder.service.includes('Telegram')) platform = 'Telegram';
  else if (currentOrder.service.includes('Meta Ads')) platform = 'Meta Ads';
  else platform = 'Other';

  let pkgName = currentOrder.pkg;
  if (pkgName === 'Basic' || pkgName === 'Pro' || pkgName === 'Premium') { /* keep */ } 
  else if (pkgName.includes('K') || !isNaN(pkgName)) { pkgName = currentOrder.pkg + ' Package'; } 
  else { pkgName = currentOrder.pkg + ' Package'; }

  const payload = {
    user_id: user?.id || null,
    customer_name: customerName,
    whatsapp: whatsapp,
    service: currentOrder.service,
    platform: platform,
    package: pkgName,
    quantity: parseInt(currentOrder.pkg) || 0,
    username_link: link,
    payment_method: 'UPI',
    utr: txnId,
    amount: currentOrder.amount,
    payment_status: 'Pending',
    order_status: 'Pending',
    notes: 'Order placed via website • ' + new Date().toLocaleString()
  };

  const btn = document.querySelector('.btn-confirm');
  const orig = btn.textContent;
  btn.textContent = '⏳ Saving...';
  btn.disabled = true;

  try {
    const data = await saveOrder(payload);
    if (!data) { btn.textContent = orig; btn.disabled = false; return; }
    const id = data?.[0]?.id || 'N/A';
    showToast('✅ Order saved! ID: ' + id);
    const msg = '🟢 NEW ORDER - BOOSTORA\n\n📦 Service: ' + currentOrder.service + '\n📊 Package: ' + currentOrder.pkg + '\n💰 Amount: ₹' + currentOrder.amount + '\n\n🔗 Profile/Post URL: ' + link + '\n💳 Transaction ID: ' + txnId + '\n🆔 Order ID: ' + id + '\n\n⏰ Order Time: ' + new Date().toLocaleString() + '\n\nPlease process this order.';
    window.open('https://wa.me/' + WHATSAPP_NO + '?text=' + encodeURIComponent(msg), '_blank');
    document.getElementById('custLink').value = '';
    document.getElementById('txnId').value = '';
    closeModal();
  } catch (err) { showToast('❌ ' + err.message, true); } 
  finally { btn.textContent = orig; btn.disabled = false; }
}

// ===== LIVE STATS =====
function getRandomInt(min,max){return Math.floor(Math.random()*(max-min+1))+min;}
function formatNumber(n){return n>=1000?(n/1000).toFixed(1)+'K':n.toString();}

// ===== INIT =====
document.addEventListener('DOMContentLoaded', function(){
  // Live stats
  let ot=218, hc=1298;
  setInterval(()=>{ ot+=getRandomInt(-3,8); if(ot<150)ot=150; if(ot>350)ot=350; if(document.getElementById('ordersToday')) document.getElementById('ordersToday').textContent=formatNumber(ot); },3000);
  setInterval(()=>{ hc+=getRandomInt(1,5); if(hc>2500)hc=2500; if(document.getElementById('happyCustomers')) document.getElementById('happyCustomers').textContent=formatNumber(hc); },4000);
  
  // Smooth scroll
  document.querySelectorAll('a[href^="#"]').forEach(a=>{ a.addEventListener('click',function(e){ const t=document.querySelector(this.getAttribute('href')); if(t){e.preventDefault();t.scrollIntoView({behavior:'smooth'});} }); });
  
  // Scroll animation
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  }, { threshold: 0.1 });
  document.querySelectorAll('.scroll-animate').forEach(el => {
    observer.observe(el);
  });
});

// QR Modal close on outside click
document.addEventListener('DOMContentLoaded', function(){
  const modal = document.getElementById('qrModal');
  if (modal) {
    modal.addEventListener('click', function(e){ if(e.target===this) closeModal(); });
  }
});