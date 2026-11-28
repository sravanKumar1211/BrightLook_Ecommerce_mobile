import { Platform } from 'react-native';
import Constants from 'expo-constants';

/**
 * API base URL resolution:
 *  1. EXPO_PUBLIC_API_URL (set in .env) wins
 *  2. Web  -> http://localhost:5000/api
 *  3. Device/emulator running through Expo Go -> same LAN IP as the Metro dev server, port 5000
 *  4. Android emulator fallback -> 10.0.2.2
 */
const fromEnv = process.env.EXPO_PUBLIC_API_URL;

const devHost = () => {
  const uri = Constants.expoConfig?.hostUri || Constants.expoGoConfig?.debuggerHost || '';
  return uri.split(':')[0] || null;
};

/** Turns "/images/x.png" from the API into an absolute URL the phone can load. */
export const imgUrl = (u) => (u && u.startsWith('/') ? API_URL.replace(/\/api$/, '') + u : u);

export const API_URL =
  fromEnv ||
  (Platform.OS === 'web'
    ? 'http://localhost:5000/api'
    : `http://${devHost() || (Platform.OS === 'android' ? '10.0.2.2' : 'localhost')}:5000/api`);
