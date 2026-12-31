/*
 * script.js
 * Main file of the Contact Book.
 * It handles user actions, updates the contact list and draws the page.
 *
 * Every change follows the same path:
 *   user action -> update the contacts array -> save -> render the page
 */

// ---------- 1. Application data ----------

let contacts = loadContacts(); // All saved contacts
let currentView = "all";       // "all" or "favourites"
let currentCategory = "All";   // Selected category filter
let searchText = "";           // Text typed in the search bar
let editingId = null;          // Contact being edited (null = adding a new one)
let selectedId = null;         // Contact open in the details or delete dialog

// ---------- 2. Page elements ----------

const getElement = (id) => document.getElementById(id);

const contactList = getElement("contact-list");
const cardTemplate = getElement("contact-card-template");
const searchInput = getElement("search-input");
const contactForm = getElement("contact-form");
const formDialog = getElement("form-dialog");
const detailsDialog = getElement("details-dialog");
const confirmDialog = getElement("confirm-dialog");

// ---------- 3. Contact operations ----------

/**
 * Save a new version of the list. The array on screen is replaced only
 * when the browser has really stored the data.
 */
function updateContacts(newContacts) {
  if (!saveContacts(newContacts)) {
    return false;
  }
  contacts = newContacts;
  render();
  return true;
}

function addContact(data) {
  const newContact = {
    id: createId(),
    ...data,
    favourite: false,
    createdAt: new Date().toISOString()
  };
  return updateContacts([...contacts, newContact]);
}

function editContact(id, data) {
  // { ...contact, ...data } keeps id, favourite and createdAt,
  // and replaces only the values that came from the form.
  const newContacts = contacts.map((contact) =>
    contact.id === id ? { ...contact, ...data } : contact
  );
  return updateContacts(newContacts);
}

function deleteContact(id) {
  return updateContacts(contacts.filter((contact) => contact.id !== id));
}

function toggleFavourite(id) {
  const newContacts = contacts.map((contact) =>
    contact.id === id ? { ...contact, favourite: !contact.favourite } : contact
  );
  return updateContacts(newContacts);
}

function findContact(id) {
  return contacts.find((contact) => contact.id === id);
}

function createId() {
  // Current time plus a random part gives a unique id.
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

// ---------- 4. Search and filter ----------

function matchesSearch(contact) {
  const text = searchText.trim().toLowerCase();
  if (text === "") {
    return true;
  }
  // Numbers are saved without spaces, so remove them from the search too.
  const numberText = text.replace(/[\s-]/g, "").replace(/^\+91/, "");

  return (
    contact.name.toLowerCase().includes(text) ||
    contact.email.toLowerCase().includes(text) ||
    (numberText !== "" && contact.mobile.includes(numberText))
  );
}

/** Contacts that match the view, category and search text, sorted by name. */
function getVisibleContacts() {
  return contacts
    .filter((contact) => currentView === "all" || contact.favourite)
    .filter((contact) => currentCategory === "All" || contact.category === currentCategory)
    .filter(matchesSearch)
    .sort((a, b) => a.name.localeCompare(b.name));
}

// ---------- 5. Drawing the page ----------

function render() {
  const visibleContacts = getVisibleContacts();
  renderDashboard();
  renderControls();
  renderList(visibleContacts);
  renderEmptyState(visibleContacts.length);
}

function renderDashboard() {
  getElement("total-count").textContent = contacts.length;
  getElement("favourite-count").textContent =
    contacts.filter((contact) => contact.favourite).length;

  CATEGORIES.forEach((category) => {
    const count = contacts.filter((contact) => contact.category === category).length;
    getElement(`count-${category}`).textContent = count;
    // The width of each colour in the bar depends on its count.
    document.querySelector(`#category-bar [data-category="${category}"]`)
      .style.flexGrow = count;
  });
}

/** Highlight the selected view and category buttons. */
function renderControls() {
  document.querySelectorAll(".nav-link").forEach((button) => {
    setActive(button, button.dataset.view === currentView);
  });
  document.querySelectorAll(".filter").forEach((button) => {
    setActive(button, button.dataset.category === currentCategory);
  });
  getElement("list-title").textContent =
    currentView === "all" ? "All contacts" : "Favourite contacts";
}

function setActive(button, isActive) {
  button.classList.toggle("active", isActive);
  button.setAttribute("aria-pressed", isActive);
}

function renderList(visibleContacts) {
  contactList.replaceChildren(...visibleContacts.map(createCard));

  const count = visibleContacts.length;
  getElement("result-count").textContent =
    count === 0 ? "" : `${count} ${count === 1 ? "contact" : "contacts"}`;
}

/**
 * Build one contact card from the template.
 * textContent is used instead of innerHTML, so text typed by the user
 * is always shown as plain text and can never run as code.
 */
function createCard(contact) {
  const card = cardTemplate.content.firstElementChild.cloneNode(true);
  card.dataset.id = contact.id;
  card.dataset.category = contact.category;

  card.querySelector(".avatar").textContent = getInitials(contact.name);
  card.querySelector(".card-name").textContent = contact.name;
  card.querySelector(".badge").textContent = contact.category;
  card.querySelector(".card-mobile").textContent = formatMobile(contact.mobile);
  card.querySelector(".card-email").textContent = contact.email || "No email added";

  const star = card.querySelector(".favourite-button");
  star.classList.toggle("is-favourite", contact.favourite);
  star.setAttribute("aria-pressed", contact.favourite);
  star.setAttribute("aria-label", `Favourite: ${contact.name}`);
  card.querySelector('[data-action="edit"]').setAttribute("aria-label", `Edit ${contact.name}`);
  card.querySelector('[data-action="delete"]').setAttribute("aria-label", `Delete ${contact.name}`);
  return card;
}

/** Show a helpful message when there is no card to display. */
function renderEmptyState(visibleCount) {
  const emptyState = getElement("empty-state");
  emptyState.hidden = visibleCount > 0;
  if (visibleCount > 0) {
    return;
  }

  let title = "No matching contacts";
  let text = "Try a different search or category.";
  let buttonText = "Clear search and filters";

  if (contacts.length === 0) {
    title = "Your contact book is empty";
    text = "Add your first contact to get started.";
    buttonText = "Add contact";
  } else if (currentView === "favourites" && !contacts.some((contact) => contact.favourite)) {
    title = "No favourites yet";
    text = "Select the star on a contact to see it here.";
    buttonText = "Show all contacts";
  }

  getElement("empty-title").textContent = title;
  getElement("empty-text").textContent = text;
  getElement("empty-button").textContent = buttonText;
}

function getInitials(name) {
  const words = name.split(" ").filter((word) => word !== "");
  const first = words[0][0];
  const last = words.length > 1 ? words[words.length - 1][0] : "";
  return (first + last).toUpperCase();
}

function formatMobile(mobile) {
  return `${mobile.slice(0, 5)} ${mobile.slice(5)}`;
}

// ---------- 6. Add and edit form ----------

/** Open the form empty (to add) or filled with a contact (to edit). */
function openForm(contact = null) {
  editingId = contact ? contact.id : null;
  contactForm.reset();
  showErrors({});

  if (contact) {
    ["name", "mobile", "email", "address", "category"].forEach((field) => {
      contactForm.elements[field].value = contact[field];
    });
  }
  getElement("form-title").textContent = contact ? "Edit contact" : "Add contact";
  getElement("save-button").textContent = contact ? "Save changes" : "Save contact";
  formDialog.showModal();
  contactForm.elements.name.focus();
}

function readForm() {
  const fields = contactForm.elements;
  return {
    name: fields.name.value.trim().replace(/\s+/g, " "),
    mobile: cleanMobile(fields.mobile.value),
    email: fields.email.value.trim(),
    address: fields.address.value.trim(),
    category: fields.category.value
  };
}

/** Show each error below its field and a message at the top of the form. */
function showErrors(errors) {
  ["name", "mobile", "email", "category"].forEach((field) => {
    getElement(`${field}-error`).textContent = errors[field] || "";
    contactForm.elements[field].setAttribute("aria-invalid", Boolean(errors[field]));
  });
  const hasErrors = Object.keys(errors).length > 0;
  showFormAlert(hasErrors ? "Please correct the highlighted fields." : "");
}

function showFormAlert(message) {
  const alertBox = getElement("form-alert");
  alertBox.textContent = message;
  alertBox.hidden = message === "";
}

function handleFormSubmit(event) {
  event.preventDefault(); // Stop the browser from reloading the page.

  const data = readForm();
  const errors = validateContact(data, contacts, editingId);
  showErrors(errors);

  const firstWrongField = Object.keys(errors)[0];
  if (firstWrongField) {
    contactForm.elements[firstWrongField].focus();
    return;
  }

  const isEditing = editingId !== null;
  const saved = isEditing ? editContact(editingId, data) : addContact(data);
  if (!saved) {
    showFormAlert("The contact could not be saved because browser storage is full or blocked.");
    return;
  }
  formDialog.close();
  showNotification(isEditing ? `${data.name} was updated.` : `${data.name} was added.`);
}

// ---------- 7. Details, delete and favourite ----------

function openDetails(contact) {
  selectedId = contact.id;
  detailsDialog.dataset.category = contact.category;
  getElement("details-avatar").textContent = getInitials(contact.name);
  getElement("details-name").textContent = contact.name;
  getElement("details-category").textContent = contact.category;
  setLink(getElement("details-mobile"), formatMobile(contact.mobile), `tel:+91${contact.mobile}`);
  setLink(getElement("details-email"), contact.email, `mailto:${contact.email}`);
  getElement("details-address").textContent = contact.address || "Not added";
  getElement("details-favourite").textContent = contact.favourite ? "Yes" : "No";
  getElement("details-created").textContent =
    new Date(contact.createdAt).toLocaleDateString("en-IN", { dateStyle: "long" });
  detailsDialog.showModal();
}

function setLink(link, text, address) {
  link.textContent = text || "Not added";
  if (text) {
    link.href = address;
  } else {
    link.removeAttribute("href");
  }
}

function askBeforeDelete(contact) {
  selectedId = contact.id;
  getElement("confirm-text").textContent =
    `${contact.name} will be removed permanently. This cannot be undone.`;
  confirmDialog.showModal();
}

function handleConfirmDelete() {
  const contact = findContact(selectedId);
  confirmDialog.close();
  if (contact && deleteContact(contact.id)) {
    showNotification(`${contact.name} was deleted.`);
  } else {
    showNotification("The contact could not be deleted.", "error");
  }
}

function handleFavourite(contact) {
  if (!toggleFavourite(contact.id)) {
    showNotification("The favourite could not be saved.", "error");
    return;
  }
  showNotification(contact.favourite
    ? `${contact.name} was removed from favourites.`
    : `${contact.name} was added to favourites.`);

  // The cards were drawn again, so put the keyboard focus back on the star.
  const star = contactList.querySelector(`[data-id="${contact.id}"] .favourite-button`);
  if (star) {
    star.focus();
  }
}

// ---------- 8. Notifications ----------

function showNotification(message, type = "success") {
  const box = document.createElement("p");
  box.className = `notification ${type}`;
  box.textContent = message;
  getElement("notifications").replaceChildren(box);
  setTimeout(() => box.remove(), 3500);
}

// ---------- 9. Event listeners ----------

function clearFilters() {
  searchText = "";
  searchInput.value = "";
  currentCategory = "All";
}

getElement("add-contact-button").addEventListener("click", () => openForm());
contactForm.addEventListener("submit", handleFormSubmit);
getElement("confirm-delete").addEventListener("click", handleConfirmDelete);

// "input" runs after every key press, so results change while typing.
searchInput.addEventListener("input", () => {
  searchText = searchInput.value;
  render();
});

getElement("category-filters").addEventListener("click", (event) => {
  const button = event.target.closest(".filter");
  if (button) {
    currentCategory = button.dataset.category;
    render();
  }
});

document.querySelectorAll(".nav-link").forEach((button) => {
  button.addEventListener("click", () => {
    currentView = button.dataset.view;
    render();
  });
});

// One listener on the list handles the buttons of every card
// (this is called event delegation).
contactList.addEventListener("click", (event) => {
  const button = event.target.closest("[data-action]");
  if (!button) {
    return;
  }
  const contact = findContact(button.closest(".card").dataset.id);
  const actions = {
    view: openDetails,
    edit: openForm,
    delete: askBeforeDelete,
    favourite: handleFavourite
  };
  actions[button.dataset.action](contact);
});

getElement("details-edit").addEventListener("click", () => {
  detailsDialog.close();
  openForm(findContact(selectedId));
});

getElement("details-delete").addEventListener("click", () => {
  detailsDialog.close();
  askBeforeDelete(findContact(selectedId));
});

getElement("empty-button").addEventListener("click", () => {
  if (contacts.length === 0) {
    openForm();
    return;
  }
  clearFilters();
  if (!contacts.some((contact) => contact.favourite)) {
    currentView = "all";
  }
  render();
});

// Every button with data-close closes the dialog that contains it.
document.querySelectorAll("[data-close]").forEach((button) => {
  button.addEventListener("click", () => button.closest("dialog").close());
});

// If contacts change in another tab, show the latest list here too.
window.addEventListener("storage", () => {
  contacts = loadContacts();
  render();
});

// ---------- 10. Start the application ----------

render();
