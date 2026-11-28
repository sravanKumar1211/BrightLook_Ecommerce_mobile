import React, { useEffect, useRef, useState } from 'react';
import { ScrollView, View, Text, TouchableOpacity } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { CommonActions } from '@react-navigation/native';
import { C, inr } from '../theme';
import { useData } from '../store';
import { priceCart, setQty, setCoupon, setUseWallet, setPincode, checkPincode, clearCart, saveData, toast } from '../store/slices';
import { Img, Btn, Card, Input, Row, Stepper, Empty, ErrorText, Loader } from '../components/ui';

function Summary({ priced, wallet }) {
  if (!priced) return null;
  return (
    <View>
      <Row label="Subtotal" value={inr(priced.subtotal)} />
      {priced.discount > 0 && <Row label={`Coupon (${priced.coupon})`} value={`− ${inr(priced.discount)}`} color={C.ok} />}
      <Row label="Delivery" value={priced.delivery_fee ? inr(priced.delivery_fee) : 'FREE'} />
      {wallet && priced.wallet_used > 0 && <Row label="Wallet" value={`− ${inr(priced.wallet_used)}`} color={C.ok} />}
      <Row bold label="To pay" value={inr(wallet ? priced.payable : priced.total)} />
      <Text style={{ color: C.muted, fontSize: 12 }}>Incl. GST {inr(priced.tax)} · You earn {inr(priced.cashback)} cashback</Text>
    </View>
  );
}

export function CartScreen({ navigation }) {
  const dispatch = useDispatch();
  const { items, priced, coupon, service, pincode, pinError } = useSelector((s) => s.cart);
  const user = useSelector((s) => s.auth.user);
  const [code, setCode] = useState(coupon);
  const [pin, setPin] = useState(pincode);
  const sig = JSON.stringify([items.map((i) => [i.variant_id, i.qty]), coupon, pincode]);
  useEffect(() => { if (items.length) dispatch(priceCart()); }, [sig]); // eslint-disable-line
  useEffect(() => { if (pincode && !service) dispatch(checkPincode(pincode)); }, []); // eslint-disable-line

  if (!items.length) return <Empty title="Your cart is empty"><Btn title="Continue shopping" onPress={() => navigation.navigate('Home')} /></Empty>;
  const line = (id) => priced?.lines.find((l) => l.variant_id === id);
  const warn = priced?.warnings || [];

  return (
    <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={{ paddingBottom: 40 }}>
      {items.map((i) => {
        const l = line(i.variant_id);
        return (
          <Card key={i.variant_id} style={{ flexDirection: 'row', gap: 10 }}>
            <View style={{ width: 64, height: 64 }}><Img src={i.image_url} alt={i.title} seed={i.variant_id} /></View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontWeight: '700' }} numberOfLines={2}>{i.title}</Text>
              {(l?.variant_title || i.variant_title) ? <Text style={{ color: C.muted, fontSize: 12 }}>{l?.variant_title || i.variant_title}</Text> : null}
              <Text>{inr(l ? l.unit_price : i.price)} {l?.is_bulk_price ? '· bulk price' : ''}</Text>
              {l && !l.in_stock ? <Text style={{ color: C.red, fontSize: 12 }}>{l.available > 0 ? `Only ${l.available} available` : 'Out of stock'}</Text> : null}
              <Stepper qty={i.qty} style={{ width: 110, marginTop: 6 }} onChange={(q) => dispatch(setQty({ variant_id: i.variant_id, qty: q }))} />
            </View>
            <Text style={{ fontWeight: '800' }}>{inr((l ? l.unit_price : i.price) * i.qty)}</Text>
          </Card>
        );
      })}
      <Card>
        <Text style={{ fontWeight: '800', marginBottom: 6 }}>Delivery pincode</Text>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Input testID="cart-pincode" style={{ flex: 1 }} keyboardType="number-pad" maxLength={6} value={pin} onChangeText={(t) => setPin(t.replace(/\D/g, ''))} placeholder="6-digit pincode" />
          <Btn small title="Check" onPress={() => { dispatch(setPincode(pin)); dispatch(checkPincode(pin)); }} />
        </View>
        {service ? <Text style={{ color: C.ok, marginTop: 4 }}>✓ {service.area} · {service.eta_minutes} min</Text> : null}
        {pinError ? <Text style={{ color: C.red, marginTop: 4 }}>{pinError}</Text> : null}
        <Text style={{ fontWeight: '800', marginTop: 12, marginBottom: 6 }}>Coupon</Text>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Input style={{ flex: 1 }} autoCapitalize="characters" value={code} onChangeText={(t) => setCode(t.toUpperCase())} placeholder="e.g. WELCOME100" />
          <Btn small title="Apply" onPress={() => dispatch(setCoupon(code))} />
        </View>
        {priced?.coupon_error ? <Text style={{ color: C.red, marginTop: 4 }}>{priced.coupon_error}</Text> : null}
        {priced?.coupon ? <Text style={{ color: C.ok, marginTop: 4 }}>Coupon {priced.coupon} applied</Text> : null}
      </Card>
      <Card>
        <Text style={{ fontWeight: '800', fontSize: 16, marginBottom: 6 }}>Order Summary</Text>
        <Summary priced={priced} />
        {warn.map((w) => <ErrorText key={w.message} msg={w.message} />)}
        <Btn testID="checkout-btn" style={{ marginTop: 10 }} title={user ? 'Proceed to Checkout' : 'Login to Checkout'} disabled={!priced || warn.length > 0}
          onPress={() => navigation.navigate(user ? 'Checkout' : 'Login', user ? undefined : { next: 'Checkout' })} />
      </Card>
    </ScrollView>
  );
}

export function CheckoutScreen({ navigation }) {
  const dispatch = useDispatch();
  const { items, priced, useWallet, coupon } = useSelector((s) => s.cart);
  const { data: addresses, loading, reload } = useData('addresses', '/account/addresses');
  const [addrId, setAddrId] = useState(null);
  const [pay, setPay] = useState('cod');
  const [dtype, setDtype] = useState('asap');
  const [notes, setNotes] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);
  const placed = useRef(false);

  useEffect(() => navigation.addListener('focus', reload), [navigation]); // eslint-disable-line
  const addr = (addresses || []).find((a) => a.id === addrId) || (addresses || []).find((a) => a.is_default) || (addresses || [])[0];

  useEffect(() => { if (addr) { dispatch(setPincode(addr.pincode)); dispatch(checkPincode(addr.pincode)); } }, [addr?.id]); // eslint-disable-line
  useEffect(() => { if (items.length && addr) dispatch(priceCart()); }, [addr?.id, useWallet, coupon, items.length]); // eslint-disable-line

  if (loading && !addresses) return <Loader />;
  if (!items.length && !placed.current) return <Empty title="Your cart is empty" />;

  const place = async () => {
    setBusy(true); setErr(null);
    const r = await dispatch(saveData({ url: '/orders', body: { items: items.map((i) => ({ variant_id: i.variant_id, qty: i.qty })), address_id: addr.id, coupon_code: coupon || undefined, use_wallet: useWallet, payment_method: pay, delivery_type: dtype, notes } }));
    setBusy(false);
    if (r.error) return setErr(r.payload);
    placed.current = true;
    dispatch(clearCart());
    dispatch(toast('Order placed successfully!', 'success'));
    navigation.dispatch(CommonActions.reset({ index: 1, routes: [{ name: 'Tabs' }, { name: 'OrderDetail', params: { id: r.payload.id, fresh: true } }] }));
  };
  const unserviceable = priced?.service && !priced.service.serviceable;
  const Opt = ({ on, label, onPress, tid }) => (
    <TouchableOpacity testID={tid} onPress={onPress} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8 }}>
      <View style={{ width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: on ? C.brand : C.line, alignItems: 'center', justifyContent: 'center' }}>{on && <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: C.brand }} />}</View>
      <Text style={{ flex: 1 }}>{label}</Text>
    </TouchableOpacity>
  );

  return (
    <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={{ paddingBottom: 40 }}>
      <Card>
        <Text style={{ fontWeight: '800', fontSize: 16 }}>1. Delivery address</Text>
        {(addresses || []).map((a) => <Opt key={a.id} on={addr?.id === a.id} onPress={() => setAddrId(a.id)} label={`${a.label}: ${a.line1}, ${a.city} - ${a.pincode}`} />)}
        <Btn small kind="outline" title="+ Add new address" onPress={() => navigation.navigate('AddressForm')} style={{ alignSelf: 'flex-start', marginTop: 6 }} />
        {unserviceable ? <ErrorText msg={`We don't deliver to ${addr.pincode} yet. Choose another address.`} /> : null}
      </Card>
      <Card>
        <Text style={{ fontWeight: '800', fontSize: 16 }}>2. Delivery time</Text>
        <Opt on={dtype === 'asap'} onPress={() => setDtype('asap')} label={`ASAP — within ${priced?.service?.eta_minutes || 60}-120 minutes`} />
        <Opt on={dtype === 'next_day'} onPress={() => setDtype('next_day')} label="Next-day delivery" />
        <Text style={{ color: C.muted, fontSize: 12 }}>Orders placed outside 8 AM – 8 PM are delivered next business day.</Text>
      </Card>
      <Card>
        <Text style={{ fontWeight: '800', fontSize: 16 }}>3. Payment</Text>
        <Opt tid="pay-cod" on={pay === 'cod'} onPress={() => setPay('cod')} label="Pay on Delivery (Cash / UPI)" />
        <Opt tid="pay-online" on={pay === 'online'} onPress={() => setPay('online')} label="Pay online (demo gateway)" />
        {priced?.wallet_balance > 0 && <Opt on={useWallet} onPress={() => dispatch(setUseWallet(!useWallet))} label={`Use wallet balance (${inr(priced.wallet_balance)})`} />}
        <Input placeholder="Delivery notes (optional)" value={notes} onChangeText={setNotes} style={{ marginTop: 8 }} />
      </Card>
      <Card>
        <Text style={{ fontWeight: '800', fontSize: 16, marginBottom: 6 }}>Order Summary</Text>
        {priced?.lines.map((l) => <Row key={l.variant_id} label={`${l.title.slice(0, 28)} × ${l.qty}`} value={inr(l.line_total)} />)}
        <View style={{ height: 8 }} />
        <Summary priced={priced} wallet />
        <ErrorText msg={err} />
        {priced?.warnings.map((w) => <ErrorText key={w.message} msg={w.message} />)}
        <Btn testID="place-order" style={{ marginTop: 10 }} title={busy ? 'Placing…' : `Place Order · ${inr(priced?.payable)}`} disabled={busy || !addr || !priced || unserviceable || priced.warnings.length > 0} onPress={place} />
      </Card>
    </ScrollView>
  );
}
