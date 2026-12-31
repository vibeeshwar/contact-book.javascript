/*
 * storage.js
 * Reads contacts from LocalStorage and writes them back.
 * No other file in this project uses localStorage directly.
 */

// The name under which the contact list is kept in the browser.
const STORAGE_KEY = "contactBook.contacts";

/**
 * Get the saved contacts.
 * LocalStorage can hold only text, so JSON.parse() turns the text
 * back into an array of objects.
 * @returns {Array} saved contacts, or an empty array if there are none
 */
function loadContacts() {
  let savedText = null;

  try {
    savedText = localStorage.getItem(STORAGE_KEY);
    if (savedText === null) {
      return []; // First visit: nothing has been saved yet.
    }

    const contacts = JSON.parse(savedText);
    if (!Array.isArray(contacts)) {
      throw new Error("Saved data is not a list of contacts.");
    }
    return contacts;
  } catch (error) {
    console.error("Could not read saved contacts:", error);
    keepDamagedData(savedText);
    return [];
  }
}

/**
 * Save the full contact list.
 * JSON.stringify() turns the array into text before it is stored.
 * @param {Array} contacts
 * @returns {boolean} true if saved, false if the browser refused
 */
function saveContacts(contacts) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(contacts));
    return true;
  } catch (error) {
    // Happens when storage is full or blocked by the browser.
    console.error("Could not save contacts:", error);
    return false;
  }
}

/**
 * If the saved text cannot be read, keep a copy under another name
 * so that the next save does not destroy it.
 */
function keepDamagedData(savedText) {
  if (savedText === null) {
    return;
  }
  try {
    localStorage.setItem(STORAGE_KEY + ".damaged", savedText);
  } catch (error) {
    console.error("Could not keep a copy of the damaged data:", error);
  }
}
