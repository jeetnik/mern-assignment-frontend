import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

// Get all subscriptions from the server
export const fetchSubscriptions = createAsyncThunk(
  "subscriptions/fetch",
  async () => {
    const res = await fetch('/api/subscriptions');
    if (!res.ok) throw new Error(`Failed to fetch subscriptions (${res.status})`);
    return res.json();
  }
);

// Create a new subscription
// Fixed: The UI didn't have this before, so users couldn't add subscriptions!
export const addSubscription = createAsyncThunk(
  "subscriptions/add",
  async () => {
    const res = await fetch('/api/subscriptions', {
      method: 'POST',
    });
    if (!res.ok) throw new Error(`Failed to add subscription (${res.status})`);
    return res.json();
  }
);

// Cancel a subscription
// Fixed: UI didn't have cancel button before
// 
// BACKEND LIMITATION:
// The API cancels the first active subscription it finds,
// not the specific one we click. This is a backend issue.
// Ideally it should be: PATCH /api/subscriptions/:id
export const cancelSubscription = createAsyncThunk(
  "subscriptions/cancel",
  async (_, { dispatch }) => {
    const res = await fetch('/api/subscriptions', {
      method: 'PATCH',
    });
    if (!res.ok) throw new Error(`Failed to cancel subscription (${res.status})`);
    // Refresh the list after cancelling to make sure we show the right data
    // (since the API might cancel a different subscription than we clicked)
    await dispatch(fetchSubscriptions());
    return res.json();
  }
);

type Subscription = {
  id: string;
  status: 'active' | 'cancelled';
};

type SubscriptionsState = {
  data: Subscription[];
  loading: boolean;
  activeCount: number;
  error: string | null;
};

const initialState: SubscriptionsState = {
  data: [],
  loading: false,
  activeCount: 0,
  error: null,
};

// Redux setup for managing subscription data
// Fixed: The state wasn't updating after add/cancel operations
// Now the UI properly updates when we add or cancel subscriptions
const subscriptionsSlice = createSlice({
  name: 'subscriptions',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      // Handle fetching subscriptions
      .addCase(fetchSubscriptions.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchSubscriptions.fulfilled, (state, action) => {
        state.data = action.payload;
        state.activeCount = action.payload.filter(
          (s: Subscription) => s.status === 'active'
        ).length;
        state.loading = false;
      })
      .addCase(fetchSubscriptions.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch subscriptions';
      })

      // Handle adding a subscription
      .addCase(addSubscription.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addSubscription.fulfilled, (state, action) => {
        // Put the new subscription in our list
        state.data.push(action.payload);
        // Update the active count if it's an active subscription
        if (action.payload.status === 'active') {
          state.activeCount += 1;
        }
        state.loading = false;
      })
      .addCase(addSubscription.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to add subscription';
      })

      // Handle cancelling a subscription
      .addCase(cancelSubscription.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(cancelSubscription.fulfilled, (state) => {
        // The data is already updated because we refetched everything in the thunk above
        // So we just need to stop the loading state here
        state.loading = false;
      })
      .addCase(cancelSubscription.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to cancel subscription';
      });
  }
});

export default subscriptionsSlice.reducer;
