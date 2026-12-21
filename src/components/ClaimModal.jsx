import React, { useState, useEffect } from 'react';
import { validateClaimForm } from '../utils/storage.js';
import { CloseIcon, MapPinIcon, TagIcon, CheckCircleIcon, AlertCircleIcon } from './Icons.jsx';

export default function ClaimModal({
  item,
  isSubmitting = false,
  errorMessage = '',
  onConfirm,
  onCancel,
}) {
  const [values, setValues] = useState({
    claimantName: '',
    claimantContact: '',
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    setValues({ claimantName: '', claimantContact: '' });
    setErrors({});
  }, [item]);

  useEffect(() => {
    if (!item) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !isSubmitting) {
        onCancel();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [item, isSubmitting, onCancel]);

  if (!item) return null;

  const handleChange = (field) => (event) => {
    const nextValue = event.target.value;
    setValues((prev) => ({ ...prev, [field]: nextValue }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (isSubmitting) return;
    const validationErrors = validateClaimForm(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    onConfirm(item.id, {
      claimantName: values.claimantName.trim(),
      claimantContact: values.claimantContact.trim(),
    });
  };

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
        className="modal-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="claim-modal-title"
      >
        <div className="modal-header">
          <div className="modal-title-group">
            <span className="modal-badge-purple">
              <CheckCircleIcon className="icon-sm" />
            </span>
            <h2 id="claim-modal-title" className="modal-title">
              Claim Found Item
            </h2>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onCancel}
            disabled={isSubmitting}
            aria-label="Close claim dialog"
          >
            <CloseIcon className="icon-sm" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="modal-body">
            <div className="claim-item-summary">
              <h3 className="claim-item-name">{item.name}</h3>
              <div className="claim-item-meta">
                <span>
                  <TagIcon className="icon-xs" />
                  {item.category}
                </span>
                <span>
                  <MapPinIcon className="icon-xs" />
                  {item.location}
                </span>
              </div>
            </div>

            <p className="modal-helper">
              Enter your name and campus email or student ID to record your claim for this item.
            </p>

            {errorMessage && (
              <div className="modal-error-banner" role="alert">
                <AlertCircleIcon className="icon-xs" />
                <span>{errorMessage}</span>
              </div>
            )}

            <div className="form-group">
              <label htmlFor="claimant-name" className="form-label">
                Full Name <span className="required">*</span>
              </label>
              <input
                id="claimant-name"
                type="text"
                className={`form-control ${errors.claimantName ? 'is-invalid' : ''}`}
                placeholder="e.g., Priya Sharma"
                value={values.claimantName}
                onChange={handleChange('claimantName')}
                disabled={isSubmitting}
                autoFocus
                aria-invalid={Boolean(errors.claimantName)}
                aria-describedby={errors.claimantName ? 'claimant-name-error' : undefined}
              />
              {errors.claimantName && (
                <p id="claimant-name-error" className="form-error" role="alert">
                  {errors.claimantName}
                </p>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="claimant-contact" className="form-label">
                Campus Email or Student ID <span className="required">*</span>
              </label>
              <input
                id="claimant-contact"
                type="text"
                className={`form-control ${errors.claimantContact ? 'is-invalid' : ''}`}
                placeholder="e.g., priya@college.edu or STU-2024"
                value={values.claimantContact}
                onChange={handleChange('claimantContact')}
                disabled={isSubmitting}
                aria-invalid={Boolean(errors.claimantContact)}
                aria-describedby={errors.claimantContact ? 'claimant-contact-error' : undefined}
              />
              {errors.claimantContact && (
                <p id="claimant-contact-error" className="form-error" role="alert">
                  {errors.claimantContact}
                </p>
              )}
            </div>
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
            <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
              {isSubmitting ? 'Saving Claim...' : 'Confirm Claim'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
