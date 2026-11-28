import React, { useEffect, useState } from 'react';
import { ScrollView, View, Text, TouchableOpacity } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { C, inr, dt } from '../theme';
import { useData } from '../store';
import { sendOtp, verifyOtp, resetOtp, logout, saveData, removeData, toast, fetchData } from '../store/slices';
import { Btn, Card, Input, Row, Badge, Empty, ErrorText, Loader, Img } from '../components/ui';

export function LoginScreen({ navigation, route }) {
  const dispatch = useDispatch();
  const { user, loading, error, otpSent, devOtp } = useSelector((s) => s.auth);
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [name, setName] = useState('');
  useEffect(() => { dispatch(resetOtp()); }, [dispatch]);
  useEffect(() => {
    if (!user) return;
    const next = route.params?.next;
    if (next) navigation.replace(next); else navigation.goBack();
  }, [user]); // eslint-disable-line
  return (
    <ScrollView style={{ backgroundColor: C.bg }} keyboardShouldPersistTaps="handled">
      <Card style={{ marginTop: 20 }}>
        <Text style={{ fontSize: 22, fontWeight: '800' }}>Login / Sign up</Text>
        <Text style={{ color: C.muted, marginVertical: 6 }}>Enter your mobile number to get an OTP.</Text>
        {!otpSent ? (
          <>
            <Input testID="phone-input" keyboardType="number-pad" maxLength={10} placeholder="10-digit mobile number" value={phone} onChangeText={(t) => setPhone(t.replace(/\D/g, ''))} />
            <ErrorText msg={error} />
            <Btn testID="send-otp" style={{ marginTop: 10 }} title={loading ? 'Sending…' : 'Send OTP'} disabled={loading || phone.length !== 10} onPress={() => dispatch(sendOtp(phone))} />
          </>
        ) : (
          <>
            <Text style={{ color: C.ok, backgroundColor: '#f0fdf4', padding: 10, borderRadius: 8, marginBottom: 8 }}>OTP sent to +91 {phone}{devOtp ? `  ·  Dev OTP: ${devOtp}` : ''}</Text>
            <Input testID="name-input" placeholder="Your name (new users)" value={name} onChangeText={setName} style={{ marginBottom: 8 }} />
            <Input testID="otp-input" keyboardType="number-pad" maxLength={6} placeholder="Enter OTP" value={otp} onChangeText={(t) => setOtp(t.replace(/\D/g, ''))} />
            <ErrorText msg={error} />
            <Btn testID="verify-otp" style={{ marginTop: 10 }} title={loading ? 'Verifying…' : 'Verify & Continue'} disabled={loading || otp.length < 4} onPress={() => dispatch(verifyOtp({ phone, otp, name }))} />
            <Btn kind="plain" title="Change number" onPress={() => dispatch(resetOtp())} />
          </>
        )}
      </Card>
    </ScrollView>
  );
}

const MenuItem = ({ icon, label, onPress, tid }) => (
  <TouchableOpacity testID={tid} onPress={onPress} style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', padding: 16, borderBottomWidth: 1, borderColor: C.line }}>
    <Text style={{ fontSize: 20, width: 34 }}>{icon}</Text><Text style={{ flex: 1, fontWeight: '600' }}>{label}</Text><Text style={{ color: C.muted }}>›</Text>
  </TouchableOpacity>
);

export function AccountScreen({ navigation }) {
  const dispatch = useDispatch();
  const user = useSelector((s) => s.auth.user);
  if (!user) {
    return (
      <View style={{ flex: 1, backgroundColor: C.bg, justifyContent: 'center', alignItems: 'center', padding: 30 }}>
        <Text style={{ fontSize: 44 }}>👤</Text><Text style={{ fontSize: 18, fontWeight: '800', marginVertical: 8 }}>Welcome to Bright Look Homes</Text>
        <Btn testID="go-login" title="Login / Sign up" onPress={() => navigation.navigate('Login')} />
        <Btn testID="go-admin-login" kind="plain" title="Staff / Admin login" onPress={() => navigation.navigate('AdminLogin')} />
        <View style={{ height: 24 }} />
        <MenuInfo navigation={navigation} />
      </View>
    );
  }
  return (
    <ScrollView style={{ backgroundColor: C.bg }}>
      <View style={{ backgroundColor: C.brand, padding: 20 }}><Text style={{ color: '#fff', fontSize: 20, fontWeight: '800' }}>{user.name || 'Customer'}</Text><Text style={{ color: '#fff' }}>{user.phone ? `+91 ${user.phone}` : user.email}{user.role !== 'customer' ? `  ·  ${user.role}` : ''}</Text></View>
      {user.role !== 'customer' && <MenuItem tid="menu-admin" icon="🛠️" label="Admin Panel" onPress={() => navigation.navigate('AdminHome')} />}
      <MenuItem tid="menu-orders" icon="📦" label="My Orders" onPress={() => navigation.navigate('Orders')} />
      <MenuItem icon="📍" label="Saved Addresses" onPress={() => navigation.navigate('Addresses')} />
      <MenuItem icon="👛" label="Wallet & Cashback" onPress={() => navigation.navigate('Wallet')} />
      <MenuInfo navigation={navigation} />
      <View style={{ padding: 16 }}><Btn kind="danger" title="Logout" onPress={() => dispatch(logout())} /></View>
    </ScrollView>
  );
}

function MenuInfo({ navigation }) {
  return (
    <View style={{ alignSelf: 'stretch' }}>
      <MenuItem icon="🧮" label="Home Construction Calculator" onPress={() => navigation.navigate('Calculator')} />
      <MenuItem icon="❓" label="FAQ" onPress={() => navigation.navigate('Faq')} />
      <MenuItem icon="ℹ️" label="About Us" onPress={() => navigation.navigate('Page', { slug: 'about-us' })} />
      <MenuItem icon="📞" label="Contact" onPress={() => navigation.navigate('Page', { slug: 'contact' })} />
      <MenuItem icon="🚚" label="Shipping Policy" onPress={() => navigation.navigate('Page', { slug: 'shipping-policy' })} />
      <MenuItem icon="↩️" label="Refund Policy" onPress={() => navigation.navigate('Page', { slug: 'refund-policy' })} />
      <MenuItem icon="🔒" label="Privacy Policy" onPress={() => navigation.navigate('Page', { slug: 'privacy-policy' })} />
    </View>
  );
}

export function OrdersScreen({ navigation }) {
  const { data, loading, reload } = useData('myorders', '/orders');
  useEffect(() => navigation.addListener('focus', reload), [navigation]); // eslint-disable-line
  if (loading && !data) return <Loader />;
  if (!data?.length) return <Empty title="No orders yet" />;
  return (
    <ScrollView style={{ backgroundColor: C.bg }}>
      {data.map((o) => (
        <TouchableOpacity key={o.id} testID={`order-${o.id}`} onPress={() => navigation.navigate('OrderDetail', { id: o.id })}>
          <Card>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><Text style={{ fontWeight: '800' }}>#{o.order_no}</Text><Text style={{ fontWeight: '800' }}>{inr(o.total)}</Text></View>
            <Text style={{ color: C.muted, fontSize: 12 }}>{dt(o.placed_at)}</Text>
            <Text numberOfLines={2} style={{ marginVertical: 4 }}>{(o.items || []).map((i) => `${i.title} × ${i.qty}`).join(', ')}</Text>
            <Badge status={o.status} />
          </Card>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}

const STEPS = ['placed', 'confirmed', 'packed', 'out_for_delivery', 'delivered'];

export function OrderDetailScreen({ route, navigation }) {
  const dispatch = useDispatch();
  const { id } = route.params;
  const { data: o, loading, error, reload } = useData('myorder', `/orders/${id}`);
  const [ret, setRet] = useState(null);
  if (error) return <ErrorText msg={error} />;
  if (loading || !o || o.id !== id) return <Loader />;
  const step = STEPS.indexOf(o.status);
  const cancellable = ['placed', 'confirmed'].includes(o.status) && Date.now() - new Date(o.placed_at) < 10 * 60000;
  const returnable = o.status === 'delivered' && o.delivered_at && Date.now() - new Date(o.delivered_at) < 24 * 3600000;
  const act = async (url, body, msg) => {
    const r = await dispatch(saveData({ url, body }));
    dispatch(toast(r.error ? r.payload : msg, r.error ? 'error' : 'success'));
    if (!r.error) { setRet(null); reload(); }
  };
  return (
    <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={{ paddingBottom: 40 }}>
      <Card>
        {route.params.fresh ? <Text testID="order-success" style={{ color: C.ok, fontWeight: '800', marginBottom: 6 }}>✅ Order placed successfully!</Text> : null}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><Text testID="order-no" style={{ fontWeight: '800', fontSize: 17 }}>#{o.order_no}</Text><Badge status={o.status} /></View>
        <Text style={{ color: C.muted, fontSize: 12 }}>{dt(o.placed_at)} · {o.payment_method === 'cod' ? 'Pay on delivery' : 'Paid online'} ({o.payment_status}){o.status !== 'delivered' && o.status !== 'cancelled' ? ` · ETA ${o.eta_minutes} min` : ''}</Text>
        {o.status !== 'cancelled' && (
          <View style={{ flexDirection: 'row', marginTop: 14 }}>
            {STEPS.map((st, i) => (
              <View key={st} style={{ flex: 1, alignItems: 'center' }}>
                <View style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: i <= step ? C.ok : '#e5e7eb', alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: '#fff', fontWeight: '800' }}>{i <= step ? '✓' : i + 1}</Text></View>
                <Text style={{ fontSize: 9, textAlign: 'center', marginTop: 3, color: i <= step ? C.ink : C.muted }}>{st.replace(/_/g, ' ')}</Text>
              </View>
            ))}
          </View>
        )}
        {o.delivery?.rider_name && o.status === 'out_for_delivery' ? <Text style={{ color: C.ok, marginTop: 8 }}>🚚 {o.delivery.rider_name} · {o.delivery.rider_phone} · OTP {o.delivery.delivery_otp}</Text> : null}
      </Card>
      <Card>
        <Text style={{ fontWeight: '800', marginBottom: 6 }}>Items</Text>
        {o.items.map((i) => (
          <View key={i.id} style={{ flexDirection: 'row', gap: 10, alignItems: 'center', paddingVertical: 6 }}>
            <View style={{ width: 44, height: 44 }}><Img src={i.image_url} alt={i.title} seed={i.product_id} /></View>
            <View style={{ flex: 1 }}><Text numberOfLines={2}>{i.title}</Text><Text style={{ color: C.muted, fontSize: 12 }}>{i.qty} × {inr(i.unit_price)}</Text></View>
            <Text style={{ fontWeight: '700' }}>{inr(i.line_total)}</Text>
            {returnable ? <Btn small kind="plain" title="Return" onPress={() => setRet(i.id)} /> : null}
          </View>
        ))}
        <Row label="Subtotal" value={inr(o.subtotal)} />
        {o.discount > 0 && <Row label="Discount" value={`− ${inr(o.discount)}`} color={C.ok} />}
        <Row label="Delivery" value={o.delivery_fee ? inr(o.delivery_fee) : 'FREE'} />
        {o.wallet_used > 0 && <Row label="Wallet used" value={`− ${inr(o.wallet_used)}`} color={C.ok} />}
        <Row bold label="Total" value={inr(o.total)} />
      </Card>
      <Card>
        <Text style={{ fontWeight: '800' }}>Delivery address</Text>
        <Text>{o.address.line1}{o.address.line2 ? ', ' + o.address.line2 : ''}, {o.address.city} - {o.address.pincode}</Text>
        <Text style={{ fontWeight: '800', marginTop: 10 }}>Timeline</Text>
        {o.events.map((e) => <Text key={e.id} style={{ fontSize: 12, color: C.muted }}>{dt(e.created_at)} — {e.status.replace(/_/g, ' ')} {e.note || ''}</Text>)}
      </Card>
      {ret && (
        <Card>
          <Text style={{ fontWeight: '800', marginBottom: 6 }}>Return reason</Text>
          <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
            {['quality', 'damaged', 'missing'].map((r) => <Btn key={r} small kind="outline" title={r} onPress={() => act(`/orders/${o.id}/return`, { order_item_id: ret, reason: r }, 'Return requested')} />)}
          </View>
        </Card>
      )}
      {cancellable && <View style={{ padding: 12 }}><Btn testID="cancel-order" kind="danger" title="Cancel order" onPress={() => act(`/orders/${o.id}/cancel`, {}, 'Order cancelled')} /></View>}
      <View style={{ padding: 12 }}><Btn kind="plain" title="Back to home" onPress={() => navigation.navigate('Tabs', { screen: 'Home' })} /></View>
    </ScrollView>
  );
}

export function AddressesScreen({ navigation }) {
  const dispatch = useDispatch();
  const { data, loading, reload } = useData('addresses', '/account/addresses');
  useEffect(() => navigation.addListener('focus', reload), [navigation]); // eslint-disable-line
  if (loading && !data) return <Loader />;
  return (
    <ScrollView style={{ backgroundColor: C.bg }}>
      <View style={{ padding: 12 }}><Btn title="+ Add address" onPress={() => navigation.navigate('AddressForm')} /></View>
      {(data || []).map((a) => (
        <Card key={a.id}>
          <Text style={{ fontWeight: '800' }}>{a.label} {a.is_default ? '· Default' : ''}</Text>
          <Text>{a.line1}{a.line2 ? ', ' + a.line2 : ''}, {a.city} - {a.pincode}</Text>
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
            <Btn small kind="plain" title="Edit" onPress={() => navigation.navigate('AddressForm', { address: a })} />
            <Btn small kind="danger" title="Delete" onPress={async () => { await dispatch(removeData({ url: `/account/addresses/${a.id}` })); reload(); }} />
          </View>
        </Card>
      ))}
      {!data?.length && <Empty title="No saved addresses" />}
    </ScrollView>
  );
}

export function AddressFormScreen({ navigation, route }) {
  const dispatch = useDispatch();
  const user = useSelector((s) => s.auth.user);
  const initial = route.params?.address;
  const [f, setF] = useState(initial || { label: 'Site', contact_name: user?.name || '', contact_phone: user?.phone || '', line1: '', line2: '', city: 'Nizamabad', state: 'Telangana', pincode: '', is_default: false });
  const [err, setErr] = useState(null);
  const set = (k) => (v) => setF({ ...f, [k]: v });
  const save = async () => {
    const r = await dispatch(saveData({ url: initial ? `/account/addresses/${initial.id}` : '/account/addresses', body: f, method: initial ? 'put' : 'post' }));
    if (r.error) return setErr(r.payload);
    dispatch(toast('Address saved', 'success'));
    dispatch(fetchData({ key: 'addresses', url: '/account/addresses' }));
    navigation.goBack();
  };
  return (
    <ScrollView style={{ backgroundColor: C.bg }} keyboardShouldPersistTaps="handled">
      <Card style={{ gap: 8 }}>
        <Input placeholder="Label (Home / Site)" value={f.label} onChangeText={set('label')} />
        <Input testID="addr-name" placeholder="Contact name" value={f.contact_name || ''} onChangeText={set('contact_name')} />
        <Input placeholder="Contact phone" keyboardType="number-pad" value={f.contact_phone || ''} onChangeText={set('contact_phone')} />
        <Input testID="addr-line1" placeholder="Address line 1" value={f.line1} onChangeText={set('line1')} />
        <Input placeholder="Address line 2 / landmark" value={f.line2 || ''} onChangeText={set('line2')} />
        <Input testID="addr-pincode" placeholder="Pincode" keyboardType="number-pad" maxLength={6} value={f.pincode} onChangeText={(t) => set('pincode')(t.replace(/\D/g, ''))} />
        <Input placeholder="City" value={f.city} onChangeText={set('city')} />
        <ErrorText msg={err} />
        <Btn testID="save-address" title="Save address" onPress={save} disabled={!f.line1 || f.pincode.length !== 6} />
      </Card>
    </ScrollView>
  );
}

export function WalletScreen() {
  const { data, loading } = useData('wallet', '/account/wallet');
  if (loading && !data) return <Loader />;
  return (
    <ScrollView style={{ backgroundColor: C.bg }}>
      <View style={{ backgroundColor: C.brand, margin: 12, padding: 20, borderRadius: 14 }}><Text style={{ color: '#fff' }}>Wallet balance</Text><Text testID="wallet-balance" style={{ color: '#fff', fontSize: 32, fontWeight: '800' }}>{inr(data.balance)}</Text><Text style={{ color: '#fff' }}>Earn 1% cashback on every delivered order.</Text></View>
      <Card>
        <Text style={{ fontWeight: '800', marginBottom: 6 }}>Transactions</Text>
        {data.transactions.length === 0 && <Text style={{ color: C.muted }}>No transactions yet.</Text>}
        {data.transactions.map((t) => <Row key={t.id} label={`${t.type.replace(/_/g, ' ')}`} value={`${t.amount > 0 ? '+' : ''}${inr(t.amount)}`} color={t.amount > 0 ? C.ok : C.ink} />)}
      </Card>
    </ScrollView>
  );
}
