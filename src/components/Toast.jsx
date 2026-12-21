import React from 'react';
import { CheckCircleIcon, AlertCircleIcon, CloseIcon } from './Icons.jsx';

export default function Toast({ message, variant = 'success', onDismiss }) {
  if (!message) return null;

  const isError = variant === 'error';

  return (
    <div
      className={`toast ${isError ? 'toast-error' : ''}`}
      role={isError ? 'alert' : 'status'}
      aria-live={isError ? 'assertive' : 'polite'}
    >
      {isError ? (
        <AlertCircleIcon className="toast-icon toast-icon-error" />
      ) : (
        <CheckCircleIcon className="toast-icon" />
      )}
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
