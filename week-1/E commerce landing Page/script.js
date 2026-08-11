const themeToggle = document.getElementById('themeToggle');
const root = document.documentElement;
const cookieBanner = document.getElementById('cookieBanner');
const acceptButton = document.getElementById('acceptCookies');
const declineButton = document.getElementById('declineCookies');
const header = document.querySelector('.site-header');
const contactForm = document.getElementById('contactForm');
const formToast = document.getElementById('formToast');

const STORAGE_KEY = 'novacart-theme';
const COOKIE_KEY = 'novacart-cookies';
let toastTimer;

function applyTheme(theme) {
  root.setAttribute('data-theme', theme);
  const icon = theme === 'dark' ? '🌙' : '☀️';
  if (themeToggle) {
    themeToggle.querySelector('.toggle-icon').textContent = icon;
  }
}

function initTheme() {
  const savedTheme = localStorage.getItem(STORAGE_KEY);
  const initialTheme = savedTheme || 'light';
  applyTheme(initialTheme);
}

function updateHeaderState() {
  if (!header) return;
  header.classList.toggle('scrolled', window.scrollY > 8);
}

function showToast(message) {
  if (!formToast) return;
  formToast.textContent = message;
  formToast.classList.add('show');

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    formToast.classList.remove('show');
  }, 2800);
}

function initCookieBanner() {
  const consent = localStorage.getItem(COOKIE_KEY);
  if (consent) {
    cookieBanner?.classList.add('hidden');
  }
}

themeToggle?.addEventListener('click', () => {
  const currentTheme = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  applyTheme(currentTheme);
  localStorage.setItem(STORAGE_KEY, currentTheme);
});

acceptButton?.addEventListener('click', () => {
  localStorage.setItem(COOKIE_KEY, 'accepted');
  cookieBanner?.classList.add('hidden');
});

declineButton?.addEventListener('click', () => {
  localStorage.setItem(COOKIE_KEY, 'declined');
  cookieBanner?.classList.add('hidden');
});

contactForm?.addEventListener('submit', (event) => {
  event.preventDefault();

  const nameInput = contactForm.querySelector('input[name="name"]');
  const emailInput = contactForm.querySelector('input[name="email"]');
  const name = nameInput?.value.trim() || '';
  const email = emailInput?.value.trim() || '';

  if (!name || !email) {
    showToast('Please enter your name and email.');
    return;
  }

  showToast(`Thanks, ${name}! We’ll be in touch soon.`);
  contactForm.reset();
});

initTheme();
initCookieBanner();
updateHeaderState();
window.addEventListener('scroll', updateHeaderState);
