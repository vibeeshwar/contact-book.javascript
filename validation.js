/*
 * validation.js
 * Checks the values typed in the contact form.
 * Each function returns an error message, or "" when the value is correct.
 */

const CATEGORIES = ["Family", "Friends", "Work", "Others"];

// Letters of any language, plus spaces, dots, apostrophes and hyphens.
const NAME_PATTERN = /^[\p{L}\p{M}][\p{L}\p{M} .'-]*$/u;

// Indian mobile numbers have 10 digits and start with 6, 7, 8 or 9.
const MOBILE_PATTERN = /^[6-9]\d{9}$/;

// text @ text . text (at least two letters at the end)
const EMAIL_PATTERN = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)*\.[A-Za-z]{2,}$/;

/**
 * Remove spaces, hyphens and the +91 or 0 prefix,
 * so "+91 98765-43210" becomes "9876543210".
 */
function cleanMobile(mobile) {
  return mobile
    .replace(/[\s-]/g, "")
    .replace(/^(\+91|0)(?=\d{10}$)/, "");
}

function validateName(name) {
  if (name === "") {
    return "Enter the contact's full name.";
  }
  if (name.length < 2) {
    return "Name must have at least 2 characters.";
  }
  if (!NAME_PATTERN.test(name)) {
    return "Name can have only letters, spaces, dots, hyphens and apostrophes.";
  }
  return "";
}

function validateMobile(mobile) {
  if (mobile === "") {
    return "Enter the mobile number.";
  }
  if (!MOBILE_PATTERN.test(mobile)) {
    return "Enter a valid 10-digit mobile number starting with 6, 7, 8 or 9.";
  }
  return "";
}

function validateEmail(email) {
  // Email is optional, so an empty value is allowed.
  if (email !== "" && !EMAIL_PATTERN.test(email)) {
    return "Enter a valid email address, for example name@example.com.";
  }
  return "";
}

function validateCategory(category) {
  return CATEGORIES.includes(category) ? "" : "Choose a category.";
}

/**
 * Check the whole form.
 * @param {Object} data      values from the form
 * @param {Array}  contacts  saved contacts, used to find duplicate numbers
 * @param {string|null} editingId  id of the contact being edited, if any
 * @returns {Object} for example { mobile: "Enter the mobile number." }.
 *                   An empty object means that every field is correct.
 */
function validateContact(data, contacts, editingId) {
  const errors = {
    name: validateName(data.name),
    mobile: validateMobile(data.mobile),
    email: validateEmail(data.email),
    category: validateCategory(data.category)
  };

  // Two contacts cannot have the same mobile number.
  // A contact being edited is not compared with itself.
  const duplicate = contacts.find(
    (contact) => contact.mobile === data.mobile && contact.id !== editingId
  );
  if (errors.mobile === "" && duplicate) {
    errors.mobile = `This number is already saved for ${duplicate.name}.`;
  }

  // Keep only the fields that have an error message.
  Object.keys(errors).forEach((field) => {
    if (errors[field] === "") {
      delete errors[field];
    }
  });
  return errors;
}
