// ============================================================
//  SUPABASE CONFIG
// ============================================================
const SUPABASE_CONFIG = {
  url: 'https://yolssztxwzedeamjxigb.supabase.co',
  anonKey: 'sb_publishable_mQ__ZoSSNO4Jjsn5SmbSGw_qlRQStF3'
};

const supabase = window.supabase.createClient(
  SUPABASE_CONFIG.url,
  SUPABASE_CONFIG.anonKey
);

// ============================================================
//  TOAST HELPER
// ============================================================
function showToast(message, isError = false) {
  let toast = document.getElementById('customToast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'customToast';
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.className = isError ? 'error' : 'show';
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.className = '', 4000);
}

// ============================================================
//  AUTH FUNCTIONS
// ============================================================
async function signUp(email, password, fullName) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: fullName }
    }
  });
  if (error) { showToast(error.message, true); return null; }
  showToast('✅ Sign up successful! Please verify your email.');
  return data;
}

async function signIn(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) { showToast(error.message, true); return null; }
  showToast('✅ Welcome back!');
  return data;
}

async function signOut() {
  await supabase.auth.signOut();
  window.location.href = 'login.html';
}

async function getCurrentUser() {
  const { data: { user } } = await supabase.auth.getUser();
  return user;
}

async function resetPassword(email) {
  const { error } = await supabase.auth.resetPasswordForEmail(email);
  if (error) { showToast(error.message, true); return false; }
  showToast('✅ Password reset email sent!');
  return true;
}

async function updateProfile(updates) {
  const { error } = await supabase.auth.updateUser({ data: updates });
  if (error) { showToast(error.message, true); return false; }
  showToast('✅ Profile updated!');
  return true;
}

// ============================================================
//  ORDER FUNCTIONS
// ============================================================
async function saveOrder(orderData) {
  const { data, error } = await supabase
    .from('orders')
    .insert([orderData])
    .select();
  if (error) { showToast('❌ ' + error.message, true); return null; }
  return data;
}

async function getUserOrders() {
  const user = await getCurrentUser();
  if (!user) return [];
  const { data, error } = await supabase
    .from('orders')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });
  if (error) { showToast('❌ ' + error.message, true); return []; }
  return data;
}

// ============================================================
//  ADMIN FUNCTIONS
// ============================================================
async function getAllOrders() {
  const { data, error } = await supabase
    .from('orders')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) { showToast('❌ ' + error.message, true); return []; }
  return data;
}

async function updateOrderStatus(id, status) {
  const { error } = await supabase
    .from('orders')
    .update({ order_status: status })
    .eq('id', id);
  if (error) { showToast('❌ ' + error.message, true); return false; }
  return true;
}

async function deleteOrder(id) {
  const { error } = await supabase
    .from('orders')
    .delete()
    .eq('id', id);
  if (error) { showToast('❌ ' + error.message, true); return false; }
  return true;
}

async function getOrderStats() {
  const orders = await getAllOrders();
  const total = orders.length;
  const pending = orders.filter(o => o.order_status === 'Pending' || o.order_status === 'Processing').length;
  const completed = orders.filter(o => o.order_status === 'Completed').length;
  const revenue = orders.reduce((sum, o) => sum + Number(o.amount || 0), 0);
  return { total, pending, completed, revenue };
}

// ============================================================
//  CHECK AUTH ON PAGE LOAD
// ============================================================
async function checkAuth(redirectTo = 'login.html') {
  const user = await getCurrentUser();
  if (!user) {
    window.location.href = redirectTo;
    return null;
  }
  return user;
}

async function checkAdmin(redirectTo = 'admin-login.html') {
  const user = await getCurrentUser();
  if (!user) {
    window.location.href = redirectTo;
    return null;
  }
  // Check if user is admin (email contains 'admin' or custom role)
  const isAdmin = user.email?.includes('admin') || user.user_metadata?.role === 'admin';
  if (!isAdmin) {
    window.location.href = 'index.html';
    return null;
  }
  return user;
}