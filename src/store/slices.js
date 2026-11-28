import { createSlice } from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { makeThunk, get, post, put, patch, del } from './thunk';
import { setToken } from '../api';

/* ------------------------------ auth ------------------------------ */
export const sendOtp = makeThunk('auth/sendOtp', (phone) => post('/auth/otp', { phone }));
export const verifyOtp = makeThunk('auth/verifyOtp', async (body) => {
  const r = await post('/auth/verify', body);
  setToken(r.token);
  await AsyncStorage.setItem('br_auth', JSON.stringify(r));
  return r;
});
export const adminLogin = makeThunk('auth/adminLogin', async (body) => {
  const r = await post('/auth/admin-login', body);
  setToken(r.token);
  await AsyncStorage.setItem('br_auth', JSON.stringify(r));
  return r;
});
export const hydrate = makeThunk('app/hydrate', async () => {
  const [a, c] = await Promise.all([AsyncStorage.getItem('br_auth'), AsyncStorage.getItem('br_cart')]);
  const auth = a ? JSON.parse(a) : null;
  if (auth?.token) setToken(auth.token);
  return { auth, cart: c ? JSON.parse(c) : null };
});
export const logout = makeThunk('auth/logout', async () => {
  setToken(null);
  await AsyncStorage.removeItem('br_auth');
});

const auth = createSlice({
  name: 'auth',
  initialState: { user: null, token: null, ready: false, loading: false, error: null, otpSent: false, devOtp: null },
  reducers: { resetOtp: (s) => { s.otpSent = false; s.error = null; } },
  extraReducers: (b) => {
    b.addCase(hydrate.fulfilled, (s, a) => { s.ready = true; if (a.payload.auth) { s.user = a.payload.auth.user; s.token = a.payload.auth.token; } })
      .addCase(hydrate.rejected, (s) => { s.ready = true; })
      .addCase(sendOtp.pending, (s) => { s.loading = true; s.error = null; })
      .addCase(sendOtp.fulfilled, (s, a) => { s.loading = false; s.otpSent = true; s.devOtp = a.payload.devOtp || null; })
      .addCase(sendOtp.rejected, (s, a) => { s.loading = false; s.error = a.payload; })
      .addCase(verifyOtp.pending, (s) => { s.loading = true; s.error = null; })
      .addCase(verifyOtp.fulfilled, (s, a) => { s.loading = false; s.otpSent = false; s.user = a.payload.user; s.token = a.payload.token; })
      .addCase(verifyOtp.rejected, (s, a) => { s.loading = false; s.error = a.payload; })
      .addCase(adminLogin.pending, (s) => { s.loading = true; s.error = null; })
      .addCase(adminLogin.fulfilled, (s, a) => { s.loading = false; s.user = a.payload.user; s.token = a.payload.token; })
      .addCase(adminLogin.rejected, (s, a) => { s.loading = false; s.error = a.payload; })
      .addCase(logout.fulfilled, (s) => { s.user = null; s.token = null; });
  },
});
export const { resetOtp } = auth.actions;

/* ------------------------------ cart ------------------------------ */
export const priceCart = makeThunk('cart/price', (_, { getState }) => {
  const { cart } = getState();
  return post('/cart/price', {
    items: cart.items.map((i) => ({ variant_id: i.variant_id, qty: i.qty })),
    pincode: cart.pincode || undefined, coupon_code: cart.coupon || undefined, use_wallet: cart.useWallet,
  });
});
export const checkPincode = makeThunk('cart/pincode', (pin) => get(`/serviceability/${pin}`));

const cart = createSlice({
  name: 'cart',
  initialState: { items: [], pincode: '', service: null, coupon: '', useWallet: false, priced: null, pricing: false, pinError: null },
  reducers: {
    addItem(s, { payload }) {
      const ex = s.items.find((i) => i.variant_id === payload.variant_id);
      if (ex) ex.qty += payload.qty || 1; else s.items.push({ ...payload, qty: payload.qty || 1 });
    },
    setQty(s, { payload: { variant_id, qty } }) {
      const ex = s.items.find((i) => i.variant_id === variant_id);
      if (!ex) return;
      if (qty <= 0) s.items = s.items.filter((i) => i.variant_id !== variant_id); else ex.qty = qty;
    },
    clearCart(s) { s.items = []; s.coupon = ''; s.priced = null; s.useWallet = false; },
    setCoupon(s, { payload }) { s.coupon = payload; },
    setUseWallet(s, { payload }) { s.useWallet = payload; },
    setPincode(s, { payload }) { s.pincode = payload; },
  },
  extraReducers: (b) => {
    b.addCase(hydrate.fulfilled, (s, a) => { const c = a.payload.cart; if (c) { s.items = c.items || []; s.pincode = c.pincode || ''; s.service = c.service || null; } })
      .addCase(priceCart.pending, (s) => { s.pricing = true; })
      .addCase(priceCart.fulfilled, (s, a) => { s.pricing = false; s.priced = a.payload; })
      .addCase(priceCart.rejected, (s) => { s.pricing = false; })
      .addCase(checkPincode.pending, (s) => { s.pinError = null; })
      .addCase(checkPincode.fulfilled, (s, a) => {
        if (a.payload.serviceable) { s.service = a.payload; s.pincode = a.payload.pincode; s.pinError = null; }
        else { s.service = null; s.pinError = `We don't deliver to ${a.payload.pincode} yet`; }
      })
      .addCase(checkPincode.rejected, (s, a) => { s.pinError = a.payload; });
  },
});
export const { addItem, setQty, clearCart, setCoupon, setUseWallet, setPincode } = cart.actions;

/* ------------------------------ generic data ------------------------------ */
export const fetchData = makeThunk('data/fetch', ({ url, params }) => get(url, params));
export const saveData = makeThunk('data/save', ({ url, body, method = 'post' }) => (method === 'put' ? put(url, body) : post(url, body)));
export const patchData = makeThunk('data/patch', ({ url, body }) => patch(url, body));
export const removeData =makeThunk('data/remove', ({ url }) => del(url));

const data = createSlice({
  name: 'data',
  initialState: {},
  extraReducers: (b) => {
    b.addCase(fetchData.pending, (s, a) => { const k = a.meta.arg.key; s[k] = { ...(s[k] || {}), status: 'loading', error: null }; })
      .addCase(fetchData.fulfilled, (s, a) => { s[a.meta.arg.key] = { data: a.payload, status: 'ok', error: null }; })
      .addCase(fetchData.rejected, (s, a) => { s[a.meta.arg.key] = { data: null, status: 'error', error: a.payload }; });
  },
});

/* ------------------------------ ui ------------------------------ */
let tid = 0;
const ui = createSlice({
  name: 'ui',
  initialState: { toast: null },
  reducers: {
    toast: { reducer: (s, { payload }) => { s.toast = payload; }, prepare: (message, type = 'info') => ({ payload: { id: ++tid, message, type } }) },
    clearToast: (s) => { s.toast = null; },
  },
});
export const { toast, clearToast } = ui.actions;

export const reducers = { auth: auth.reducer, cart: cart.reducer, data: data.reducer, ui: ui.reducer };
