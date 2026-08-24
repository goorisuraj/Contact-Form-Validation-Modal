/* =========================================================
   ELEMENT REFERENCES
========================================================= */
const form = document.getElementById("contactForm");
const submitBtn = document.getElementById("submitBtn");

const messageInput = document.getElementById("message");
const messageCounter = document.getElementById("message-counter");
const MESSAGE_MAX_LENGTH = 500;
const MESSAGE_MIN_LENGTH = 10;

const modalOverlay = document.getElementById("modalOverlay");
const modal = document.getElementById("modal");
const modalCloseBtn = document.getElementById("modalCloseBtn");
const modalCloseIcon = document.getElementById("modalCloseIcon");

/* =========================================================
   VALIDATION RULES
   Each rule receives the trimmed field value and returns
   an error string, or an empty string when the value passes.
   Keeping rules as small pure functions makes them reusable
   and easy to unit test independently of the DOM.
========================================================= */
const validators = {
  fullName(value) {
    if (!value) return "Full name is required.";
    if (value.length < 2) return "Full name must be at least 2 characters.";
    return "";
  },

  email(value) {
    if (!value) return "Email address is required.";
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(value)) return "Enter a valid email address.";
    return "";
  },

  phone(value) {
    if (!value) return "Phone number is required.";
    // Allows digits, spaces, dashes, parentheses, and an optional leading +
    const phonePattern = /^\+?[0-9\s\-()]{7,20}$/;
    if (!phonePattern.test(value)) return "Enter a valid phone number.";
    const digitCount = value.replace(/\D/g, "").length;
    if (digitCount < 7) return "Phone number must contain at least 7 digits.";
    return "";
  },

  subject(value) {
    if (!value) return "Subject is required.";
    if (value.length < 3) return "Subject must be at least 3 characters.";
    return "";
  },

  message(value) {
    if (!value) return "Message is required.";
    if (value.length < MESSAGE_MIN_LENGTH) {
      return `Message must be at least ${MESSAGE_MIN_LENGTH} characters.`;
    }
    if (value.length > MESSAGE_MAX_LENGTH) {
      return `Message cannot exceed ${MESSAGE_MAX_LENGTH} characters.`;
    }
    return "";
  },
};

/* =========================================================
   VALIDATION HELPERS
========================================================= */

/**
 * Runs the validator for a single field, updates its error UI,
 * and returns true if the field is valid.
 */
function validateField(name) {
  const input = form.elements[name];
  const wrapper = form.querySelector(`[data-field="${name}"]`);
  const errorEl = document.getElementById(`${name}-error`);

  const value = input.value.trim();
  const errorMessage = validators[name](value);

  if (errorMessage) {
    wrapper.classList.add("is-invalid");
    errorEl.textContent = errorMessage;
    return false;
  }

  wrapper.classList.remove("is-invalid");
  errorEl.textContent = "";
  return true;
}

/**
 * Validates every field in the form and returns true only
 * if all fields pass.
 */
function validateForm() {
  const fieldNames = Object.keys(validators);
  let isFormValid = true;

  fieldNames.forEach((name) => {
    const fieldIsValid = validateField(name);
    if (!fieldIsValid) isFormValid = false;
  });

  return isFormValid;
}

/* =========================================================
   LIVE VALIDATION
   Clear a field's error the moment the user corrects it,
   rather than waiting for the next submit attempt.
========================================================= */
Object.keys(validators).forEach((name) => {
  const input = form.elements[name];

  input.addEventListener("blur", () => validateField(name));

  input.addEventListener("input", () => {
    const wrapper = form.querySelector(`[data-field="${name}"]`);
    if (wrapper.classList.contains("is-invalid")) {
      validateField(name);
    }
  });
});

/* =========================================================
   CHARACTER COUNTER for the Message field
========================================================= */
function updateMessageCounter() {
  const currentLength = messageInput.value.length;
  messageCounter.textContent = `${currentLength} / ${MESSAGE_MAX_LENGTH}`;

  const isNearLimit = currentLength > MESSAGE_MAX_LENGTH * 0.9;
  messageCounter.classList.toggle("is-near-limit", isNearLimit);
}

messageInput.addEventListener("input", updateMessageCounter);
updateMessageCounter(); // initialize on load

/* =========================================================
   FORM SUBMISSION
========================================================= */
form.addEventListener("submit", (event) => {
  event.preventDefault(); // stop the page from reloading

  const isValid = validateForm();
  if (!isValid) {
    // Move focus to the first invalid field for accessibility
    const firstInvalid = form.querySelector(".is-invalid .field__input");
    if (firstInvalid) firstInvalid.focus();
    return;
  }

  runSubmitAnimation();
});

/**
 * Shows a brief loading state on the submit button to simulate
 * a network request, then opens the success modal and resets
 * the form.
 */
function runSubmitAnimation() {
  submitBtn.classList.add("is-loading");
  submitBtn.disabled = true;

  setTimeout(() => {
    submitBtn.classList.remove("is-loading");
    submitBtn.disabled = false;
    openModal();
    form.reset();
    updateMessageCounter();

    // Reset floating labels/error states tied to input content
    Object.keys(validators).forEach((name) => {
      const wrapper = form.querySelector(`[data-field="${name}"]`);
      wrapper.classList.remove("is-invalid");
      document.getElementById(`${name}-error`).textContent = "";
    });
  }, 1400);
}

/* =========================================================
   SUCCESS MODAL CONTROLS
========================================================= */
let lastFocusedElement = null;

function openModal() {
  lastFocusedElement = document.activeElement;
  modalOverlay.classList.add("is-open");
  document.body.style.overflow = "hidden";
  modalCloseBtn.focus();
}

function closeModal() {
  modalOverlay.classList.remove("is-open");
  document.body.style.overflow = "";
  if (lastFocusedElement) lastFocusedElement.focus();
}

modalCloseBtn.addEventListener("click", closeModal);
modalCloseIcon.addEventListener("click", closeModal);

// Close when clicking the overlay itself, not the modal content
modalOverlay.addEventListener("click", (event) => {
  if (event.target === modalOverlay) closeModal();
});

// Close on Escape for keyboard users
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && modalOverlay.classList.contains("is-open")) {
    closeModal();
  }
});
