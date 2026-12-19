import { STORAGE_KEY, INITIAL_ITEMS } from '../constants.js';

function isValidItem(item) {
  return (
    item &&
    typeof item === 'object' &&
    typeof item.id === 'string' &&
    typeof item.name === 'string' &&
    typeof item.category === 'string' &&
    typeof item.description === 'string' &&
    typeof item.location === 'string' &&
    (item.type === 'lost' || item.type === 'found')
  );
}

export function loadItems() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_ITEMS));
      return INITIAL_ITEMS;
    }

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_ITEMS));
      return INITIAL_ITEMS;
    }

    return parsed.filter(isValidItem);
  } catch (err) {
    console.warn('Unable to read items from LocalStorage:', err);
    return INITIAL_ITEMS;
  }
}

export function saveItems(items) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    return true;
  } catch (err) {
    console.error('Unable to save items to LocalStorage:', err);
    return false;
  }
}

export function generateItemId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `cc-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function validateItemForm(values) {
  const errors = {};
  const name = values.name.trim();
  const category = values.category.trim();
  const description = values.description.trim();
  const location = values.location.trim();

  if (!name) {
    errors.name = 'Please enter the item name.';
  } else if (name.length < 3) {
    errors.name = 'Item name must be at least 3 characters.';
  } else if (name.length > 80) {
    errors.name = 'Item name must be 80 characters or fewer.';
  }

  if (!category) {
    errors.category = 'Please select a category.';
  }

  if (!description) {
    errors.description = 'Please provide a short description.';
  } else if (description.length < 10) {
    errors.description = 'Description must be at least 10 characters to help identify the item.';
  } else if (description.length > 500) {
    errors.description = 'Description must be 500 characters or fewer.';
  }

  if (!location) {
    errors.location = 'Please enter the campus location.';
  } else if (location.length < 3) {
    errors.location = 'Location must be at least 3 characters.';
  } else if (location.length > 120) {
    errors.location = 'Location must be 120 characters or fewer.';
  }

  return errors;
}

export function validateClaimForm(values) {
  const errors = {};
  const claimantName = values.claimantName.trim();
  const claimantContact = values.claimantContact.trim();

  if (!claimantName) {
    errors.claimantName = 'Please enter your full name.';
  } else if (claimantName.length < 2) {
    errors.claimantName = 'Name must be at least 2 characters.';
  } else if (claimantName.length > 80) {
    errors.claimantName = 'Name must be 80 characters or fewer.';
  }

  if (!claimantContact) {
    errors.claimantContact = 'Please enter your campus email or student ID.';
  } else if (claimantContact.length < 4) {
    errors.claimantContact = 'Please enter a valid campus email or student ID.';
  } else if (claimantContact.length > 100) {
    errors.claimantContact = 'Contact details must be 100 characters or fewer.';
  }

  return errors;
}

export function formatRelativeDate(isoString) {
  if (!isoString) return 'Recently';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return 'Recently';

  const diffMs = Date.now() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays}d ago`;

  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}
