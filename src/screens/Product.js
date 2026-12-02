import React, { useEffect, useMemo, useState } from 'react';
import { ScrollView, View, Text, TouchableOpacity } from 'react-native';
import { useDispatch } from 'react-redux';
import { C, inr, pct } from '../theme';
import { useData } from '../store';
import { addItem, toast } from '../store/slices';
import { Img, Btn, Card, Loader, ErrorText, Stepper, Grid } from '../components/ui';

export default function ProductScreen({ route, navigation }) {
  const { handle } = route.params;
  const dispatch = useDispatch();
  const { data: p, loading, error } = useData('product', `/products/${handle}`);
  const [sel, setSel] = useState({});
  const [qty, setQty] = useState(1);
  const [tab, setTab] = useState('highlights');

  useEffect(() => { if (p && p.handle === handle) { setSel(p.variants[0]?.option_values || {}); setQty(1); navigation.setOptions({ title: p.title.slice(0, 28) }); } }, [p, handle, navigation]);
  const variant = useMemo(() => (p ? p.variants.find((v) => Object.entries(sel).every(([k, val]) => v.option_values[k] === val)) || p.variants[0] : null), [p, sel]);

  if (error) return <ErrorText msg={error} />;
  if (loading || !p || p.handle !== handle) return <Loader />;

  const bulk = [...(variant.bulk_prices || [])].reverse().find((b) => qty >= b.min_qty);
  const unit = bulk ? bulk.price : variant.price;
  const off = pct(variant.mrp, variant.price);
  const inStock = variant.stock > 0;
  const available = (name, value) => p.variants.some((v) => v.option_values[name] === value && Object.entries(sel).every(([k, val]) => k === name || v.option_values[k] === val));
  const payload = () => ({ variant_id: variant.id, qty, title: p.title, variant_title: variant.title, price: unit, mrp: variant.mrp, image_url: p.images[0]?.url || variant.image_url, handle: p.handle });

  return (
    <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={{ paddingBottom: 40 }}>
      <View style={{ height: 280, backgroundColor: '#fff', padding: 16, margin: 12, borderRadius: 16, borderWidth: 1, borderColor: C.line, overflow: 'hidden' }}><Img src={p.images[0]?.url || variant.image_url} alt={p.title} seed={p.id} /></View>
      <Card>
        {off > 0 && <Text style={{ alignSelf: 'flex-start', backgroundColor: '#e1f6ee', color: '#067d62', fontWeight: '800', fontSize: 12, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 2, overflow: 'hidden' }}>{off}% off</Text>}
        <Text style={{ fontSize: 20, fontWeight: '700', marginVertical: 6, color: C.ink }}>{p.title}</Text>
        {p.brand ? <Text style={{ color: C.deep }}>Visit the {p.brand} Store</Text> : null}
        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8, marginTop: 8 }}>
          <Text testID="pdp-price" style={{ fontSize: 30, fontWeight: '800', color: C.ink }}>{inr(unit)}</Text>
          {variant.mrp > unit && <Text style={{ color: C.muted }}>M.R.P.: <Text style={{ textDecorationLine: 'line-through' }}>{inr(variant.mrp)}</Text></Text>}
          <Text style={{ color: C.muted, fontSize: 11 }}>Incl GST</Text>
        </View>
        <Text style={{ backgroundColor: C.soft, padding: 10, borderRadius: 12, marginTop: 10, fontSize: 12, fontWeight: '600' }}>🚚 Free delivery on ₹1000+   ⚡ 60 Mins   💵 Pay on Delivery</Text>
        {variant.bulk_prices.length > 0 && (
          <View style={{ backgroundColor: C.nav2, borderRadius: 12, padding: 12, marginTop: 10 }}>
            <Text style={{ fontWeight: '800', color: '#fff' }}>Unlock bulk prices</Text>
            {variant.bulk_prices.map((b) => <Text key={b.min_qty} style={{ color: '#e6f4f7' }}>{b.min_qty}+ units → {inr(b.price)} each</Text>)}
          </View>
        )}
        {(p.options || []).map((o) => (
          <View key={o.name} style={{ marginTop: 12 }}>
            <Text style={{ fontWeight: '700', marginBottom: 6 }}>{o.name}</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {o.values.map((val) => {
                const on = sel[o.name] === val; const ok = available(o.name, val);
                return (
                  <TouchableOpacity key={val} disabled={!ok} onPress={() => setSel({ ...sel, [o.name]: val })} style={{ borderWidth: 1, borderColor: on ? C.brand : C.line, backgroundColor: on ? C.soft : '#fff', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 9, opacity: ok ? 1 : 0.35 }}>
                    <Text style={{ fontWeight: on ? '800' : '500', color: on ? C.brandDark : C.ink }}>{val}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        ))}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 16 }}>
          <Stepper qty={qty} onChange={(q) => setQty(Math.max(1, q))} style={{ width: 120 }} />
          <Btn testID="add-to-cart" style={{ flex: 1 }} title={inStock ? 'Add To Cart' : 'Sold Out'} disabled={!inStock} onPress={() => { dispatch(addItem(payload())); dispatch(toast('Added to cart', 'success')); }} />
        </View>
        <Btn testID="buy-now" kind="dark" style={{ marginTop: 8 }} title="Buy Now" disabled={!inStock} onPress={() => { dispatch(addItem(payload())); navigation.navigate('Tabs', { screen: 'Cart' }); }} />
        {inStock && variant.stock < 20 && <Text style={{ color: C.warn, marginTop: 6 }}>Only {variant.stock} left in stock</Text>}
        <Text style={{ color: C.muted, fontSize: 12, marginTop: 6 }}>SKU: {variant.sku}</Text>
      </Card>
      <Card>
        <View style={{ flexDirection: 'row', gap: 6, marginBottom: 8, flexWrap: 'wrap' }}>
          {[['highlights', 'Highlights'], ['description', 'Description'], ['specs', 'Specs'], ['returns', 'Returns']].map(([k, l]) => <Btn key={k} small kind={tab === k ? 'primary' : 'plain'} title={l} onPress={() => setTab(k)} />)}
        </View>
        {tab === 'highlights' && (p.highlights || []).map((h) => <Text key={h} style={{ marginVertical: 2 }}>• {h}</Text>)}
        {tab === 'description' && <Text>{p.description}</Text>}
        {tab === 'specs' && Object.entries(p.specs || {}).map(([k, v]) => <Text key={k} style={{ marginVertical: 2 }}><Text style={{ fontWeight: '700' }}>{k}: </Text>{String(v)}</Text>)}
        {tab === 'returns' && <Text>Returns accepted within 24 hours of delivery for quality issues, damaged or missing items, if unopened and unused.</Text>}
      </Card>
      {p.related.length > 0 && (<><Text style={{ fontSize: 18, fontWeight: '800', margin: 12 }}>You may also like</Text><Grid items={p.related} navigation={navigation} /></>)}
    </ScrollView>
  );
}
