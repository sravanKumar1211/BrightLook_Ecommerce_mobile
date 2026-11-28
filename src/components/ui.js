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
  return (
    <View style={[s.pcard, { width: `${100 / cols - 1.5}%` }]}>
      <TouchableOpacity onPress={open} style={s.pimg}>
        <Img src={p.image_url} alt={p.title} seed={p.id} />
        {off > 0 && <Text style={s.save}>Save {off}%</Text>}
      </TouchableOpacity>
      <View style={{ padding: 8, gap: 3, flex: 1 }}>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 5, flexWrap: 'wrap' }}>
          <Text style={{ fontSize: 17, fontWeight: '800' }}>{inr(p.price)}</Text>
          {off > 0 && <Text style={{ color: C.muted, textDecorationLine: 'line-through', fontSize: 12 }}>{inr(p.mrp)}</Text>}
        </View>
        {p.bulk_price ? <Text style={{ color: C.brandDark, fontSize: 12, fontWeight: '600' }}>Bulk price {inr(p.bulk_price)}</Text> : null}
        <TouchableOpacity onPress={open}><Text numberOfLines={3} style={{ fontWeight: '600', fontSize: 13, minHeight: 50 }}>{p.title}</Text></TouchableOpacity>
        <Text style={{ color: C.ok, fontSize: 11, fontWeight: '600' }}>Assured 1% cashback</Text>
        {p.spec_tag ? <Text style={s.chip}>{p.spec_tag}</Text> : null}
        <View style={{ marginTop: 'auto', paddingTop: 6 }}>
          {!p.in_stock ? <Btn small kind="plain" disabled title="Sold Out" style={s.btnO} />
            : multi ? <Btn small kind="outline" title={`${p.variant_count} Options`} onPress={open} />
            : inCart ? <Stepper qty={inCart.qty} onChange={(q) => dispatch(setQty({ variant_id: p.variant_id, qty: q }))} />
            : <Btn small kind="outline" title="Add" testID={`add-${p.handle}`} onPress={() => {
              dispatch(addItem({ variant_id: p.variant_id, qty: 1, title: p.title, variant_title: null, price: p.price, mrp: p.mrp, image_url: p.image_url, handle: p.handle }));
              dispatch(toast('Added to cart', 'success'));
            }} />}
        </View>
      </View>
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
  btn: { paddingVertical: 12, paddingHorizontal: 16, borderRadius: 10, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: C.line, backgroundColor: '#fff' },
  btnP: { backgroundColor: C.brand, borderColor: C.brand }, btnO: { borderColor: C.brand }, btnD: { backgroundColor: C.ink, borderColor: C.ink }, btnR: { borderColor: '#fecaca' },
  btnT: { fontWeight: '700', color: '#fff', fontSize: 14 },
  input: { borderWidth: 1, borderColor: C.line, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, fontSize: 15, backgroundColor: '#fff', color: C.ink },
  card: { backgroundColor: '#fff', borderRadius: 12, borderWidth: 1, borderColor: C.line, padding: 14, marginHorizontal: 12, marginVertical: 6 },
  err: { color: '#991b1b', backgroundColor: '#fef2f2', padding: 10, borderRadius: 8, marginVertical: 6 },
  stepper: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderWidth: 1, borderColor: C.brand, borderRadius: 10, overflow: 'hidden' },
  stepBtn: { backgroundColor: C.brand, width: 38, height: 34, alignItems: 'center', justifyContent: 'center' }, stepT: { color: '#fff', fontSize: 18, fontWeight: '700' },
  pcard: { width: '48.5%', backgroundColor: '#fff', borderRadius: 12, borderWidth: 1, borderColor: C.line, marginBottom: 10, overflow: 'hidden' },
  pimg: { height: 130, padding: 8, backgroundColor: '#fafafa' },
  save: { position: 'absolute', left: 6, top: 6, backgroundColor: C.ok, color: '#fff', fontSize: 11, fontWeight: '700', paddingHorizontal: 6, paddingVertical: 1, borderRadius: 5, overflow: 'hidden' },
  chip: { backgroundColor: '#f1f5f9', color: '#334155', fontSize: 11, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 99, alignSelf: 'flex-start', overflow: 'hidden' },
  toastWrap: { position: 'absolute', bottom: 90, left: 0, right: 0, alignItems: 'center' },
  toast: { backgroundColor: '#1c1f26', color: '#fff', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 10, overflow: 'hidden', fontWeight: '600' },
});
