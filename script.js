'use strict';

const STORAGE_KEY = 'contactBookContacts_v1';
const categories = ['Family', 'Friends', 'Work', 'Others'];
const categoryClass = { Family: 'family', Friends: 'friends', Work: 'work', Others: 'others' };
let contacts = loadContacts();
let activeCategory = 'All';
let showingFavourites = false;
let toastTimer;

const $ = (id) => document.getElementById(id);
const elements = {
  total: $('totalCount'), favourites: $('favCount'), family: $('familyCount'), friends: $('friendsCount'),
  work: $('workCount'), others: $('othersCount'), bar: $('categoryBar'), search: $('searchInput'),
  clearSearch: $('clearSearch'), grid: $('contactGrid'), empty: $('emptyState'), heading: $('listHeading'),
  resultCount: $('resultCount'), backdrop: $('modalBackdrop'), form: $('contactForm'), alert: $('formAlert'),
  modalTitle: $('modalTitle'), saveButton: $('saveButton'), toast: $('toast')
};

function loadContacts() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(saved) ? saved : [];
  } catch (error) {
    console.warn('Saved contacts could not be loaded.', error);
    return [];
  }
}
function saveContacts() { localStorage.setItem(STORAGE_KEY, JSON.stringify(contacts)); }
function escapeHTML(value = '') {
  return String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
}
function initials(name) {
  return name.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase();
}
function showToast(message) {
  elements.toast.textContent = message;
  elements.toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => elements.toast.classList.remove('show'), 2400);
}
function renderStats() {
  const counts = Object.fromEntries(categories.map(category => [category, contacts.filter(c => c.category === category).length]));
  elements.total.textContent = contacts.length;
  elements.favourites.textContent = contacts.filter(c => c.favourite).length;
  elements.family.textContent = counts.Family;
  elements.friends.textContent = counts.Friends;
  elements.work.textContent = counts.Work;
  elements.others.textContent = counts.Others;
  const total = contacts.length;
  elements.bar.innerHTML = total ? categories.map(category => `<span class="${categoryClass[category]}" style="width:${counts[category] / total * 100}%"></span>`).join('') : '<span class="empty-bar"></span>';
}
function getVisibleContacts() {
  const query = elements.search.value.trim().toLowerCase();
  return contacts.filter(contact => {
    const matchesCategory = activeCategory === 'All' || contact.category === activeCategory;
    const matchesFavourite = !showingFavourites || contact.favourite;
    const searchable = `${contact.name} ${contact.mobile} ${contact.email || ''}`.toLowerCase();
    return matchesCategory && matchesFavourite && searchable.includes(query);
  }).sort((a, b) => a.name.localeCompare(b.name));
}
function renderContacts() {
  const visible = getVisibleContacts();
  elements.heading.textContent = showingFavourites ? 'Favourite contacts' : activeCategory === 'All' ? 'All contacts' : `${activeCategory} contacts`;
  elements.resultCount.textContent = visible.length ? `${visible.length} ${visible.length === 1 ? 'contact' : 'contacts'}` : '';
  elements.grid.innerHTML = visible.map(contact => {
    const category = categoryClass[contact.category] || 'others';
    return `<article class="contact-card">
      <div class="card-top">
        <div class="avatar ${category}">${escapeHTML(initials(contact.name))}</div>
        <div class="contact-main"><h3>${escapeHTML(contact.name)}</h3><span class="category-label ${category}">${escapeHTML(contact.category)}</span></div>
        <button class="star-button ${contact.favourite ? 'favourite' : ''}" data-action="favourite" data-id="${contact.id}" aria-label="${contact.favourite ? 'Remove from' : 'Add to'} favourites">${contact.favourite ? '★' : '☆'}</button>
      </div>
      <div class="contact-details">
        <div class="detail-line"><span class="detail-icon">♧</span><span>${escapeHTML(contact.mobile)}</span></div>
        ${contact.email ? `<div class="detail-line"><span class="detail-icon">✉</span><span>${escapeHTML(contact.email)}</span></div>` : ''}
        ${contact.address ? `<div class="detail-line"><span class="detail-icon">⌖</span><span>${escapeHTML(contact.address)}</span></div>` : ''}
      </div>
      <div class="card-actions"><button class="text-action" data-action="edit" data-id="${contact.id}">✎ &nbsp;Edit</button><button class="text-action delete" data-action="delete" data-id="${contact.id}">▤ &nbsp;Delete</button></div>
    </article>`;
  }).join('');
  const hasResults = visible.length > 0;
  elements.grid.hidden = !hasResults;
  elements.empty.hidden = hasResults;
  if (!hasResults) {
    const hasAnyContacts = contacts.length > 0;
    $('emptyTitle').textContent = hasAnyContacts ? 'No contacts found' : 'Your contact book is empty';
    $('emptyText').textContent = hasAnyContacts ? 'Try changing your search or filter.' : 'Add your first contact to get started.';
    $('emptyAdd').hidden = hasAnyContacts;
  }
  document.querySelectorAll('.filter-chip').forEach(button => button.classList.toggle('selected', button.dataset.category === activeCategory));
}
function render() { renderStats(); renderContacts(); }
function openModal(contact = null) {
  elements.form.reset();
  clearErrors();
  $('contactId').value = contact ? contact.id : '';
  elements.modalTitle.textContent = contact ? 'Edit contact' : 'Add contact';
  elements.saveButton.textContent = contact ? 'Update contact' : 'Save contact';
  if (contact) {
    $('fullName').value = contact.name;
    $('mobile').value = contact.mobile;
    $('email').value = contact.email || '';
    $('address').value = contact.address || '';
    $('category').value = contact.category;
  }
  elements.backdrop.hidden = false;
  document.body.style.overflow = 'hidden';
  setTimeout(() => $('fullName').focus(), 40);
}
function closeModal() {
  elements.backdrop.hidden = true;
  document.body.style.overflow = '';
  clearErrors();
}
function clearErrors() {
  ['nameError', 'mobileError', 'emailError'].forEach(id => $(id).textContent = '');
  document.querySelectorAll('.form-group input').forEach(input => input.classList.remove('invalid'));
  elements.alert.hidden = true;
}
function setError(inputId, errorId, message) {
  $(inputId).classList.add('invalid');
  $(errorId).textContent = message;
}
function validateForm() {
  clearErrors();
  let valid = true;
  const name = $('fullName').value.trim();
  const mobile = $('mobile').value.trim();
  const email = $('email').value.trim();
  if (name.length < 2 || !/[A-Za-z\u0B80-\u0BFF]/.test(name)) {
    setError('fullName', 'nameError', 'Enter the contact’s full name.'); valid = false;
  }
  if (!/^[6-9]\d{9}$/.test(mobile)) {
    setError('mobile', 'mobileError', 'Enter a valid 10-digit mobile number starting with 6, 7, 8 or 9.'); valid = false;
  } else {
    const editingId = $('contactId').value;
    if (contacts.some(c => c.mobile === mobile && c.id !== editingId)) {
      setError('mobile', 'mobileError', 'This mobile number is already saved.'); valid = false;
    }
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    setError('email', 'emailError', 'Enter a valid email address, for example name@example.com.'); valid = false;
  }
  if (!valid) elements.alert.hidden = false;
  return valid;
}
function handleSave(event) {
  event.preventDefault();
  if (!validateForm()) return;
  const id = $('contactId').value;
  const previous = contacts.find(c => c.id === id);
  const contact = {
    id: id || (crypto.randomUUID ? crypto.randomUUID() : String(Date.now())),
    name: $('fullName').value.trim().replace(/\s+/g, ' '),
    mobile: $('mobile').value.trim(), email: $('email').value.trim(),
    address: $('address').value.trim(), category: $('category').value,
    favourite: previous ? previous.favourite : false
  };
  if (previous) {
    contacts = contacts.map(c => c.id === id ? contact : c);
    showToast('Contact updated successfully.');
  } else {
    contacts.push(contact);
    showToast('Contact added successfully.');
  }
  saveContacts(); closeModal(); render();
}
function handleCardAction(event) {
  const button = event.target.closest('button[data-action]');
  if (!button) return;
  const { action, id } = button.dataset;
  const contact = contacts.find(c => c.id === id);
  if (!contact) return;
  if (action === 'edit') openModal(contact);
  if (action === 'favourite') {
    contact.favourite = !contact.favourite;
    saveContacts(); render();
    showToast(contact.favourite ? 'Added to favourites.' : 'Removed from favourites.');
  }
  if (action === 'delete') {
    if (confirm(`Delete ${contact.name} from your contacts?`)) {
      contacts = contacts.filter(c => c.id !== id);
      saveContacts(); render(); showToast('Contact deleted.');
    }
  }
}
function setView(favourites) {
  showingFavourites = favourites;
  $('allNav').classList.toggle('active', !favourites);
  $('favNav').classList.toggle('active', favourites);
  renderContacts();
}

$('addTop').addEventListener('click', () => openModal());
$('emptyAdd').addEventListener('click', () => openModal());
$('closeModal').addEventListener('click', closeModal);
$('cancelModal').addEventListener('click', closeModal);
elements.backdrop.addEventListener('click', event => { if (event.target === elements.backdrop) closeModal(); });
elements.form.addEventListener('submit', handleSave);
elements.grid.addEventListener('click', handleCardAction);
elements.search.addEventListener('input', () => { elements.clearSearch.hidden = !elements.search.value; renderContacts(); });
elements.clearSearch.addEventListener('click', () => { elements.search.value = ''; elements.clearSearch.hidden = true; renderContacts(); elements.search.focus(); });
document.querySelectorAll('.filter-chip').forEach(button => button.addEventListener('click', () => { activeCategory = button.dataset.category; showingFavourites = false; setView(false); renderContacts(); }));
$('allNav').addEventListener('click', () => { activeCategory = 'All'; elements.search.value = ''; elements.clearSearch.hidden = true; setView(false); renderContacts(); });
$('favNav').addEventListener('click', () => { activeCategory = 'All'; elements.search.value = ''; elements.clearSearch.hidden = true; setView(true); });
document.addEventListener('keydown', event => { if (event.key === 'Escape' && !elements.backdrop.hidden) closeModal(); });
$('mobile').addEventListener('input', event => { event.target.value = event.target.value.replace(/\D/g, '').slice(0, 10); });
render();
