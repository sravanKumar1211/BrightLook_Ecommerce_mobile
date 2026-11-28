import React, { useEffect, useState } from 'react';
import { ScrollView, View, Text, TouchableOpacity, Alert, Platform } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { C, inr, dt } from '../theme';
import { useData } from '../store';
import { adminLogin, saveData, patchData, removeData, toast } from '../store/slices';
import { Btn, Card, Input, Row, Badge, Empty, ErrorText, Loader } from '../components/ui';

/* ------------------------------ helpers ------------------------------ */
const confirm = (title, msg, onOk) => {
  if (Platform.OS === 'web') { if (window.confirm(`${title}\n${msg}`)) onOk(); return; }
  Alert.alert(title, msg, [{ text: 'Cancel', style: 'cancel' }, { text: 'Yes', onPress: onOk }]);
};

const Chips = ({ options, value, onChange }) => (
  <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingHorizontal: 12, paddingVertical: 8 }}>
    {options.map(([v, l]) => <Btn key={v || 'all'} small kind={value === v ? 'primary' : 'plain'} title={l} onPress={() => onChange(v)} />)}
  </ScrollView>
);

/** Runs a mutation thunk and shows a toast */
const useAct = (reload) => {
  const dispatch = useDispatch();
  return async (action, okMsg) => {
    const r = await dispatch(action);
    dispatch(toast(r.error ? r.payload : okMsg, r.error ? 'error' : 'success'));
    if (!r.error && reload) reload();
    return r;
  };
};

/* ------------------------------ login ------------------------------ */
export function AdminLoginScreen({ navigation }) {
  const dispatch = useDispatch();
  const { user, loading, error } = useSelector((s) => s.auth);
  const [email, setEmail] = useState('admin@buildrun.test');
  const [password, setPassword] = useState('');
  useEffect(() => { if (user && user.role !== 'customer') navigation.replace('AdminHome'); }, [user]); // eslint-disable-line
  return (
    <ScrollView style={{ backgroundColor: C.bg }} keyboardShouldPersistTaps="handled">
      <Card style={{ marginTop: 20, gap: 8 }}>
        <Text style={{ fontSize: 22, fontWeight: '800' }}>Staff / Admin login</Text>
        <Input testID="admin-email" autoCapitalize="none" keyboardType="email-address" placeholder="Email" value={email} onChangeText={setEmail} />
        <Input testID="admin-password" secureTextEntry placeholder="Password" value={password} onChangeText={setPassword} onSubmitEditing={() => dispatch(adminLogin({ email, password }))} />
        <ErrorText msg={error} />
        <Btn testID="admin-signin" title={loading ? 'Signing in…' : 'Sign in'} disabled={loading || !email || !password} onPress={() => dispatch(adminLogin({ email, password }))} />
      </Card>
    </ScrollView>
  );
}

/* ------------------------------ home / dashboard ------------------------------ */
// [route, label, icon, roles allowed besides admin]
const SECTIONS = [
  ['AdminOrders', 'Orders', '🧾', ['ops', 'finance', 'support']],
  ['AdminProducts', 'Products', '📦', ['catalog', 'ops']],
  ['AdminInventory', 'Inventory', '🏬', ['ops', 'catalog']],
  ['AdminCustomers', 'Customers', '👥', ['support', 'ops', 'finance']],
  ['AdminReturns', 'Returns', '↩️', ['support', 'finance', 'ops']],
  ['AdminTickets', 'Support', '🎧', ['support']],
  ['AdminCoupons', 'Coupons', '🎟️', ['finance']],
];

const Stat = ({ label, value, sub, warn }) => (
  <View style={{ width: '48%', backgroundColor: warn ? '#fffbeb' : '#fff', borderWidth: 1, borderColor: warn ? '#fcd34d' : C.line, borderRadius: 12, padding: 12, marginBottom: 8 }}>
    <Text style={{ color: C.muted, fontSize: 12 }}>{label}</Text>
    <Text style={{ fontSize: 20, fontWeight: '800', marginTop: 2 }}>{value}</Text>
    {sub ? <Text style={{ color: C.muted, fontSize: 11 }}>{sub}</Text> : null}
  </View>
);

export function AdminHomeScreen({ navigation }) {
  const user = useSelector((s) => s.auth.user);
  const allowed = SECTIONS.filter(([, , , roles]) => user?.role === 'admin' || roles.includes(user?.role));
  const canDash = ['admin', 'ops', 'finance', 'support', 'catalog'].includes(user?.role);
  const { data: d, loading, error, reload } = useData('adm-dash', '/admin/dashboard', undefined, canDash);
  useEffect(() => navigation.addListener('focus', reload), [navigation]); // eslint-disable-line
  const max = d ? Math.max(1, ...d.last7.map((x) => x.revenue)) : 1;
  return (
    <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={{ paddingBottom: 40 }}>
      <View style={{ backgroundColor: C.brand, padding: 16 }}>
        <Text style={{ color: '#fff', fontSize: 20, fontWeight: '800' }}>Admin Panel</Text>
        <Text style={{ color: '#fff' }}>{user?.name || user?.email} · {user?.role}</Text>
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, padding: 12 }}>
        {allowed.map(([route, label, icon]) => (
          <TouchableOpacity key={route} testID={`adm-${route}`} onPress={() => navigation.navigate(route)} style={{ width: '31.5%', backgroundColor: '#fff', borderRadius: 12, borderWidth: 1, borderColor: C.line, paddingVertical: 14, alignItems: 'center' }}>
            <Text style={{ fontSize: 24 }}>{icon}</Text><Text style={{ fontWeight: '700', fontSize: 12, marginTop: 4 }}>{label}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <ErrorText msg={error} />
      {loading && !d ? <Loader /> : d && (
        <View style={{ paddingHorizontal: 12 }}>
          <Text style={{ fontSize: 17, fontWeight: '800', marginBottom: 8 }}>Dashboard</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
            <Stat label="Orders today" value={d.today.orders} sub={`${d.today.pending} awaiting confirmation`} />
            <Stat label="Revenue today" value={inr(d.today.revenue)} />
            <Stat label="Avg. order value" value={inr(d.aov)} />
            <Stat label="Total revenue" value={inr(d.total_revenue)} />
            <Stat label="Customers" value={d.customers} />
            <Stat label="Active products" value={d.products} />
            <Stat label="Low-stock SKUs" value={d.low_stock} warn={d.low_stock > 0} />
            <Stat label="Returns / tickets" value={`${d.pending_returns} / ${d.open_tickets}`} />
          </View>
          <Card style={{ marginHorizontal: 0 }}>
            <Text style={{ fontWeight: '800' }}>Revenue — last 7 days</Text>
            <View style={{ flexDirection: 'row', alignItems: 'flex-end', height: 120, gap: 6, marginTop: 10 }}>
              {d.last7.map((x) => (
                <View key={x.day} style={{ flex: 1, alignItems: 'center', justifyContent: 'flex-end', height: '100%' }}>
                  <View style={{ width: '70%', height: `${Math.max(3, (x.revenue / max) * 100)}%`, backgroundColor: C.brand, borderRadius: 4 }} />
                  <Text style={{ fontSize: 9, color: C.muted, marginTop: 2 }}>{x.day.slice(0, 6)}</Text>
                </View>
              ))}
            </View>
          </Card>
          <Card style={{ marginHorizontal: 0 }}>
            <Text style={{ fontWeight: '800', marginBottom: 4 }}>Orders by status</Text>
            {d.status.map((s) => <Row key={s.status} label={String(s.status).replace(/_/g, ' ')} value={s.count} />)}
            <Text style={{ fontWeight: '800', marginTop: 10, marginBottom: 4 }}>Sales by warehouse</Text>
            {d.by_warehouse.map((w) => <Row key={w.name} label={w.name} value={`${w.orders} · ${inr(w.revenue)}`} />)}
          </Card>
          <Card style={{ marginHorizontal: 0 }}>
            <Text style={{ fontWeight: '800', marginBottom: 4 }}>Recent orders</Text>
            {d.recent_orders.map((o) => (
              <TouchableOpacity key={o.id} onPress={() => navigation.navigate('AdminOrderDetail', { id: o.id })} style={{ paddingVertical: 6, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <View><Text style={{ fontWeight: '700' }}>#{o.order_no}</Text><Text style={{ color: C.muted, fontSize: 12 }}>{o.name || o.phone}</Text></View>
                <View style={{ alignItems: 'flex-end' }}><Text style={{ fontWeight: '700' }}>{inr(o.total)}</Text><Badge status={o.status} /></View>
              </TouchableOpacity>
            ))}
          </Card>
        </View>
      )}
    </ScrollView>
  );
}

/* ------------------------------ orders ------------------------------ */
const ORDER_STATUS = [['', 'All'], ['placed', 'Placed'], ['confirmed', 'Confirmed'], ['packed', 'Packed'], ['out_for_delivery', 'Out'], ['delivered', 'Delivered'], ['cancelled', 'Cancelled']];

export function AdminOrdersScreen({ navigation }) {
  const [status, setStatus] = useState('');
  const [q, setQ] = useState('');
  const { data, loading, error, reload } = useData('adm-orders', '/admin/orders', { status, q, limit: 50 });
  useEffect(() => navigation.addListener('focus', reload), [navigation]); // eslint-disable-line
  return (
    <ScrollView style={{ backgroundColor: C.bg }} keyboardShouldPersistTaps="handled">
      <View style={{ padding: 12, paddingBottom: 0 }}><Input testID="adm-order-search" placeholder="Search order no / phone / name" value={q} onChangeText={setQ} /></View>
      <Chips options={ORDER_STATUS} value={status} onChange={setStatus} />
      <ErrorText msg={error} />
      {loading && !data ? <Loader /> : data?.rows.length === 0 ? <Empty title="No orders" /> : data?.rows.map((o) => (
        <TouchableOpacity key={o.id} testID={`adm-order-${o.id}`} onPress={() => navigation.navigate('AdminOrderDetail', { id: o.id })}>
          <Card>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><Text style={{ fontWeight: '800' }}>#{o.order_no}</Text><Text style={{ fontWeight: '800' }}>{inr(o.total)}</Text></View>
            <Text style={{ color: C.muted, fontSize: 12 }}>{o.customer || '—'} · {o.phone} · pin {o.pincode} · {o.items} item(s)</Text>
            <Text style={{ color: C.muted, fontSize: 12, marginBottom: 6 }}>{dt(o.placed_at)} · {o.payment_method} ({o.payment_status}) · {o.warehouse}</Text>
            <Badge status={o.status} />
          </Card>
        </TouchableOpacity>
      ))}
      <View style={{ height: 30 }} />
    </ScrollView>
  );
}

const NEXT = { placed: 'confirmed', confirmed: 'packed', packed: 'out_for_delivery', out_for_delivery: 'delivered' };

export function AdminOrderDetailScreen({ route }) {
  const { id } = route.params;
  const { data: o, loading, error, reload } = useData('adm-order', `/admin/orders/${id}`);
  const { data: lk } = useData('adm-lookups', '/admin/lookups');
  const [rider, setRider] = useState(null);
  const act = useAct(reload);
  if (error) return <ErrorText msg={error} />;
  if (loading || !o || o.id !== id) return <Loader />;
  const next = NEXT[o.status];
  const riders = (lk?.riders || []).filter((r) => !o.warehouse_id || r.warehouse_id === o.warehouse_id);
  const move = (status) => act(patchData({ url: `/admin/orders/${o.id}/status`, body: { status, rider_id: rider || undefined } }), `Order ${status.replace(/_/g, ' ')}`);
  return (
    <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={{ paddingBottom: 40 }}>
      <Card>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><Text testID="adm-order-no" style={{ fontWeight: '800', fontSize: 17 }}>#{o.order_no}</Text><Badge status={o.status} /></View>
        <Text style={{ color: C.muted, fontSize: 12 }}>{dt(o.placed_at)} · {o.payment_method} ({o.payment_status}) · {o.delivery_type} · ETA {o.eta_minutes} min</Text>
        <Text style={{ marginTop: 8, fontWeight: '700' }}>{o.customer_name || '—'} · {o.customer_phone}</Text>
        <Text>{o.address.line1}{o.address.line2 ? ', ' + o.address.line2 : ''}, {o.address.city} - {o.address.pincode}</Text>
        <Text style={{ color: C.muted, fontSize: 12 }}>Warehouse: {o.warehouse}{o.notes ? ` · Note: ${o.notes}` : ''}</Text>
      </Card>
      <Card style={{ gap: 8 }}>
        <Text style={{ fontWeight: '800' }}>Actions</Text>
        {next === 'out_for_delivery' && (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {riders.map((r) => <Btn key={r.id} small kind={rider === r.id ? 'dark' : 'plain'} title={`${r.name} (${r.status})`} onPress={() => setRider(r.id)} />)}
          </View>
        )}
        {next && <Btn testID="adm-next-status" title={`Mark as ${next.replace(/_/g, ' ')}`} onPress={() => move(next)} />}
        {!['delivered', 'cancelled', 'returned', 'out_for_delivery'].includes(o.status) && <Btn kind="danger" title="Cancel order" onPress={() => confirm('Cancel order', 'Cancel and restock this order?', () => move('cancelled'))} />}
        {['delivered', 'cancelled'].includes(o.status) && <Text style={{ color: C.muted }}>No further actions.</Text>}
        {o.delivery?.rider_name ? <Text>🛵 {o.delivery.rider_name} · {o.delivery.rider_phone} · OTP {o.delivery.delivery_otp}</Text> : null}
      </Card>
      <Card>
        <Text style={{ fontWeight: '800', marginBottom: 6 }}>Items</Text>
        {o.items.map((i) => <Row key={i.id} label={`${i.title.slice(0, 30)} × ${i.qty}`} value={inr(i.line_total)} />)}
        <View style={{ height: 6 }} />
        <Row label="Subtotal" value={inr(o.subtotal)} />
        {o.discount > 0 && <Row label={`Discount (${o.coupon_code})`} value={`− ${inr(o.discount)}`} color={C.ok} />}
        <Row label="Delivery" value={inr(o.delivery_fee)} />
        {o.wallet_used > 0 && <Row label="Wallet" value={`− ${inr(o.wallet_used)}`} color={C.ok} />}
        <Row bold label="Total" value={inr(o.total)} />
        <Text style={{ color: C.muted, fontSize: 12 }}>GST incl. {inr(o.tax)} · Cashback {inr(o.cashback)}</Text>
      </Card>
      <Card>
        <Text style={{ fontWeight: '800', marginBottom: 4 }}>Timeline</Text>
        {o.events.map((e) => <Text key={e.id} style={{ fontSize: 12, color: C.muted }}>{dt(e.created_at)} — {e.status.replace(/_/g, ' ')} {e.note || ''} {e.actor ? `(${e.actor})` : ''}</Text>)}
      </Card>
    </ScrollView>
  );
}

/* ------------------------------ products ------------------------------ */
export function AdminProductsScreen() {
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const { data, loading, error, reload } = useData('adm-products', '/admin/products', { q, status, limit: 40 });
  const act = useAct(reload);
  return (
    <ScrollView style={{ backgroundColor: C.bg }} keyboardShouldPersistTaps="handled">
      <View style={{ padding: 12, paddingBottom: 0 }}><Input placeholder="Search title / handle / SKU" value={q} onChangeText={setQ} /></View>
      <Chips options={[['', 'All'], ['active', 'Active'], ['draft', 'Draft'], ['archived', 'Archived']]} value={status} onChange={setStatus} />
      <ErrorText msg={error} />
      {loading && !data ? <Loader /> : data?.rows.map((p) => (
        <Card key={p.id}>
          <Text style={{ fontWeight: '700' }}>{p.title}</Text>
          <Text style={{ color: C.muted, fontSize: 12 }}>{p.brand} · {p.categories}</Text>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 6 }}>
            <Text>From {inr(p.price)} · {p.variants} variant(s) · <Text style={{ color: p.stock < 20 ? C.red : C.ink, fontWeight: '700' }}>{p.stock} in stock</Text></Text>
            <Badge status={p.status} />
          </View>
          {p.status !== 'archived' && <Btn small kind="danger" style={{ alignSelf: 'flex-start', marginTop: 8 }} title="Archive" onPress={() => confirm('Archive product', `Hide "${p.title}" from the store?`, () => act(removeData({ url: `/admin/products/${p.id}` }), 'Archived'))} />}
        </Card>
      ))}
      <View style={{ height: 30 }} />
    </ScrollView>
  );
}

/* ------------------------------ inventory ------------------------------ */
export function AdminInventoryScreen() {
  const [q, setQ] = useState('');
  const [low, setLow] = useState('');
  const [edit, setEdit] = useState({});
  const { data, loading, error, reload } = useData('adm-inv', '/admin/inventory', { q, low, limit: 40 });
  const act = useAct(reload);
  const apply = async (r, key) => {
    const d = Number(edit[key]);
    if (!d) return;
    await act(saveData({ url: '/admin/inventory/adjust', body: { warehouse_id: r.warehouse_id, variant_id: r.variant_id, delta: d, reason: d > 0 ? 'purchase' : 'adjustment' } }), 'Stock updated');
    setEdit({ ...edit, [key]: '' });
  };
  return (
    <ScrollView style={{ backgroundColor: C.bg }} keyboardShouldPersistTaps="handled">
      <View style={{ padding: 12, paddingBottom: 0 }}><Input placeholder="Search product / SKU" value={q} onChangeText={setQ} /></View>
      <Chips options={[['', 'All stock'], ['true', 'Low stock only']]} value={low} onChange={setLow} />
      <ErrorText msg={error} />
      {loading && !data ? <Loader /> : data?.rows.map((r) => {
        const key = `${r.warehouse_id}-${r.variant_id}`;
        const isLow = r.qty_on_hand - r.qty_reserved <= r.reorder_level;
        return (
          <Card key={key}>
            <Text style={{ fontWeight: '700' }}>{r.title}{r.variant_title ? ` · ${r.variant_title}` : ''}</Text>
            <Text style={{ color: C.muted, fontSize: 12 }}>{r.sku} · {r.warehouse}</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 6 }}>
              <Text style={{ flex: 1 }}>On hand: <Text style={{ fontWeight: '800', color: isLow ? C.red : C.ink }}>{r.qty_on_hand}</Text> <Text style={{ color: C.muted, fontSize: 12 }}>(reorder at {r.reorder_level})</Text></Text>
              <Input testID={`inv-${key}`} style={{ width: 80, paddingVertical: 6 }} keyboardType="numbers-and-punctuation" placeholder="±qty" value={edit[key] ?? ''} onChangeText={(t) => setEdit({ ...edit, [key]: t })} />
              <Btn small title="Apply" onPress={() => apply(r, key)} />
            </View>
          </Card>
        );
      })}
      <View style={{ height: 30 }} />
    </ScrollView>
  );
}

/* ------------------------------ customers ------------------------------ */
export function AdminCustomersScreen({ navigation }) {
  const [q, setQ] = useState('');
  const { data, loading, error } = useData('adm-cust', '/admin/customers', { q, limit: 40 });
  return (
    <ScrollView style={{ backgroundColor: C.bg }} keyboardShouldPersistTaps="handled">
      <View style={{ padding: 12 }}><Input placeholder="Search name / phone / email" value={q} onChangeText={setQ} /></View>
      <ErrorText msg={error} />
      {loading && !data ? <Loader /> : data?.rows.map((c) => (
        <TouchableOpacity key={c.id} onPress={() => navigation.navigate('AdminCustomerDetail', { id: c.id })}>
          <Card>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><Text style={{ fontWeight: '800' }}>{c.name || '(no name)'}</Text>{c.is_blocked ? <Badge status="cancelled" /> : null}</View>
            <Text style={{ color: C.muted }}>{c.phone}</Text>
            <Text style={{ fontSize: 12, color: C.muted }}>{c.orders} orders · spent {inr(c.spent)} · wallet {inr(c.wallet)}</Text>
          </Card>
        </TouchableOpacity>
      ))}
      <View style={{ height: 30 }} />
    </ScrollView>
  );
}

export function AdminCustomerDetailScreen({ route, navigation }) {
  const { id } = route.params;
  const { data: c, loading, error, reload } = useData('adm-cust1', `/admin/customers/${id}`);
  const [amt, setAmt] = useState('');
  const [note, setNote] = useState('');
  const act = useAct(reload);
  if (error) return <ErrorText msg={error} />;
  if (loading || !c || c.id !== id) return <Loader />;
  return (
    <ScrollView style={{ backgroundColor: C.bg }} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: 40 }}>
      <Card>
        <Text style={{ fontSize: 18, fontWeight: '800' }}>{c.name || c.phone}</Text>
        <Text style={{ color: C.muted }}>{c.phone} · {c.email || 'no email'} · joined {dt(c.created_at)}</Text>
        <Btn small kind={c.is_blocked ? 'outline' : 'danger'} style={{ alignSelf: 'flex-start', marginTop: 8 }} title={c.is_blocked ? 'Unblock' : 'Block customer'} onPress={() => act(patchData({ url: `/admin/customers/${c.id}/block`, body: { blocked: !c.is_blocked } }), c.is_blocked ? 'Unblocked' : 'Blocked')} />
      </Card>
      <Card style={{ gap: 8 }}>
        <Text style={{ fontWeight: '800' }}>Wallet: {inr(c.wallet_balance)}</Text>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Input style={{ flex: 1 }} keyboardType="numbers-and-punctuation" placeholder="Amount (+/−)" value={amt} onChangeText={setAmt} />
          <Input style={{ flex: 1 }} placeholder="Note" value={note} onChangeText={setNote} />
        </View>
        <Btn small title="Adjust wallet" disabled={!Number(amt)} onPress={async () => { const r = await act(saveData({ url: `/admin/customers/${c.id}/wallet`, body: { amount: amt, note } }), 'Wallet updated'); if (!r.error) { setAmt(''); setNote(''); } }} />
        {c.wallet_transactions.slice(0, 8).map((t) => <Row key={t.id} label={`${t.type.replace(/_/g, ' ')}`} value={inr(t.amount)} color={t.amount > 0 ? C.ok : C.ink} />)}
      </Card>
      <Card>
        <Text style={{ fontWeight: '800', marginBottom: 4 }}>Addresses</Text>
        {c.addresses.map((a) => <Text key={a.id} style={{ fontSize: 13 }}>{a.label}: {a.line1}, {a.city} - {a.pincode}</Text>)}
        <Text style={{ fontWeight: '800', marginTop: 10, marginBottom: 4 }}>Orders</Text>
        {c.orders.map((o) => (
          <TouchableOpacity key={o.id} onPress={() => navigation.navigate('AdminOrderDetail', { id: o.id })} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 }}>
            <Text>#{o.order_no} · {inr(o.total)}</Text><Badge status={o.status} />
          </TouchableOpacity>
        ))}
      </Card>
    </ScrollView>
  );
}

/* ------------------------------ returns / tickets / coupons ------------------------------ */
export function AdminReturnsScreen() {
  const { data, loading, error, reload } = useData('adm-ret', '/admin/returns');
  const act = useAct(reload);
  const set = (id, status) => act(patchData({ url: `/admin/returns/${id}`, body: { status } }), `Return ${status}`);
  if (loading && !data) return <Loader />;
  return (
    <ScrollView style={{ backgroundColor: C.bg }}>
      <ErrorText msg={error} />
      {data?.length === 0 && <Empty title="No returns" />}
      {data?.map((r) => (
        <Card key={r.id}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><Text style={{ fontWeight: '800' }}>#{r.order_no}</Text><Badge status={r.status} /></View>
          <Text>{r.item_title} · {inr(r.line_total)}</Text>
          <Text style={{ color: C.muted, fontSize: 12 }}>{r.customer} {r.phone} · reason: {r.reason}</Text>
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
            {r.status === 'requested' && <><Btn small title="Approve" onPress={() => set(r.id, 'approved')} /><Btn small kind="danger" title="Reject" onPress={() => set(r.id, 'rejected')} /></>}
            {r.status === 'approved' && <Btn small title="Refund to wallet" onPress={() => set(r.id, 'refunded')} />}
          </View>
        </Card>
      ))}
      <View style={{ height: 30 }} />
    </ScrollView>
  );
}

export function AdminTicketsScreen() {
  const { data, loading, error, reload } = useData('adm-tix', '/admin/tickets');
  const act = useAct(reload);
  if (loading && !data) return <Loader />;
  return (
    <ScrollView style={{ backgroundColor: C.bg }}>
      <ErrorText msg={error} />
      {data?.length === 0 && <Empty title="No tickets" />}
      {data?.map((t) => (
        <Card key={t.id}>
          <Text style={{ fontWeight: '800' }}>{t.subject}</Text>
          <Text style={{ color: C.muted, fontSize: 12 }}>{t.name} · {t.contact || t.user_phone} · {dt(t.created_at)}</Text>
          {t.message ? <Text style={{ marginVertical: 4 }}>{t.message}</Text> : null}
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {['open', 'in_progress', 'closed'].map((s) => <Btn key={s} small kind={t.status === s ? 'primary' : 'plain'} title={s.replace('_', ' ')} onPress={() => t.status !== s && act(patchData({ url: `/admin/tickets/${t.id}`, body: { status: s } }), 'Ticket updated')} />)}
          </View>
        </Card>
      ))}
      <View style={{ height: 30 }} />
    </ScrollView>
  );
}

export function AdminCouponsScreen() {
  const { data, loading, error, reload } = useData('adm-coupons', '/admin/crud/coupons', { limit: 100 });
  const act = useAct(reload);
  if (loading && !data) return <Loader />;
  return (
    <ScrollView style={{ backgroundColor: C.bg }}>
      <ErrorText msg={error} />
      {data?.rows.map((c) => (
        <Card key={c.id}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><Text style={{ fontWeight: '800' }}>{c.code}</Text><Text style={{ color: c.is_active ? C.ok : C.muted, fontWeight: '700' }}>{c.is_active ? 'Active' : 'Disabled'}</Text></View>
          <Text style={{ color: C.muted }}>{c.description}</Text>
          <Text style={{ fontSize: 12 }}>{c.type === 'percent' ? `${c.value}% off` : `₹${c.value} off`} · min ₹{c.min_order}{c.max_discount ? ` · max ₹${c.max_discount}` : ''} · used {c.used_count}{c.usage_limit ? `/${c.usage_limit}` : ''}</Text>
          <Btn small kind="outline" style={{ alignSelf: 'flex-start', marginTop: 8 }} title={c.is_active ? 'Disable' : 'Enable'} onPress={() => act(saveData({ url: `/admin/crud/coupons/${c.id}`, body: { is_active: !c.is_active }, method: 'put' }), c.is_active ? 'Disabled' : 'Enabled')} />
        </Card>
      ))}
      <View style={{ height: 30 }} />
    </ScrollView>
  );
}
