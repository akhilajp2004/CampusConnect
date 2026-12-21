import React, { useMemo } from 'react';
import ItemCard from './ItemCard.jsx';
import { SearchIcon, CloseIcon, PackageIcon, AlertCircleIcon } from './Icons.jsx';

const FILTER_OPTIONS = [
  { id: 'all', label: 'All Items' },
  { id: 'lost', label: 'Lost Items' },
  { id: 'found', label: 'Found Items' },
  { id: 'claimed', label: 'Claimed' },
];

export default function ItemBrowser({
  items,
  isLoading = false,
  loadError = '',
  onRetry,
  searchQuery,
  activeFilter,
  onSearchChange,
  onFilterChange,
  onClaimClick,
  onDeleteClick,
  onNavigate,
}) {
  const counts = useMemo(() => {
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
      all: items.length,
      lost,
      found,
      claimed,
    };
  }, [items]);

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return items.filter((item) => {
      const matchesFilter =
        activeFilter === 'all' ||
        (activeFilter === 'claimed' && item.status === 'claimed') ||
        (activeFilter === 'lost' && item.type === 'lost' && item.status !== 'claimed') ||
        (activeFilter === 'found' && item.type === 'found' && item.status !== 'claimed');

      if (!matchesFilter) return false;

      if (!query) return true;
      return (
        item.name.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query)
      );
    });
  }, [items, searchQuery, activeFilter]);

  const hasActiveFilters = searchQuery.trim().length > 0 || activeFilter !== 'all';

  const handleResetFilters = () => {
    onSearchChange('');
    onFilterChange('all');
  };

  return (
    <section className="section-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Browse Campus Items</h1>
          <p className="page-subtitle">
            Search by item name or category, filter lost and found reports, and claim found items.
          </p>
        </div>
        <div className="page-header-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => onNavigate('report-lost')}
          >
            Report Lost
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onNavigate('report-found')}
          >
            Report Found
          </button>
        </div>
      </div>

      <div className="toolbar-card">
        <div className="search-field">
          <SearchIcon className="search-icon" />
          <input
            type="search"
            className="search-input"
            placeholder="Search items by name or category (e.g., charger, keys, electronics)..."
            value={searchQuery}
            onChange={(event) => onSearchChange(event.target.value)}
            aria-label="Search items by name or category"
          />
          {searchQuery && (
            <button
              type="button"
              className="search-clear"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
            >
              <CloseIcon className="icon-xs" />
            </button>
          )}
        </div>

        <div className="filter-tabs" role="tablist" aria-label="Filter items by status">
          {FILTER_OPTIONS.map((option) => {
            const isActive = activeFilter === option.id;
            return (
              <button
                key={option.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`filter-tab ${isActive ? 'active' : ''}`}
                onClick={() => onFilterChange(option.id)}
              >
                <span>{option.label}</span>
                <span className="filter-count">{counts[option.id]}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="results-bar">
        <p className="results-text">
          Showing <strong>{filteredItems.length}</strong>{' '}
          {filteredItems.length === 1 ? 'item' : 'items'}
          {searchQuery.trim() && (
            <>
              {' '}
              matching &ldquo;<strong>{searchQuery.trim()}</strong>&rdquo;
            </>
          )}
        </p>
        {hasActiveFilters && (
          <button type="button" className="link-btn" onClick={handleResetFilters}>
            Reset filters
          </button>
        )}
      </div>

      {isLoading ? (
        <div className="loading-state" role="status" aria-live="polite">
          <span className="spinner" aria-hidden="true" />
          <p className="loading-text">Loading campus items from Supabase...</p>
        </div>
      ) : loadError ? (
        <div className="empty-state error-state" role="alert">
          <div className="empty-icon-wrap empty-icon-wrap-danger">
            <AlertCircleIcon className="empty-icon" />
          </div>
          <h2 className="empty-title">Unable to load items</h2>
          <p className="empty-description">{loadError}</p>
          {onRetry && (
            <div className="empty-actions">
              <button type="button" className="btn btn-primary" onClick={onRetry}>
                Retry Connection
              </button>
            </div>
          )}
        </div>
      ) : filteredItems.length > 0 ? (
        <div className="items-grid">
          {filteredItems.map((item) => (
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
          <h2 className="empty-title">No matching items found</h2>
          <p className="empty-description">
            {hasActiveFilters
              ? 'Try adjusting your search keywords or switching to another filter tab.'
              : 'There are currently no items reported on the portal. Be the first to submit a report.'}
          </p>
          <div className="empty-actions">
            {hasActiveFilters ? (
              <button type="button" className="btn btn-primary" onClick={handleResetFilters}>
                Clear Search &amp; Filters
              </button>
            ) : (
              <>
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
              </>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
