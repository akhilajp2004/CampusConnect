import React from 'react';
import { CheckCircleIcon, CloseIcon } from './Icons.jsx';

export default function Toast({ message, onDismiss }) {
  if (!message) return null;

  return (
    <div className="toast" role="status" aria-live="polite">
      <CheckCircleIcon className="toast-icon" />
      <span className="toast-message">{message}</span>
      <button
        type="button"
        className="toast-close"
        onClick={onDismiss}
        aria-label="Dismiss notification"
      >
        <CloseIcon className="icon-sm" />
      </button>
    </div>
  );
}
