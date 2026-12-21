import React, { useState, useEffect, useRef, useCallback } from 'react';
import Navbar from './components/Navbar.jsx';
import Dashboard from './components/Dashboard.jsx';
import ItemBrowser from './components/ItemBrowser.jsx';
import ItemForm from './components/ItemForm.jsx';
import ClaimModal from './components/ClaimModal.jsx';
import ConfirmModal from './components/ConfirmModal.jsx';
import Toast from './components/Toast.jsx';
import { AlertCircleIcon } from './components/Icons.jsx';
import {
  isSupabaseConfigured,
  getSupabaseConfigMessage,
} from './lib/supabase.js';
import {
  fetchItems,
  createItem,
  claimItem,
  deleteItem,
  subscribeToItems,
} from './services/itemsService.js';

export default function App() {
  const [items, setItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [activeView, setActiveView] = useState('home');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');
  const [claimTarget, setClaimTarget] = useState(null);
  const [claimError, setClaimError] = useState('');
  const [isSavingClaim, setIsSavingClaim] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteError, setDeleteError] = useState('');
  const [isDeletingItem, setIsDeletingItem] = useState(false);
  const [toast, setToast] = useState({ message: '', variant: 'success' });
  const toastTimerRef = useRef(null);

  const showToast = useCallback((message, variant = 'success') => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ message, variant });
    toastTimerRef.current = window.setTimeout(() => {
      setToast({ message: '', variant: 'success' });
    }, 4500);
  }, []);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ message: '', variant: 'success' });
  }, []);

  const loadItemsFromDatabase = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setItems([]);
      setLoadError(getSupabaseConfigMessage());
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setLoadError('');
    try {
      const data = await fetchItems();
      setItems(data);
    } catch (err) {
      setLoadError(err.message || 'Unable to connect to Supabase PostgreSQL.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadItemsFromDatabase();
  }, [loadItemsFromDatabase]);

  useEffect(() => {
    if (!isSupabaseConfigured) return undefined;

    return subscribeToItems({
      onInsert: (newItem) => {
        setItems((prev) => {
          if (prev.some((item) => item.id === newItem.id)) return prev;
          return [newItem, ...prev];
        });
      },
      onUpdate: (updatedItem) => {
        setItems((prev) =>
          prev.map((item) => (item.id === updatedItem.id ? updatedItem : item))
        );
      },
      onDelete: (deletedId) => {
        setItems((prev) => prev.filter((item) => item.id !== deletedId));
      },
    });
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const handleNavigate = useCallback((view, filterOverride) => {
    setActiveView(view);
    if (filterOverride) {
      setActiveFilter(filterOverride);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleCreateItem = useCallback(
    async (payload) => {
      const created = await createItem(payload);
      setItems((prev) => {
        if (prev.some((item) => item.id === created.id)) return prev;
        return [created, ...prev];
      });
      setLoadError('');
      showToast(
        `${payload.type === 'lost' ? 'Lost' : 'Found'} item "${created.name}" saved to the database.`
      );
      return created;
    },
    [showToast]
  );

  const handleOpenClaim = useCallback((item) => {
    setClaimError('');
    setClaimTarget(item);
  }, []);

  const handleCloseClaim = useCallback(() => {
    if (isSavingClaim) return;
    setClaimError('');
    setClaimTarget(null);
  }, [isSavingClaim]);

  const handleConfirmClaim = useCallback(
    async (itemId, { claimantName, claimantContact }) => {
      setIsSavingClaim(true);
      setClaimError('');
      try {
        const updated = await claimItem(itemId, { claimantName, claimantContact });
        setItems((prev) =>
          prev.map((item) => (item.id === updated.id ? updated : item))
        );
        setClaimTarget(null);
        showToast(`"${updated.name}" marked as claimed by ${claimantName}.`);
      } catch (err) {
        const message = err.message || 'Unable to claim this item right now.';
        setClaimError(message);
        showToast(message, 'error');
      } finally {
        setIsSavingClaim(false);
      }
    },
    [showToast]
  );

  const handleOpenDelete = useCallback((item) => {
    setDeleteError('');
    setDeleteTarget(item);
  }, []);

  const handleCloseDelete = useCallback(() => {
    if (isDeletingItem) return;
    setDeleteError('');
    setDeleteTarget(null);
  }, [isDeletingItem]);

  const handleConfirmDelete = useCallback(async () => {
    if (!deleteTarget) return;
    setIsDeletingItem(true);
    setDeleteError('');
    try {
      const removedName = deleteTarget.name;
      await deleteItem(deleteTarget.id);
      setItems((prev) => prev.filter((item) => item.id !== deleteTarget.id));
      setDeleteTarget(null);
      showToast(`"${removedName}" was removed from the database.`);
    } catch (err) {
      const message = err.message || 'Unable to remove this item right now.';
      setDeleteError(message);
      showToast(message, 'error');
    } finally {
      setIsDeletingItem(false);
    }
  }, [deleteTarget, showToast]);

  return (
    <div className="app-shell">
      <Navbar
        activeView={activeView}
        onNavigate={handleNavigate}
        itemCount={items.length}
      />

      <main className="main-content">
        <div className="container">
          {!isSupabaseConfigured && (
            <div className="status-banner status-banner-warning" role="alert">
              <AlertCircleIcon className="status-banner-icon" />
              <div className="status-banner-content">
                <p className="status-banner-title">Supabase connection required</p>
                <p className="status-banner-text">{getSupabaseConfigMessage()}</p>
              </div>
            </div>
          )}

          {activeView === 'home' && (
            <Dashboard
              items={items}
              isLoading={isLoading}
              loadError={isSupabaseConfigured ? loadError : ''}
              onRetry={loadItemsFromDatabase}
              onNavigate={handleNavigate}
              onClaimClick={handleOpenClaim}
              onDeleteClick={handleOpenDelete}
            />
          )}

          {activeView === 'browse' && (
            <ItemBrowser
              items={items}
              isLoading={isLoading}
              loadError={isSupabaseConfigured ? loadError : ''}
              onRetry={loadItemsFromDatabase}
              searchQuery={searchQuery}
              activeFilter={activeFilter}
              onSearchChange={setSearchQuery}
              onFilterChange={setActiveFilter}
              onClaimClick={handleOpenClaim}
              onDeleteClick={handleOpenDelete}
              onNavigate={handleNavigate}
            />
          )}

          {activeView === 'report-lost' && (
            <ItemForm
              mode="lost"
              onSubmitItem={handleCreateItem}
              onNavigate={handleNavigate}
            />
          )}

          {activeView === 'report-found' && (
            <ItemForm
              mode="found"
              onSubmitItem={handleCreateItem}
              onNavigate={handleNavigate}
            />
          )}
        </div>
      </main>

      <footer className="footer">
        <div className="container footer-inner">
          <div className="footer-brand">
            <strong>CampusConnect</strong> &middot; Smart Campus Lost and Found Portal
          </div>
          <p className="footer-note">
            All reports and claims are stored in Supabase PostgreSQL and synced in real time.
          </p>
        </div>
      </footer>

      <ClaimModal
        item={claimTarget}
        isSubmitting={isSavingClaim}
        errorMessage={claimError}
        onConfirm={handleConfirmClaim}
        onCancel={handleCloseClaim}
      />

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Remove Reported Item"
        description={
          deleteTarget
            ? `Are you sure you want to permanently remove "${deleteTarget.name}" from CampusConnect?`
            : ''
        }
        confirmLabel="Remove Item"
        isSubmitting={isDeletingItem}
        errorMessage={deleteError}
        onConfirm={handleConfirmDelete}
        onCancel={handleCloseDelete}
      />

      <Toast
        message={toast.message}
        variant={toast.variant}
        onDismiss={dismissToast}
      />
    </div>
  );
}
