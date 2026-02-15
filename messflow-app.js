// messflow-app.js - Shared logic & new features for all portals

// ────────────────────────────────────────────────
// CONFIG & CONSTANTS
// ────────────────────────────────────────────────

const STORAGE_USER = 'messflow_currentUser';
const STORAGE_DATA  = 'messflow_students';

const ACCESS_KEYS = {
  staff:  'staff123',
  warden: 'warden456'
};

const ROLES = {
  student: { page: 'student.html' },
  staff:   { page: 'staff.html'   },
  warden:  { page: 'warden.html'  }
};

// ────────────────────────────────────────────────
// UTILITIES
// ────────────────────────────────────────────────

function getUser() {
  const data = localStorage.getItem(STORAGE_USER);
  return data ? JSON.parse(data) : null;
}

function setUser(user) {
  localStorage.setItem(STORAGE_USER, JSON.stringify(user));
}

function clearUser() {
  localStorage.removeItem(STORAGE_USER);
}

function getStudents() {
  return JSON.parse(localStorage.getItem(STORAGE_DATA) || '{}');
}

function saveStudents(data) {
  localStorage.setItem(STORAGE_DATA, JSON.stringify(data));
}

function showToast(message, type = 'success') {
  const toast = document.createElement('div');
  toast.className = `fixed bottom-6 right-6 px-6 py-4 rounded-xl shadow-2xl text-white font-medium z-50 transform transition-all duration-500 translate-y-20 opacity-0`;
  toast.style.background = type === 'success' ? 'rgba(34,197,94,0.95)' : 'rgba(239,68,68,0.95)';
  toast.textContent = message;
  document.body.appendChild(toast);

  setTimeout(() => {
    toast.classList.remove('translate-y-20', 'opacity-0');
    toast.classList.add('translate-y-0', 'opacity-100');
  }, 100);

  setTimeout(() => {
    toast.classList.add('translate-y-20', 'opacity-0');
    setTimeout(() => toast.remove(), 500);
  }, 3500);
}

// ────────────────────────────────────────────────
// LOGIN PAGE LOGIC (index.html)
// ────────────────────────────────────────────────

function initLogin() {
  if (!document.querySelector('.role-card')) return;

  let currentRole = 'student';

  window.selectRole = function(role) {
    currentRole = role;
    document.querySelectorAll('.role-card').forEach(c => {
      c.classList.toggle('active', c.dataset.role === role);
    });
    ['student','staff','warden'].forEach(r => {
      document.getElementById(`${r}Input`).classList.toggle('hidden', r !== role);
    });
    setTimeout(() => {
      document.querySelector(`#${role}Input input`)?.focus();
    }, 150);
  };

  window.login = async function() {
    const btn = document.querySelector('button[onclick="login()"]');
    btn.disabled = true;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i> Logging in...';

    await new Promise(r => setTimeout(r, 800));

    let success = false;
    let page = '';

    if (currentRole === 'student') {
      const roll = document.getElementById('roll')?.value.trim().toUpperCase();
      if (!roll) {
        showToast('Enter roll number', 'error');
      } else if (!/^[A-Za-z0-9]{7,12}$/.test(roll)) {
        showToast('Invalid roll number format', 'error');
      } else {
        setUser({ role: 'student', roll });
        success = true;
        page = 'student.html';
      }
    } else if (currentRole === 'staff') {
      const key = document.getElementById('staffKey')?.value.trim();
      if (key === ACCESS_KEYS.staff) {
        setUser({ role: 'staff' });
        success = true;
        page = 'staff.html';
      } else {
        showToast('Invalid staff key', 'error');
      }
    } else if (currentRole === 'warden') {
      const key = document.getElementById('wardenKey')?.value.trim();
      if (key === ACCESS_KEYS.warden) {
        setUser({ role: 'warden' });
        success = true;
        page = 'warden.html';
      } else {
        showToast('Invalid warden key', 'error');
      }
    }

    if (success) {
      btn.innerHTML = '<i class="fas fa-check mr-2"></i> Success!';
      btn.classList.add('bg-green-600');
      showToast('Login successful!', 'success');
      setTimeout(() => location.href = page, 1200);
    } else {
      btn.disabled = false;
      btn.innerHTML = 'Login Now';
    }
  };

  // Init
  selectRole('student');
}

// ────────────────────────────────────────────────
// ALL PORTALS - Common protection & features
// ────────────────────────────────────────────────

function initPortal() {
  const user = getUser();
  if (!user || !ROLES[user.role]) {
    location.href = 'index.html';
    return;
  }

  // Show roll if student
  document.getElementById('rollDisplay')?.setAttribute('textContent', user.roll || 'User');

  // Enhanced logout
  window.logout = function() {
    if (confirm("Logout from MessFlow?")) {
      clearUser();
      showToast('Logged out successfully', 'success');
      setTimeout(() => location.href = 'index.html', 1200);
    }
  };

  // Optional auto-refresh (calls page-specific load function if exists)
  setInterval(() => {
    if (typeof loadStudentData === 'function') loadStudentData();
    if (typeof loadFeedbacks === 'function') loadFeedbacks();
  }, 20000);
}

// ────────────────────────────────────────────────
// Auto-initialize on every page load
// ────────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', () => {
  if (document.querySelector('.role-card')) {
    initLogin();
  } else {
    initPortal();
  }
});