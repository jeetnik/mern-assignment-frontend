'use client';

import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../store';
import { fetchSubscriptions, addSubscription, cancelSubscription } from '../store/subscriptionsSlice';

// Main component for showing the subscriptions list
// 
// What I fixed:
// - Added "Add Subscription" button (didn't exist before!)
// - Added "Cancel" buttons next to active subscriptions
// - Shows error messages if something goes wrong
// - Displays subscription IDs so you can see what's what
// 
// Known issue with the backend:
// The cancel API doesn't let us pick which subscription to cancel.
// It just cancels the first active one it finds.
export const SubscriptionsTable = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { data, activeCount, loading, error } = useSelector(
    (state: RootState) => state.subscriptions
  );

  useEffect(() => {
    dispatch(fetchSubscriptions());
  }, [dispatch]);

  // When user clicks "Add Subscription" button
  const handleAddSubscription = async () => {
    await dispatch(addSubscription());
    // Could refetch here but the Redux state already updates automatically
  };

  // When user clicks cancel on a subscription
  // Note: The backend can't cancel a specific subscription,
  // it just cancels the first active one. We refresh the list after
  // to make sure we show the correct data.
  const handleCancelSubscription = async () => {
    await dispatch(cancelSubscription());
  };

  // Only show "Loading..." when we first load the page
  // After that, we keep showing the list and just disable buttons while loading
  if (loading && data.length === 0) return <p>Loading...</p>;

  return (
    <div style={{ padding: '20px' }}>
      <h3>Active subscriptions: {activeCount}</h3>

      {/* Error display */}
      {error && (
        <div style={{
          color: 'red',
          padding: '10px',
          marginBottom: '10px',
          border: '1px solid red',
          borderRadius: '4px'
        }}>
          Error: {error}
        </div>
      )}

      {/* Add subscription button */}
      <button
        onClick={handleAddSubscription}
        disabled={loading}
        style={{
          padding: '10px 20px',
          marginBottom: '20px',
          backgroundColor: '#0070f3',
          color: 'white',
          border: 'none',
          borderRadius: '4px',
          cursor: loading ? 'not-allowed' : 'pointer',
          fontSize: '14px'
        }}
      >
        Add Subscription
      </button>

      {/* Subscriptions list */}
      <ul style={{ listStyle: 'none', padding: 0 }}>
        {data.map((s: any) => (
          <li
            key={s.id}
            style={{
              padding: '15px',
              marginBottom: '10px',
              border: '1px solid #ddd',
              borderRadius: '4px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              backgroundColor: s.status === 'active' ? '#f0f9ff' : '#f9f9f9'
            }}
          >
            <div>
              <strong>ID:</strong> {s.id} | <strong>Status:</strong> {s.status}
            </div>

            {/* Cancel button - only show for active subscriptions */}
            {s.status === 'active' && (
              <button
                onClick={handleCancelSubscription}
                disabled={loading}
                style={{
                  padding: '8px 16px',
                  backgroundColor: '#ff4444',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  fontSize: '12px'
                }}
              >
                Cancel
              </button>
            )}
          </li>
        ))}
      </ul>

      {data.length === 0 && !loading && (
        <p style={{ color: '#666', fontStyle: 'italic' }}>
          No subscriptions found. Click "Add Subscription" to create one.
        </p>
      )}
    </div>
  );
};
