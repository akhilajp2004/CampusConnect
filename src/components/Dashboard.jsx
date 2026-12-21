import React, { useMemo } from 'react';
import ItemCard from './ItemCard.jsx';
import {
  PlusCircleIcon,
  SearchIcon,
  PackageIcon,
  AlertCircleIcon,
  CheckCircleIcon,
  UserCheckIcon,
  ArrowRightIcon,
} from './Icons.jsx';

export default function Dashboard({
  items,
  isLoading = false,
  loadError = '',
  onRetry,
  onNavigate,
  onClaimClick,
  onDeleteClick,
}) {
  const stats = useMemo(() => {
    let lost = 0;
    let found = 0;
    let claimed = 0;

    items.forEach((item) => {
      if (item.status === 'claimed') {
        claimed += 1;
      } else if (item.type === 'found') {
        found += 1;
      } else {
        lost += 1;
      }
    });

    return {
      total: items.length,
      lost,
      found,
      claimed,
    };
  }, [items]);

  const recentItems = items.slice(0, 6);

  return (
    <div className="dashboard">
      <section className="hero">
        <div className="hero-content">
          <span className="hero-eyebrow">Smart Campus Lost &amp; Found Portal</span>
          <h1 className="hero-title">
            Reuniting campus belongings, <span>faster and simpler.</span>
          </h1>
          <p className="hero-subtitle">
            Lost something between lectures or found an item around campus? Post a report in
            seconds, browse verified entries, and submit a claim directly from CampusConnect.
          </p>
          <div className="hero-actions">
            <button
              type="button"
              className="btn btn-white"
              onClick={() => onNavigate('report-lost')}
            >
              <AlertCircleIcon className="icon-sm" />
              Report Lost Item
            </button>
            <button
              type="button"
              className="btn btn-hero-outline"
              onClick={() => onNavigate('report-found')}
            >
              <PlusCircleIcon className="icon-sm" />
              Report Found Item
            </button>
            <button
              type="button"
              className="btn btn-hero-ghost"
              onClick={() => onNavigate('browse', 'all')}
            >
              <SearchIcon className="icon-sm" />
              Browse Items
            </button>
          </div>
        </div>
      </section>

      <section className="stats-section" aria-label="Portal statistics">
        <button
          type="button"
          className="stat-card"
          onClick={() => onNavigate('browse', 'all')}
        >
          <div className="stat-icon stat-icon-purple">
            <PackageIcon className="icon-md" />
          </div>
          <div className="stat-info">
            <span className="stat-value">{stats.total}</span>
            <span className="stat-label">Total Reports</span>
          </div>
        </button>

        <button
          type="button"
          className="stat-card"
          onClick={() => onNavigate('browse', 'lost')}
        >
          <div className="stat-icon stat-icon-rose">
            <AlertCircleIcon className="icon-md" />
          </div>
          <div className="stat-info">
            <span className="stat-value">{stats.lost}</span>
            <span className="stat-label">Lost Items</span>
          </div>
        </button>

        <button
          type="button"
          className="stat-card"
          onClick={() => onNavigate('browse', 'found')}
        >
          <div className="stat-icon stat-icon-emerald">
            <CheckCircleIcon className="icon-md" />
          </div>
          <div className="stat-info">
            <span className="stat-value">{stats.found}</span>
            <span className="stat-label">Found &amp; Available</span>
          </div>
        </button>

        <button
          type="button"
          className="stat-card"
          onClick={() => onNavigate('browse', 'claimed')}
        >
          <div className="stat-icon stat-icon-indigo">
            <UserCheckIcon className="icon-md" />
          </div>
          <div className="stat-info">
            <span className="stat-value">{stats.claimed}</span>
            <span className="stat-label">Items Claimed</span>
          </div>
        </button>
      </section>

      <section className="section-block">
        <div className="section-heading-row">
          <div>
            <h2 className="section-title">Recently Reported Items</h2>
            <p className="section-subtitle">
              Latest lost and found submissions synced live from Supabase PostgreSQL.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => onNavigate('browse', 'all')}
          >
            View All ({items.length})
            <ArrowRightIcon className="icon-xs" />
          </button>
        </div>

        {isLoading ? (
          <div className="loading-state" role="status" aria-live="polite">
            <span className="spinner" aria-hidden="true" />
            <p className="loading-text">Loading reported items from Supabase...</p>
          </div>
        ) : loadError ? (
          <div className="empty-state error-state" role="alert">
            <div className="empty-icon-wrap empty-icon-wrap-danger">
              <AlertCircleIcon className="empty-icon" />
            </div>
            <h3 className="empty-title">Unable to load items</h3>
            <p className="empty-description">{loadError}</p>
            {onRetry && (
              <div className="empty-actions">
                <button type="button" className="btn btn-primary" onClick={onRetry}>
                  Retry Connection
                </button>
              </div>
            )}
          </div>
        ) : recentItems.length > 0 ? (
          <div className="items-grid">
            {recentItems.map((item) => (
              <ItemCard
                key={item.id}
                item={item}
                onClaimClick={onClaimClick}
                onDeleteClick={onDeleteClick}
              />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <div className="empty-icon-wrap">
              <PackageIcon className="empty-icon" />
            </div>
            <h3 className="empty-title">No items reported yet</h3>
            <p className="empty-description">
              Start by reporting a lost or found item on campus. It will appear here immediately.
            </p>
            <div className="empty-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => onNavigate('report-lost')}
              >
                Report Lost Item
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => onNavigate('report-found')}
              >
                Report Found Item
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
