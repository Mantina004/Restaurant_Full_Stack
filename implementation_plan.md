# Extended User Features Implementation Plan

This plan aims to implement full customer authentication, a user profile system, delivery validation, and customer-facing order tracking.

## User Review Required

> [!WARNING]
> We will be adding a `User` table to the database. We will use `localStorage` in the browser to maintain the user's "logged in" session across the website. The cart state will be moved to `sessionStorage` so that it persists when a user is redirected away and comes back.

## Proposed Changes

### Phase 1: Database & Backend Auth
Update `app.py` in `magari back`.
*   [NEW] Add a `User` model (id, name, phone, password_hash, address).
*   [MODIFY] Update the `Order` model to include an optional `user_id` foreign key.
*   [NEW] Add API Routes:
    *   `POST /api/auth/register` (handles signup logic)
    *   `POST /api/auth/login` (verifies password and phone)
    *   `PUT /api/user/profile` (updates user address/name/phone)
    *   `GET /api/user/orders` (gets order history for tracking)

### Phase 2: Authentication Pages
Update `signup.js` and `login.js`.
*   [MODIFY] Link forms to the new `/api/auth/register` and `/api/auth/login` endpoints.
*   [MODIFY] Store returned user data in `localStorage` upon success and redirect to `index.html`.
*   [MODIFY] Modify `index.html` and `menu.html` navbars to say "Profile" instead of "Sign In" if someone is logged in. Replace "Blogs" with "Orders".

### Phase 3: Profile System
Create `profile.html` and `profile.css/js`.
*   [NEW] Build a profile page matching the Magari aesthetic (#F9F9F9 background, #79A56E buttons, Inter font).
*   [NEW] Include a form displaying Name, Phone, and Address. Allow users to update these fields via `PUT /api/user/profile`.

### Phase 4: Delivery Address Validation & Cart Persistence
Update `cart.js` in `magari front`.
*   [MODIFY] Change cart data storage from a transient variable to `sessionStorage`. This ensures the cart isn't lost if the user leaves the page.
*   [MODIFY] When "Continue to Payment" is clicked *and* "Delivery" is selected:
    *   Check if the user is logged in and has an `address`.
    *   If no address, alert the user and redirect to `profile.html`.
*   [NEW] After order placement, inject a custom-styled popup modal (matching the aesthetic) indicating success, featuring a "Track Order" button.

### Phase 5: Customer Orders Tracking
Create `orders.html` and `orders.css/js`.
*   [NEW] Build an orders history page imitating the aesthetic of the system.
*   [NEW] Fetch `/api/user/orders` and generate order cards displaying the order status (Pending, Cooking, Completed) and the total breakdown.

## Verification Plan
1. Sign up a new user, log out, and log back in.
2. Add items to a cart, mark as delivery, and verify it redirects to the profile.
3. Add an address, return to menu, and verify cart is preserved.
4. Complete an order, click "Track Order", and verify the order is displayed in `orders.html`.
