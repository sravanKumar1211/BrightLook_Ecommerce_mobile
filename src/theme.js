export const C = {
  brand: '#01add3', brandDark: '#0189a8', ink: '#232f3e', muted: '#6b7780', line: '#d5dfe2', bg: '#eef3f5', nav: '#2b3238', nav2: '#384047', deep: '#056b84', star: '#ffa41c', white: '#fff',
  ok: '#16a34a', red: '#dc2626', warn: '#d97706', soft: '#e9f8f9',
};
export const tiles = ['#fde68a', '#bfdbfe', '#fecaca', '#d9f99d', '#e9d5ff', '#fbcfe8', '#a7f3d0', '#fed7aa'];
export const inr = (n) => '₹' + Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 });
export const pct = (mrp, price) => (mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0);
export const dt = (d) => (d ? new Date(d).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : '-');

import { useWindowDimensions } from 'react-native';
// Responsive columns: phone 2, large phone/small tablet 3, tablet 4, landscape tablet 5
export const useCols = () => {
  const { width } = useWindowDimensions();
  const cols = width >= 1000 ? 5 : width >= 720 ? 4 : width >= 480 ? 3 : 2;
  return { cols, width, isTablet: width >= 720 };
};
