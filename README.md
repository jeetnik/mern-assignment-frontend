# Frontend Assignment – State Management & Design Exercise

This repository contains a small, intentionally simplified Next.js + Redux example.

The purpose of this exercise is to understand how you reason about state changes, data flow, and maintainability when working with an existing system.

---

## Duration
**45–60 minutes max** 

---

## What's provided
- A minimal Next.js app using the App Router
- A Redux slice managing subscriptions
- A mock backend API implemented using Next.js route handlers

---

## API details (important)

The backend API is already implemented and should be treated as **fixed**.

### API code location
/app/api/subscriptions/route.ts

### API URL (when running locally)
/api/subscriptions

### API behavior
- **GET /api/subscriptions**  
  Returns the current list of subscriptions

- **POST /api/subscriptions**  
  Adds a new **active** subscription

- **PATCH /api/subscriptions**  
  Cancels one active subscription (if present)

### Data storage
The data is stored **in memory on the server** (module-level variable).

This means:
- Data resets when the dev server restarts
- It is not persisted in a database
- This is intentional for the purpose of the exercise

Please do **not** modify the API code.

---

## Issues Identified and Fixed

### 1. **Missing UI Controls**

**Problem:**
- No button to add a new subscription
- No button to cancel existing subscriptions
- Users could only view subscriptions, not interact with them

**Fix Applied:**
- Added "Add Subscription" button that dispatches `addSubscription` action
- Added "Cancel" button for each active subscription
- Added proper button styling with disabled states during loading
- Added empty state message when no subscriptions exist

### 2. **State Synchronization Issue**

**Problem:**
- The Redux slice only had `fetchSubscriptions` thunk
- After calling POST or PATCH API endpoints, the Redux state wasn't updated
- Users would need to manually refresh to see changes
- The `activeCount` would be out of sync with actual data

**Example Scenario:**
```
1. User clicks "Add Subscription" button (not implemented)
2. API successfully creates subscription
3. UI still shows old state ❌
4. Active count remains unchanged ❌
```

**Fix Applied:**
- Added `addSubscription` async thunk to POST new subscriptions
- Added `cancelSubscription` async thunk to PATCH and cancel subscriptions
- Added proper state handling in `extraReducers`:
  - `addSubscription.fulfilled`: Adds new subscription to state and increments `activeCount`
  - `cancelSubscription.fulfilled`: Updates subscription status to 'cancelled' and decrements `activeCount`
- Added error handling with `.rejected` cases
- Added `error` field to state for displaying error messages to users

### 3. **No Error Handling**

**Problem:**
- No error state in Redux slice
- No error display in UI
- Users wouldn't know if operations failed

**Fix Applied:**
- Added `error: string | null` to state
- Added error handling for all async thunks (pending, fulfilled, rejected)
- Added error display component in UI with red border styling
- Clear errors before new operations

### 4. **Poor User Experience**

**Problem:**
- Subscriptions only showed status, not ID
- No visual distinction between active and cancelled subscriptions
- No feedback during loading states

**Fix Applied:**
- Display both ID and status for each subscription
- Different background colors for active (blue tint) and cancelled (gray) subscriptions
- Loading states disable buttons to prevent duplicate requests
- Styled buttons with appropriate colors (blue for add, red for cancel)

---

## API Limitation Noted

### Cancel Specific Subscription

The PATCH endpoint cancels "any active subscription" (first one found), not a specific one by ID:

```typescript
// Current API implementation
export async function PATCH() {
  const active = subscriptions.find((s) => s.status === 'active');
  if (active) {
    active.status = 'cancelled';
  }
  return NextResponse.json(active ?? null);
}
```

**Implication:**
- When user clicks "Cancel" on subscription ID "123", the API might cancel subscription ID "456" instead
- This is a backend limitation, not a frontend issue

**Ideal Solution:**
```typescript
// What the API should support
PATCH /api/subscriptions/:id
// Or
PATCH /api/subscriptions with body: { "subscriptionId": "123" }
```

**Current Workaround:**
- Cancel button accepts subscription ID as parameter (for future use)
- Comments in code explain the limitation
- Users can still cancel active subscriptions, just not specific ones

---

## Changes Made to Code

### Modified Files:

1. **`store/subscriptionsSlice.ts`**
   - Added `addSubscription` async thunk for POST requests
   - Added `cancelSubscription` async thunk for PATCH requests
   - Added `error` field to `SubscriptionsState` type
   - Added comprehensive error handling in `extraReducers`
   - Added JSDoc comments explaining each thunk and the state synchronization fix
   - Added `.rejected` cases for all async thunks

2. **`components/SubscriptionsTable.tsx`**
   - Added "Add Subscription" button with click handler
   - Added "Cancel" button for each active subscription
   - Added error display div with red styling
   - Improved subscription display to show ID and status
   - Added different background colors for active vs cancelled
   - Added loading state management for buttons
   - Added empty state message
   - Added JSDoc comments explaining component functionality and API limitation

---

## Testing Results

All functionality has been verified:

✅ **Initial Load:**
- Shows 1 active and 1 cancelled subscription
- Active count displays correctly as "1"

✅ **Add Subscription:**
- Clicking "Add Subscription" successfully creates new subscription
- Active count increments to "2"
- New subscription appears in list with unique ID
- State updates without page refresh

✅ **Cancel Subscription:**
- Clicking "Cancel" on active subscription works
- Subscription status changes to "cancelled"
- Active count decrements correctly
- State updates without page refresh

✅ **Error Handling:**
- Error messages display when operations fail (tested manually)
- Loading states prevent duplicate requests

---

## Future Improvements (Optional)

If I had more time, I would improve:

1. **TypeScript Strictness**
   - Replace `any` types with proper TypeScript interfaces
   - Create `RootState` type for better type safety in selectors

2. **Optimistic Updates**
   - Update UI immediately, then revert if API fails
   - Better user experience with instant feedback

3. **API Enhancement (Backend)**
   - Modify PATCH endpoint to accept subscription ID
   - `PATCH /api/subscriptions/:id` or `PATCH /api/subscriptions` with body `{ "subscriptionId": "123" }`
   - This would allow canceling specific subscriptions

4. **Loading States Per Item**
   - Show loading spinner on specific subscription being cancelled
   - Instead of disabling all buttons

5. **Confirmation Dialogs**
   - Add "Are you sure?" dialog before canceling subscription
   - Prevent accidental cancellations

6. **Toast Notifications**
   - Show success/error toasts instead of inline error messages
   - Better UX with temporary notifications

7. **Refetch After Mutations**
   - Call `fetchSubscriptions()` after add/cancel to ensure consistency
   - Currently relying on optimistic state updates

8. **Styling**
   - Move inline styles to CSS modules or styled-components
   - More professional and maintainable styling
   - Better responsive design

9. **Testing**
   - Add unit tests for Redux slice
   - Add integration tests for UI component
   - Test error scenarios

---

## Guidelines
- Minimal changes are preferred over large refactors.
- There is no single correct solution.
- This README has been updated to document the changes made.

---

## Submission
- Fork this repository and share the link on email.
