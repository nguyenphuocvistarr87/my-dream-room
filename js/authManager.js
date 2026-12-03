const ACCOUNTS_KEY = 'MY_DREAM_ROOM_ACCOUNTS_V1';
const SESSION_KEY = 'MY_DREAM_ROOM_SESSION_V1';

function readAccounts() {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeAccounts(list) {
  try {
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(list));
  } catch {
    // Bỏ qua nếu bộ nhớ đầy
  }
}

// Kiểm tra quy định mật khẩu: ít nhất 1 chữ HOA, 1 chữ thường, 1 chữ số và >= 6 ký tự
export function validatePassword(password = '') {
  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasMinLen = password.length >= 6;
  return {
    hasUpper,
    hasLower,
    hasNumber,
    hasMinLen,
    isValid: hasUpper && hasLower && hasNumber && hasMinLen,
  };
}

export function getCurrentSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const session = JSON.parse(raw);
    const accounts = readAccounts();
    const exists = accounts.find((a) => a.accountId === session.accountId);
    return exists ? session : null;
  } catch {
    return null;
  }
}

function saveSession(account) {
  const session = {
    accountId: account.accountId,
    username: account.username,
    email: account.email || '',
    provider: account.provider,
    displayName: account.displayName || account.username,
  };
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return session;
}

export function logoutSession() {
  localStorage.removeItem(SESSION_KEY);
}

// Đăng ký bằng Tài khoản thường
export function registerLocalAccount({ username, password, confirmPassword }) {
  const cleanUser = (username || '').trim();
  if (cleanUser.length < 3 || cleanUser.length > 20) {
    return { ok: false, error: 'Tên tài khoản cần từ 3 đến 20 ký tự!' };
  }
  if (!/^[a-zA-Z0-9_.-]+$/.test(cleanUser)) {
    return { ok: false, error: 'Tên tài khoản chỉ gồm chữ, số và ký tự _ . -' };
  }

  const pwCheck = validatePassword(password);
  if (!pwCheck.isValid) {
    return {
      ok: false,
      error: 'Mật khẩu phải có tối thiểu 6 ký tự, gồm ít nhất 1 chữ HOA, 1 chữ thường và 1 chữ số!',
    };
  }
  if (password !== confirmPassword) {
    return { ok: false, error: 'Mật khẩu nhập lại không khớp!' };
  }

  const accounts = readAccounts();
  const duplicate = accounts.find(
    (a) => a.provider === 'local' && a.username.toLowerCase() === cleanUser.toLowerCase()
  );
  if (duplicate) {
    return { ok: false, error: 'Tên tài khoản này đã tồn tại, hãy chọn tên khác!' };
  }

  const newAccount = {
    accountId: `local_${cleanUser.toLowerCase()}_${Date.now()}`,
    username: cleanUser,
    password,
    provider: 'local',
    displayName: cleanUser,
    createdAt: Date.now(),
  };

  accounts.push(newAccount);
  writeAccounts(accounts);
  const session = saveSession(newAccount);
  return { ok: true, isNew: true, session };
}

// Đăng nhập bằng Tài khoản thường
export function loginLocalAccount({ username, password }) {
  const cleanUser = (username || '').trim();
  if (!cleanUser || !password) {
    return { ok: false, error: 'Vui lòng nhập đầy đủ tài khoản và mật khẩu!' };
  }

  const accounts = readAccounts();
  const found = accounts.find(
    (a) => a.provider === 'local' && a.username.toLowerCase() === cleanUser.toLowerCase()
  );
  if (!found || found.password !== password) {
    return { ok: false, error: 'Sai tên tài khoản hoặc mật khẩu!' };
  }

  const session = saveSession(found);
  return { ok: true, isNew: false, session };
}

// Lấy danh sách tài khoản Google đã từng dùng để chọn nhanh
export function getSavedGoogleAccounts() {
  return readAccounts().filter((a) => a.provider === 'google');
}

// Đăng ký / Đăng nhập bằng Google (tài khoản mới -> vào tạo nhân vật, tài khoản cũ -> vào thẳng nhà)
export function loginOrRegisterGoogle({ email, displayName }) {
  const cleanEmail = (email || '').trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return { ok: false, error: 'Vui lòng nhập địa chỉ Gmail hợp lệ (VD: ban@gmail.com)!' };
  }

  const accounts = readAccounts();
  let found = accounts.find((a) => a.provider === 'google' && a.email === cleanEmail);
  let isNew = false;

  if (!found) {
    isNew = true;
    const fallbackName = cleanEmail.split('@')[0];
    found = {
      accountId: `gg_${cleanEmail.replace(/[^a-z0-9]/g, '_')}`,
      username: cleanEmail,
      email: cleanEmail,
      provider: 'google',
      displayName: (displayName || fallbackName).trim() || fallbackName,
      createdAt: Date.now(),
    };
    accounts.push(found);
    writeAccounts(accounts);
  }

  const session = saveSession(found);
  return { ok: true, isNew, session };
}