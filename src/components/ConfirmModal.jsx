import React, { useEffect } from 'react';
import { CloseIcon, AlertCircleIcon } from './Icons.jsx';

export default function ConfirmModal({
  isOpen,
  title,
  description,
  confirmLabel = 'Delete Item',
  isSubmitting = false,
  errorMessage = '',
  onConfirm,
  onCancel,
}) {
  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !isSubmitting) {
        onCancel();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isSubmitting, onCancel]);

  if (!isOpen) return null;

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget && !isSubmitting) {
          onCancel();
        }
      }}
    >
      <div
        className="modal-card modal-card-sm"
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-modal-title"
      >
        <div className="modal-header">
          <div className="modal-title-group">
            <span className="modal-badge-danger">
              <AlertCircleIcon className="icon-sm" />
            </span>
            <h2 id="confirm-modal-title" className="modal-title">
              {title}
            </h2>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onCancel}
            disabled={isSubmitting}
            aria-label="Close modal"
          >
            <CloseIcon className="icon-sm" />
          </button>
        </div>

        <div className="modal-body">
          <p className="modal-description">{description}</p>
          {errorMessage && (
            <div className="modal-error-banner modal-error-banner-spaced" role="alert">
              <AlertCircleIcon className="icon-xs" />
              <span>{errorMessage}</span>
            </div>
          )}
        </div>

        <div className="modal-footer">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onCancel}
            disabled={isSubmitting}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={onConfirm}
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Removing...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
