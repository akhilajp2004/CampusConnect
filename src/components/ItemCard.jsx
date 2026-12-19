import React from 'react';
import { formatRelativeDate } from '../utils/storage.js';
import { MapPinIcon, ClockIcon, TagIcon, CheckCircleIcon, TrashIcon, UserCheckIcon } from './Icons.jsx';

export default function ItemCard({ item, onClaimClick, onDeleteClick }) {
  const isClaimed = item.status === 'claimed';
  const isFound = item.type === 'found';

  let statusClass = 'badge-lost';
  let statusLabel = 'Lost';
  if (isClaimed) {
    statusClass = 'badge-claimed';
    statusLabel = 'Claimed';
  } else if (isFound) {
    statusClass = 'badge-found';
    statusLabel = 'Found';
  }

  return (
    <article className={`item-card ${isClaimed ? 'item-card-claimed' : ''}`}>
      <div className="item-card-top">
        <span className={`status-badge ${statusClass}`}>{statusLabel}</span>
        <span className="category-chip">
          <TagIcon className="icon-xs" />
          {item.category}
        </span>
      </div>

      <h3 className="item-card-title">{item.name}</h3>
      <p className="item-card-description">{item.description}</p>

      <div className="item-card-meta">
        <div className="meta-row">
          <MapPinIcon className="icon-xs meta-icon" />
          <span>{item.location}</span>
        </div>
        <div className="meta-row">
          <ClockIcon className="icon-xs meta-icon" />
          <span>Reported {formatRelativeDate(item.createdAt)}</span>
        </div>
      </div>

      {isClaimed && item.claimedBy && (
        <div className="claimed-banner">
          <UserCheckIcon className="icon-xs" />
          <span>
            Claimed by <strong>{item.claimedBy}</strong>
            {item.claimedContact ? ` (${item.claimedContact})` : ''}
          </span>
        </div>
      )}

      <div className="item-card-actions">
        {isFound && !isClaimed ? (
          <button
            type="button"
            className="btn btn-primary btn-sm claim-btn"
            onClick={() => onClaimClick(item)}
          >
            <CheckCircleIcon className="icon-xs" />
            Claim Item
          </button>
        ) : isClaimed ? (
          <span className="claimed-status-text">
            <CheckCircleIcon className="icon-xs" />
            Item Claimed
          </span>
        ) : (
          <span className="lost-status-hint">Awaiting recovery</span>
        )}

        <button
          type="button"
          className="btn-delete-icon"
          onClick={() => onDeleteClick(item)}
          aria-label={`Remove ${item.name}`}
          title="Remove item"
        >
          <TrashIcon className="icon-sm" />
        </button>
      </div>
    </article>
  );
}
