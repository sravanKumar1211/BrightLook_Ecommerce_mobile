import React, { useEffect } from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet, ActivityIndicator, TextInput } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { C, tiles, inr, pct, useCols } from '../theme';
import { imgUrl } from '../config';
import { addItem, setQty, toast, clearToast } from '../store/slices';

export const Img = ({ src, alt = '?', seed = 0, style }) =>
  src ? (
    <Image source={{ uri: imgUrl(src) }} style={[{ width: '100%', height: '100%' }, style]} resizeMode="contain" />
  ) : (
    <View style={[{ flex: 1, alignItems: 'center', justifyContent: 'center', borderRadius: 10, backgroundColor: tiles[Math.abs(Number(seed) || 0) % tiles.length] }, style]}>
      <Text style={{ fontSize: 34, fontWeight: '800', color: '#0004' }}>{(alt || '?').trim().charAt(0).toUpperCase()}</Text>
    </View>
  );

export const Btn = ({ title, onPress, kind = 'primary', disabled, style, small, testID }) => (
  <TouchableOpacity testID={testID} accessibilityRole="button" disabled={disabled} onPress={onPress} activeOpacity={0.8}
    style={[s.btn, small && { paddingVertical: 7, paddingHorizontal: 12 }, kind === 'primary' && s.btnP, kind === 'outline' && s.btnO, kind === 'dark' && s.btnD, kind === 'danger' && s.btnR, disabled && { opacity: 0.45 }, style]}>
    <Text style={[s.btnT, kind === 'outline' && { color: C.brand }, kind === 'danger' && { color: C.red }, kind === 'plain' && { color: C.ink }]}>{title}</Text>
  </TouchableOpacity>
);

export const Input = (props) => <TextInput placeholderTextColor="#9ca3af" {...props} style={[s.input, props.style]} />;
export const Card = ({ children, style }) => <View style={[s.card, style]}>{children}</View>;
export const Loader = () => <ActivityIndicator size="large" color={C.brand} style={{ marginVertical: 50 }} />;
export const ErrorText = ({ msg }) => (msg ? <Text style={s.err}>{msg}</Text> : null);
export const Empty = ({ title, children }) => (
  <View style={{ alignItems: 'center', padding: 40 }}><Text style={{ fontSize: 44 }}>📦</Text><Text style={{ fontSize: 17, fontWeight: '700', marginVertical: 8 }}>{title}</Text>{children}</View>
);
export const Row = ({ label, value, bold, color }) => (
  <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 3 }}>
    <Text style={{ fontWeight: bold ? '800' : '400', fontSize: bold ? 17 : 14, color: color || C.ink }}>{label}</Text>
    <Text style={{ fontWeight: bold ? '800' : '600', fontSize: bold ? 17 : 14, color: color || C.ink }}>{value}</Text>
  </View>
);
export const Badge = ({ status }) => {
  const m = { placed: ['#fef3c7', '#92400e'], confirmed: ['#dbeafe', '#1e40af'], packed: ['#dbeafe', '#1e40af'], out_for_delivery: ['#ede9fe', '#5b21b6'], delivered: ['#dcfce7', '#166534'], cancelled: ['#fee2e2', '#991b1b'], requested: ['#fef3c7', '#92400e'], approved: ['#dbeafe', '#1e40af'], refunded: ['#dcfce7', '#166534'], rejected: ['#fee2e2', '#991b1b'] }[status] || ['#e5e7eb', '#111'];
  return <Text style={{ backgroundColor: m[0], color: m[1], paddingHorizontal: 10, paddingVertical: 2, borderRadius: 99, fontSize: 12, fontWeight: '700', overflow: 'hidden', alignSelf: 'flex-start', textTransform: 'capitalize' }}>{String(status).replace(/_/g, ' ')}</Text>;
};

export const Stepper = ({ qty, onChange, style }) => (
  <View style={[s.stepper, style]}>
    <TouchableOpacity testID="qty-minus" style={s.stepBtn} onPress={() => onChange(qty - 1)}><Text style={s.stepT}>−</Text></TouchableOpacity>
    <Text style={{ fontWeight: '800', minWidth: 28, textAlign: 'center' }}>{qty}</Text>
    <TouchableOpacity testID="qty-plus" style={s.stepBtn} onPress={() => onChange(qty + 1)}><Text style={s.stepT}>+</Text></TouchableOpacity>
  </View>
);

export function ProductCard({ p, navigation }) {
  const dispatch = useDispatch();
  const { cols } = useCols();
  const inCart = useSelector((st) => st.cart.items.find((i) => i.variant_id === p.variant_id));
  const off = pct(p.mrp, p.price);
  const multi = p.variant_count > 1;
  const open = () => navigation.navigate('Product', { handle: p.handle });
  const add = () => {
    dispatch(addItem({ variant_id: p.variant_id, qty: 1, title: p.title, variant_title: null, price: p.price, mrp: p.mrp, image_url: p.image_url, handle: p.handle }));
    dispatch(toast('Added to cart', 'success'));
  };
  return (
    <View style={[s.pcard, { width: `${100 / cols - 1.5}%` }]}>
      <TouchableOpacity onPress={open} activeOpacity={0.85} style={s.pimg}>
        <Img src={p.image_url} alt={p.title} seed={p.id} />
        {p.is_new ? <Text style={s.newTag}>New</Text> : null}
      </TouchableOpacity>
      <View style={s.actWrap}>
        {!p.in_stock ? <Text style={[s.addBtn, { borderColor: '#c6cfd2', color: '#8a959a' }]}>Sold out</Text>
          : multi ? <TouchableOpacity onPress={open} style={s.addBox}><Text style={s.addT}>Add</Text><Text style={s.addS}>{p.variant_count} options</Text></TouchableOpacity>
          : inCart ? <View style={s.miniStep}>
              <TouchableOpacity onPress={() => dispatch(setQty({ variant_id: p.variant_id, qty: inCart.qty - 1 }))}><Text style={s.miniT}>−</Text></TouchableOpacity>
              <Text style={s.miniQ}>{inCart.qty}</Text>
              <TouchableOpacity onPress={() => dispatch(setQty({ variant_id: p.variant_id, qty: inCart.qty + 1 }))}><Text style={s.miniT}>+</Text></TouchableOpacity>
            </View>
          : <TouchableOpacity testID={`add-${p.handle}`} onPress={add} style={s.addBox}><Text style={s.addT}>Add</Text></TouchableOpacity>}
      </View>
      <TouchableOpacity onPress={open} style={{ paddingTop: 8, gap: 3 }}>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6, flexWrap: 'wrap' }}>
          <Text style={{ fontSize: 18, fontWeight: '800', color: C.ink }}>{inr(p.price)}</Text>
          {off > 0 && <Text style={{ color: C.muted, fontSize: 12, textDecorationLine: 'line-through' }}>{inr(p.mrp)}</Text>}
        </View>
        {off > 0 && <Text style={s.offChip}>{off}% off</Text>}
        {p.bulk_price ? <Text style={s.bulkPill}>Bulk price {inr(p.bulk_price)}</Text> : null}
        {p.brand ? <Text style={{ color: C.muted, fontSize: 12 }}>{p.brand}</Text> : null}
        <Text numberOfLines={2} style={{ fontSize: 13.5, fontWeight: '600', color: C.ink }}>{p.title}</Text>
      </TouchableOpacity>
    </View>
  );
}

export function Grid({ items, navigation }) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', paddingHorizontal: 12 }}>
      {items.map((p) => <ProductCard key={p.id} p={p} navigation={navigation} />)}
    </View>
  );
}

export function Toast() {
  const t = useSelector((st) => st.ui.toast);
  const dispatch = useDispatch();
  useEffect(() => {
    if (!t) return undefined;
    const id = setTimeout(() => dispatch(clearToast()), 2500);
    return () => clearTimeout(id);
  }, [t, dispatch]);
  if (!t) return null;
  return (
    <View pointerEvents="none" style={s.toastWrap}>
      <Text testID="toast" style={[s.toast, t.type === 'success' && { backgroundColor: '#15803d' }, t.type === 'error' && { backgroundColor: '#b91c1c' }]}>{t.message}</Text>
    </View>
  );
}

export const s = StyleSheet.create({
  btn: { paddingVertical: 12, paddingHorizontal: 16, borderRadius: 12, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: C.line, backgroundColor: '#fff' },
  btnP: { backgroundColor: C.brand, borderColor: C.brand }, btnO: { borderColor: C.brand }, btnD: { backgroundColor: C.nav2, borderColor: C.nav2 }, btnR: { borderColor: '#fecaca' },
  btnT: { fontWeight: '700', color: '#fff', fontSize: 14 },
  input: { borderWidth: 1, borderColor: '#cfdde1', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, backgroundColor: '#fff', color: C.ink },
  card: { backgroundColor: '#fff', borderRadius: 16, borderWidth: 1, borderColor: C.line, padding: 16, marginHorizontal: 12, marginVertical: 6 },
  err: { color: '#991b1b', backgroundColor: '#fef2f2', padding: 10, borderRadius: 8, marginVertical: 6 },
  stepper: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderWidth: 1, borderColor: C.brand, borderRadius: 12, overflow: 'hidden' },
  stepBtn: { backgroundColor: C.brand, width: 38, height: 34, alignItems: 'center', justifyContent: 'center' }, stepT: { color: '#fff', fontSize: 18, fontWeight: '700' },
  pcard: { width: '48.5%', marginBottom: 14 },
  pimg: { height: 150, padding: 10, backgroundColor: '#fff', borderRadius: 16, borderWidth: 1, borderColor: C.line, overflow: 'hidden' },
  actWrap: { position: 'absolute', right: 8, top: 108 },
  addBox: { backgroundColor: '#fff', borderWidth: 1.5, borderColor: C.brand, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 4, alignItems: 'center', elevation: 2 },
  addT: { color: C.brandDark, fontWeight: '800', fontSize: 14 }, addS: { color: C.muted, fontSize: 10 },
  addBtn: { backgroundColor: '#fff', borderWidth: 1.5, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 6, fontWeight: '700', fontSize: 12, overflow: 'hidden' },
  miniStep: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.brand, borderRadius: 10, paddingHorizontal: 4 },
  miniT: { color: '#fff', fontSize: 20, fontWeight: '700', paddingHorizontal: 8 }, miniQ: { color: '#fff', fontWeight: '800', minWidth: 18, textAlign: 'center' },
  newTag: { position: 'absolute', left: 6, top: 6, backgroundColor: '#e0f4f8', color: C.brandDark, fontSize: 10, fontWeight: '800', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 99, overflow: 'hidden' },
  offChip: { alignSelf: 'flex-start', backgroundColor: '#e1f6ee', color: '#067d62', fontWeight: '800', fontSize: 11, borderRadius: 6, paddingHorizontal: 7, paddingVertical: 1, overflow: 'hidden' },
  bulkPill: { alignSelf: 'flex-start', backgroundColor: C.nav2, color: '#fff', fontSize: 11, fontWeight: '600', borderRadius: 6, paddingHorizontal: 8, paddingVertical: 2, overflow: 'hidden' },
  chip: { backgroundColor: '#f1f5f9', color: '#334155', fontSize: 11, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 99, alignSelf: 'flex-start', overflow: 'hidden' },
  toastWrap: { position: 'absolute', bottom: 90, left: 0, right: 0, alignItems: 'center' },
  toast: { backgroundColor: C.nav2, color: '#fff', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 10, overflow: 'hidden', fontWeight: '600' },
});
