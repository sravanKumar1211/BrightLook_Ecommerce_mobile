import { useEffect } from 'react';
import { configureStore } from '@reduxjs/toolkit';
import { useDispatch, useSelector } from 'react-redux';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { reducers, fetchData, logout } from './slices';
import { setUnauthorizedHandler } from '../api';

export const store = configureStore({ reducer: reducers });
// session expired / token invalid -> log out locally
setUnauthorizedHandler(() => store.dispatch(logout()));

let last;
store.subscribe(() => {
  const { cart, auth } = store.getState();
  if (!auth.ready) return;
  const snap = JSON.stringify({ items: cart.items, pincode: cart.pincode, service: cart.service });
  if (snap !== last) { last = snap; AsyncStorage.setItem('br_cart', snap).catch(() => {}); }
});

/** Fetch + subscribe to a keyed resource (re-fetches when url/params change). */
export const useData = (key, url, params, enabled = true) => {
  const dispatch = useDispatch();
  const slot = useSelector((s) => s.data[key]);
  const sig = JSON.stringify([url, params]);
  const reload = () => dispatch(fetchData({ key, url, params }));
  useEffect(() => {
    if (enabled && url) dispatch(fetchData({ key, url, params }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, sig, enabled]);
  return { data: slot?.data, loading: !slot || slot.status === 'loading', error: slot?.error, reload };
};
