# Bright Look Homes – React Native (Expo) app

Uses the **same backend and database** as the web app (`../WebApplication/Backend`). React Native + Redux Toolkit (async thunks) + React Navigation.

## Run
```bash
# 1. backend + db must be running (see ../WebApplication/README.md)
cd "Mobile Application"
npm install
npx expo start          # press a (Android), i (iOS) or scan the QR with Expo Go
npx expo start --web    # quick browser preview on http://localhost:8081
```
- The API URL is auto-detected: web → `localhost:5000`; phone/emulator → your PC's LAN IP (same Wi-Fi) on port 5000; Android emulator fallback `10.0.2.2`.
  Override with `EXPO_PUBLIC_API_URL=http://<ip>:5000/api` (see `.env.example`).
- Backend `CLIENT_URL` must include the Expo web origin (`http://localhost:8081`) – already set in the dev `.env`.

## Screens
Home (pincode check, search, categories, deals, tiles, testimonials) · Categories · Collection / Search (sort, brand filter, load more) · Product (variants, bulk slabs, qty) · Cart (pincode, coupon, server-priced summary) · Login (phone + OTP) · Checkout (address, delivery time, COD / online, wallet) · My Orders · Order detail (tracking, cancel, return) · Addresses · Wallet · Calculator · FAQ · Info pages.

Demo login: any phone number + OTP `123456` (dev mode), e.g. `9999999999`.

## Admin (staff) section
Account tab → **Staff / Admin login** (email + password, e.g. `admin@buildrun.test` / `Admin@123`; `ops@buildrun.test` for a limited role). After login an **Admin Panel** entry appears in the Account tab: dashboard (stats, 7-day revenue, status split, recent orders), orders (filter, status workflow, rider assignment, cancel), products (search, archive), inventory (adjust stock), customers (block, wallet adjust), returns (approve / reject / refund), support tickets, coupons (enable / disable). Sections are shown per staff role, same as the web admin.
