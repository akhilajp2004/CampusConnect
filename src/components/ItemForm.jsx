import React, { useState, useEffect } from 'react';
import { ITEM_CATEGORIES, CAMPUS_LOCATIONS } from '../constants.js';
import { validateItemForm } from '../utils/storage.js';
import { CheckCircleIcon, AlertCircleIcon, ArrowRightIcon } from './Icons.jsx';

const EMPTY_FORM = {
  name: '',
  category: '',
  description: '',
  location: '',
};

export default function ItemForm({ mode, onSubmitItem, onNavigate }) {
  const isLost = mode === 'lost';
  const [values, setValues] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [submittedItemName, setSubmittedItemName] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setValues(EMPTY_FORM);
    setErrors({});
    setSubmittedItemName('');
    setSubmitError('');
    setIsSubmitting(false);
  }, [mode]);

  const handleChange = (field) => (event) => {
    const nextValue = event.target.value;
    setValues((prev) => ({ ...prev, [field]: nextValue }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
    if (submittedItemName) {
      setSubmittedItemName('');
    }
    if (submitError) {
      setSubmitError('');
    }
  };

  const handleReset = () => {
    if (isSubmitting) return;
    setValues(EMPTY_FORM);
    setErrors({});
    setSubmittedItemName('');
    setSubmitError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting) return;

    const validationErrors = validateItemForm(values);

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setSubmittedItemName('');
      setSubmitError('');
      return;
    }

    const trimmedName = values.name.trim();
    setIsSubmitting(true);
    setSubmitError('');

    try {
      const created = await onSubmitItem({
        type: mode,
        name: trimmedName,
        category: values.category.trim(),
        description: values.description.trim(),
        location: values.location.trim(),
      });

      if (created) {
        setValues(EMPTY_FORM);
        setErrors({});
        setSubmittedItemName(created.name || trimmedName);
      }
    } catch (err) {
      setSubmittedItemName('');
      setSubmitError(
        err.message || 'Unable to save your report to Supabase. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const title = isLost ? 'Report a Lost Item' : 'Report a Found Item';
  const subtitle = isLost
    ? 'Share accurate details about your misplaced item so fellow students and staff can help return it.'
    : 'Help reunite a campus item with its owner by describing what you found and where it was located.';
  const submitLabel = isLost ? 'Submit Lost Item Report' : 'Submit Found Item Report';
  const listId = `campus-locations-${mode}`;

  return (
    <section className="section-container">
      <div className="form-page-wrapper">
        <div className="page-header compact-header">
          <div>
            <span className={`form-mode-pill ${isLost ? 'pill-lost' : 'pill-found'}`}>
              {isLost ? 'Lost Item Report' : 'Found Item Report'}
            </span>
            <h1 className="page-title">{title}</h1>
            <p className="page-subtitle">{subtitle}</p>
          </div>
        </div>

        {submittedItemName && (
          <div className="success-banner" role="status" aria-live="polite">
            <CheckCircleIcon className="success-banner-icon" />
            <div className="success-banner-content">
              <p className="success-banner-title">
                Report submitted successfully!
              </p>
              <p className="success-banner-text">
                <strong>{submittedItemName}</strong> has been saved to CampusConnect&rsquo;s
                database and is now visible in the portal.
              </p>
              <div className="success-banner-actions">
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => onNavigate('browse', isLost ? 'lost' : 'found')}
                >
                  View {isLost ? 'Lost' : 'Found'} Items
                  <ArrowRightIcon className="icon-xs" />
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setSubmittedItemName('')}
                >
                  Report Another Item
                </button>
              </div>
            </div>
          </div>
        )}

        {submitError && (
          <div className="status-banner status-banner-danger" role="alert">
            <AlertCircleIcon className="status-banner-icon" />
            <div className="status-banner-content">
              <p className="status-banner-title">Could not submit report</p>
              <p className="status-banner-text">{submitError}</p>
            </div>
          </div>
        )}

        <div className="form-card">
          <form onSubmit={handleSubmit} noValidate>
            <div className="form-grid">
              <div className="form-group">
                <label htmlFor={`${mode}-item-name`} className="form-label">
                  Item Name <span className="required">*</span>
                </label>
                <input
                  id={`${mode}-item-name`}
                  type="text"
                  className={`form-control ${errors.name ? 'is-invalid' : ''}`}
                  placeholder={
                    isLost
                      ? 'e.g., Blue Denim Backpack'
                      : 'e.g., Casio Scientific Calculator'
                  }
                  value={values.name}
                  onChange={handleChange('name')}
                  maxLength={80}
                  disabled={isSubmitting}
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? `${mode}-name-error` : undefined}
                />
                {errors.name && (
                  <p id={`${mode}-name-error`} className="form-error" role="alert">
                    <AlertCircleIcon className="icon-xs" />
                    {errors.name}
                  </p>
                )}
              </div>

              <div className="form-group">
                <label htmlFor={`${mode}-item-category`} className="form-label">
                  Category <span className="required">*</span>
                </label>
                <select
                  id={`${mode}-item-category`}
                  className={`form-control ${errors.category ? 'is-invalid' : ''}`}
                  value={values.category}
                  onChange={handleChange('category')}
                  disabled={isSubmitting}
                  aria-invalid={Boolean(errors.category)}
                  aria-describedby={errors.category ? `${mode}-category-error` : undefined}
                >
                  <option value="">Select a category</option>
                  {ITEM_CATEGORIES.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
                {errors.category && (
                  <p id={`${mode}-category-error`} className="form-error" role="alert">
                    <AlertCircleIcon className="icon-xs" />
                    {errors.category}
                  </p>
                )}
              </div>
            </div>

            <div className="form-group">
              <label htmlFor={`${mode}-item-location`} className="form-label">
                {isLost ? 'Last Seen Location' : 'Location Found'} <span className="required">*</span>
              </label>
              <input
                id={`${mode}-item-location`}
                type="text"
                list={listId}
                className={`form-control ${errors.location ? 'is-invalid' : ''}`}
                placeholder={
                  isLost
                    ? 'e.g., Central Library, 2nd Floor'
                    : 'e.g., Main Cafeteria near Entrance'
                }
                value={values.location}
                onChange={handleChange('location')}
                maxLength={120}
                disabled={isSubmitting}
                aria-invalid={Boolean(errors.location)}
                aria-describedby={errors.location ? `${mode}-location-error` : `${mode}-location-hint`}
              />
              <datalist id={listId}>
                {CAMPUS_LOCATIONS.map((loc) => (
                  <option key={loc} value={loc} />
                ))}
              </datalist>
              {errors.location ? (
                <p id={`${mode}-location-error`} className="form-error" role="alert">
                  <AlertCircleIcon className="icon-xs" />
                  {errors.location}
                </p>
              ) : (
                <p id={`${mode}-location-hint`} className="form-hint">
                  Choose a suggested campus building or type a specific room/area.
                </p>
              )}
            </div>

            <div className="form-group">
              <div className="label-row">
                <label htmlFor={`${mode}-item-description`} className="form-label">
                  Description <span className="required">*</span>
                </label>
                <span className="char-count">{values.description.length}/500</span>
              </div>
              <textarea
                id={`${mode}-item-description`}
                rows={4}
                className={`form-control form-textarea ${errors.description ? 'is-invalid' : ''}`}
                placeholder={
                  isLost
                    ? 'Include color, brand, unique marks, stickers, or contents that help verify ownership.'
                    : 'Describe distinguishing features, condition, and where the item is currently kept.'
                }
                value={values.description}
                onChange={handleChange('description')}
                maxLength={500}
                disabled={isSubmitting}
                aria-invalid={Boolean(errors.description)}
                aria-describedby={errors.description ? `${mode}-description-error` : undefined}
              />
              {errors.description && (
                <p id={`${mode}-description-error`} className="form-error" role="alert">
                  <AlertCircleIcon className="icon-xs" />
                  {errors.description}
                </p>
              )}
            </div>

            <div className="form-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleReset}
                disabled={isSubmitting}
              >
                Clear Form
              </button>
              <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
                {isSubmitting ? 'Submitting...' : submitLabel}
              </button>
            </div>
          </form>
        </div>

        <div className="form-footer-note">
          <p>
            Need to check if someone already reported this item?{' '}
            <button type="button" className="link-btn" onClick={() => onNavigate('browse', 'all')}>
              Browse all reported items
            </button>
          </p>
        </div>
      </div>
    </section>
  );
}
