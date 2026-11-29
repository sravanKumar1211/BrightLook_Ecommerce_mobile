import React, { useEffect, useState } from 'react';
import { ScrollView, View, Text, TouchableOpacity, FlatList, TextInput, Image } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import { C, useCols } from '../theme';
import { useData } from '../store';
import { fetchData, checkPincode, setPincode } from '../store/slices';
import { Grid, Loader, ErrorText, Empty, Btn, Input, ProductCard } from '../components/ui';

function PinBar() {
  const dispatch = useDispatch();
  const { pincode, service, pinError } = useSelector((s) => s.cart);
  const [pin, setPin] = useState(pincode);
  useEffect(() => setPin(pincode), [pincode]);
  return (
    <View style={{ paddingHorizontal: 12, paddingVertical: 8, backgroundColor: C.nav2 }}>
      <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
        <Text style={{ fontSize: 16 }}>📍</Text>
        <TextInput testID="pincode-input" placeholderTextColor="#cbd5da" style={{ flex: 1, color: '#fff', paddingVertical: 2, fontSize: 14 }}
          placeholder="Enter delivery pincode" keyboardType="number-pad" maxLength={6} value={pin}
          onChangeText={(t) => { const v = t.replace(/\D/g, ''); setPin(v); if (v.length === 6) { dispatch(setPincode(v)); dispatch(checkPincode(v)); } }} />
      </View>
      {service && <Text style={{ color: '#7ee2a0', marginTop: 4, fontWeight: '600' }}>Delivering to {service.area} in {service.eta_minutes} mins ⚡</Text>}
      {pinError ? <Text style={{ color: '#ff9b9b', marginTop: 4 }}>{pinError}</Text> : null}
    </View>
  );
}

const logo = require('../../assets/logo.png');

const SearchBar = ({ navigation }) => {
  const [q, setQ] = useState('');
  const insets = useSafeAreaInsets();
  const count = useSelector((s) => s.cart.items.reduce((n, i) => n + i.qty, 0));
  const go = () => q.trim() && navigation.navigate('Search', { q: q.trim() });
  return (
    <View style={{ backgroundColor: C.nav, paddingTop: insets.top + 6, paddingBottom: 10, paddingHorizontal: 10 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 }}>
        <View style={{ backgroundColor: '#fff', borderRadius: 6, paddingHorizontal: 6, paddingVertical: 3 }}>
          <Image source={logo} style={{ width: 92, height: 28 }} resizeMode="contain" />
        </View>
        <View style={{ flex: 1 }} />
        <TouchableOpacity onPress={() => navigation.navigate('Cart')} style={{ padding: 4 }}>
          <Text style={{ fontSize: 24, color: '#fff' }}>🛒</Text>
          {count > 0 && <Text style={{ position: 'absolute', right: -2, top: -2, backgroundColor: C.brand, color: '#fff', fontSize: 11, fontWeight: '800', minWidth: 18, textAlign: 'center', borderRadius: 9, overflow: 'hidden' }}>{count}</Text>}
        </TouchableOpacity>
      </View>
      <View style={{ flexDirection: 'row', backgroundColor: '#fff', borderRadius: 8, overflow: 'hidden' }}>
        <TextInput testID="search-input" style={{ flex: 1, paddingHorizontal: 12, paddingVertical: 9, fontSize: 15, color: C.ink }} placeholder="Search for Cement, Plywood, Fevicol…" placeholderTextColor="#8a979d" value={q} onChangeText={setQ} onSubmitEditing={go} returnKeyType="search" />
        <TouchableOpacity onPress={go} style={{ backgroundColor: C.brand, paddingHorizontal: 16, justifyContent: 'center' }}><Text style={{ fontSize: 17 }}>🔍</Text></TouchableOpacity>
      </View>
    </View>
  );
};

export function HomeScreen({ navigation }) {
  const { data, loading, error } = useData('home', '/home');
  if (loading && !data) return <Loader />;
  if (error) return <ErrorText msg={error} />;
  const hero = data.hero[0];
  const subcats = data.categories.flatMap((g) => g.children);
  return (
    <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={{ paddingBottom: 30 }}>
      <SearchBar navigation={navigation} />
      <PinBar />
      {hero && (
        <View style={{ backgroundColor: C.brand, paddingHorizontal: 16, paddingTop: 22, paddingBottom: 60 }}>
          <Text style={{ color: '#fff', fontSize: 26, fontWeight: '800' }}>{hero.title}</Text>
          <Text style={{ color: '#fff', marginVertical: 8 }}>{hero.subtitle}</Text>
          <Btn kind="dark" title={hero.cta_label} style={{ alignSelf: 'flex-start' }} onPress={() => navigation.navigate('Collection', { slug: hero.link.split('/').pop() })} />
        </View>
      )}
      <View style={{ marginTop: -44, marginHorizontal: 10, backgroundColor: '#fff', borderRadius: 8, paddingVertical: 12, elevation: 2 }}>
      <Text style={{ fontSize: 17, fontWeight: '700', marginHorizontal: 12, marginBottom: 8, color: C.ink }}>Shop by category</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 12, gap: 8 }}>
        {subcats.map((c) => (
          <TouchableOpacity key={c.id} testID={`cat-${c.slug}`} onPress={() => navigation.navigate('Collection', { slug: c.slug })}
            style={{ width: 92, backgroundColor: C.soft, borderRadius: 8, padding: 8, alignItems: 'center' }}>
            <Text style={{ fontSize: 26 }}>{c.icon}</Text><Text numberOfLines={2} style={{ fontSize: 11, textAlign: 'center', fontWeight: '600' }}>{c.name}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
      </View>
      <Text style={{ fontSize: 20, fontWeight: '700', margin: 12, marginBottom: 2, marginTop: 16, color: C.ink }}>Deals Of The Week</Text>
      <Text style={{ color: C.muted, marginHorizontal: 12, marginBottom: 8 }}>{data.deals.length} products at our lowest ever price</Text>
      <Grid items={data.deals} navigation={navigation} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, padding: 12 }}>
        {data.tiles.map((t) => (
          <TouchableOpacity key={t.id} onPress={() => navigation.navigate('Collection', { slug: t.link.split('/').pop() })} style={{ width: '48%', backgroundColor: t.bg_color, borderRadius: 8, padding: 14, minHeight: 110, justifyContent: 'flex-end' }}>
            <Text style={{ fontSize: 11, color: '#0008', fontWeight: '600' }}>{t.subtitle}</Text><Text style={{ fontWeight: '800', fontSize: 15 }}>{t.title}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <Text style={{ fontSize: 20, fontWeight: '800', margin: 12 }}>Customers love Bright Look Homes</Text>
      {data.testimonials.map((t) => (
        <View key={t.id} style={{ backgroundColor: '#fff', marginHorizontal: 12, marginBottom: 8, padding: 14, borderRadius: 8 }}>
          <Text>“{t.quote}”</Text><Text style={{ fontWeight: '700', marginTop: 6 }}>{t.name}</Text><Text style={{ color: C.muted, fontSize: 12 }}>{t.role}</Text>
        </View>
      ))}
    </ScrollView>
  );
}

export function CategoriesScreen({ navigation }) {
  const { data, loading } = useData('categories', '/categories');
  if (loading && !data) return <Loader />;
  return (
    <ScrollView style={{ backgroundColor: C.bg }}>
      {data.map((g) => (
        <View key={g.id} style={{ margin: 12, marginBottom: 0 }}>
          <Text style={{ fontWeight: '800', fontSize: 16, marginVertical: 8 }}>{g.icon} {g.name}</Text>
          {g.children.map((c) => (
            <TouchableOpacity key={c.id} testID={`cat-${c.slug}`} onPress={() => navigation.navigate('Collection', { slug: c.slug })} style={{ backgroundColor: '#fff', padding: 14, borderRadius: 8, marginBottom: 6, borderWidth: 1, borderColor: C.line, flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={{ fontWeight: '600' }}>{c.icon} {c.name}</Text><Text style={{ color: C.muted }}>›</Text>
            </TouchableOpacity>
          ))}
        </View>
      ))}
      <View style={{ height: 30 }} />
    </ScrollView>
  );
}

const SORTS = [['relevance', 'Relevance'], ['price_asc', 'Price ↑'], ['price_desc', 'Price ↓'], ['newest', 'Newest']];

/** Collection + search results (infinite "load more") */
export function ListingScreen({ route, navigation }) {
  const dispatch = useDispatch();
  const { slug, q } = route.params;
  const { cols } = useCols();
  const [sort, setSort] = useState('relevance');
  const [brand, setBrand] = useState(null);
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [busy, setBusy] = useState(true);
  const [err, setErr] = useState(null);

  useEffect(() => { setPage(1); setItems([]); }, [slug, q, sort, brand]);
  useEffect(() => {
    let live = true;
    setBusy(true);
    const url = slug ? `/collections/${slug}` : '/search';
    const params = { page, sort, limit: 12, ...(brand ? { brand } : {}), ...(q ? { q } : {}) };
    dispatch(fetchData({ key: 'rn-list', url, params })).then((r) => {
      if (!live) return;
      setBusy(false);
      if (r.error) return setErr(r.payload);
      setErr(null); setMeta(r.payload);
      setItems((prev) => (page === 1 ? r.payload.products : [...prev, ...r.payload.products]));
    });
    return () => { live = false; };
  }, [slug, q, sort, brand, page, dispatch]);

  const title = meta?.category?.name || (q ? `“${q}”` : '');
  useEffect(() => { if (title) navigation.setOptions({ title }); }, [title, navigation]);

  return (
    <FlatList
      style={{ backgroundColor: C.bg }}
      data={items}
      key={cols}
      numColumns={cols}
      keyExtractor={(p) => String(p.id)}
      columnWrapperStyle={{ justifyContent: 'space-between', paddingHorizontal: 12 }}
      renderItem={({ item }) => <ProductCard p={item} navigation={navigation} />}
      ListHeaderComponent={
        <View style={{ padding: 12, gap: 8 }}>
          <Text style={{ color: C.muted }}>{meta ? `${meta.total} products` : ''}</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
            {SORTS.map(([v, l]) => <Btn key={v} small kind={sort === v ? 'primary' : 'plain'} title={l} onPress={() => setSort(v)} />)}
          </ScrollView>
          {meta?.facets?.brands?.length > 0 && (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
              <Btn small kind={!brand ? 'dark' : 'plain'} title="All brands" onPress={() => setBrand(null)} />
              {meta.facets.brands.map((b) => <Btn key={b.slug} small kind={brand === b.slug ? 'dark' : 'plain'} title={`${b.name} (${b.count})`} onPress={() => setBrand(b.slug)} />)}
            </ScrollView>
          )}
          <ErrorText msg={err} />
        </View>
      }
      ListEmptyComponent={busy ? <Loader /> : <Empty title="No products found" />}
      ListFooterComponent={meta && items.length < meta.total ? <View style={{ padding: 16 }}><Btn kind="outline" title={busy ? 'Loading…' : 'Load more'} disabled={busy} onPress={() => setPage(page + 1)} /></View> : <View style={{ height: 20 }} />}
    />
  );
}
