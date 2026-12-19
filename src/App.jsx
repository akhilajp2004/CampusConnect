import React, { useState, useEffect, useRef, useCallback } from 'react';
import Navbar from './components/Navbar.jsx';
import Dashboard from './components/Dashboard.jsx';
import ItemBrowser from './components/ItemBrowser.jsx';
import ItemForm from './components/ItemForm.jsx';
import ClaimModal from './components/ClaimModal.jsx';
import ConfirmModal from './components/ConfirmModal.jsx';
import Toast from './components/Toast.jsx';
import { loadItems, saveItems, generateItemId } from './utils/storage.js';

export default function App() {
  const [items, setItems] = useState(() => loadItems());
  const [activeView, setActiveView] = useState('home');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');
  const [claimTarget, setClaimTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [toastMessage, setToastMessage] = useState('');
  const toastTimerRef = useRef(null);

  useEffect(() => {
    saveItems(items);
  }, [items]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showToast = useCallback((message) => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToastMessage(message);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage('');
    }, 4000);
  }, []);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToastMessage('');
  }, []);

  const handleNavigate = useCallback((view, filterOverride) => {
    setActiveView(view);
    if (filterOverride) {
      setActiveFilter(filterOverride);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleCreateItem = useCallback(
    (payload) => {
      const newItem = {
        id: generateItemId(),
        type: payload.type,
        name: payload.name,
        category: payload.category,
        description: payload.description,
        location: payload.location,
        status: payload.type,
        createdAt: new Date().toISOString(),
        claimedBy: null,
        claimedContact: null,
        claimedAt: null,
      };

      setItems((prev) => [newItem, ...prev]);
      showToast(
        `${payload.type === 'lost' ? 'Lost' : 'Found'} item "${payload.name}" reported successfully.`
      );
      return newItem;
    },
    [showToast]
  );

  const handleConfirmClaim = useCallback(
    (itemId, { claimantName, claimantContact }) => {
      let claimedName = '';
      setItems((prev) =>
        prev.map((item) => {
          if (item.id !== itemId) return item;
          claimedName = item.name;
          return {
            ...item,
            status: 'claimed',
            claimedBy: claimantName,
            claimedContact: claimantContact,
            claimedAt: new Date().toISOString(),
          };
        })
      );
      setClaimTarget(null);
      showToast(`"${claimedName || 'Item'}" marked as claimed by ${claimantName}.`);
    },
    [showToast]
  );

  const handleConfirmDelete = useCallback(() => {
    if (!deleteTarget) return;
    const removedName = deleteTarget.name;
    setItems((prev) => prev.filter((item) => item.id !== deleteTarget.id));
    setDeleteTarget(null);
    showToast(`"${removedName}" was removed from the portal.`);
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
          {activeView === 'home' && (
            <Dashboard
              items={items}
              onNavigate={handleNavigate}
              onClaimClick={setClaimTarget}
              onDeleteClick={setDeleteTarget}
            />
          )}

          {activeView === 'browse' && (
            <ItemBrowser
              items={items}
              searchQuery={searchQuery}
              activeFilter={activeFilter}
              onSearchChange={setSearchQuery}
              onFilterChange={setActiveFilter}
              onClaimClick={setClaimTarget}
              onDeleteClick={setDeleteTarget}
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
            All reports and claims are stored securely in your browser&rsquo;s LocalStorage.
          </p>
        </div>
      </footer>

      <ClaimModal
        item={claimTarget}
        onConfirm={handleConfirmClaim}
        onCancel={() => setClaimTarget(null)}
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
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <Toast message={toastMessage} onDismiss={dismissToast} />
    </div>
  );
}
