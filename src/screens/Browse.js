import React, { useEffect, useState } from 'react';
import { ScrollView, View, Text, TouchableOpacity, FlatList, TextInput, Image } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import { C, useCols } from '../theme';
import { useData } from '../store';
import { fetchData, checkPincode, setPincode } from '../store/slices';
import { Grid, Loader, ErrorText, Empty, Btn, Input, ProductCard, Img } from '../components/ui';

function PinBar() {
  const dispatch = useDispatch();
  const { pincode, service, pinError } = useSelector((s) => s.cart);
  const [pin, setPin] = useState(pincode);
  useEffect(() => setPin(pincode), [pincode]);
  return (
    <View style={{ paddingHorizontal: 14, paddingBottom: 6, backgroundColor: C.nav2 }}>
      <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
        <Text style={{ fontSize: 20 }}>📍</Text>
        <View style={{ flex: 1 }}>
          <TextInput testID="pincode-input" placeholderTextColor="#e3edf0" style={{ color: '#fff', paddingVertical: 0, fontSize: 16, fontWeight: '700' }}
            placeholder="Add your location" keyboardType="number-pad" maxLength={6} value={pin}
            onChangeText={(t) => { const v = t.replace(/\D/g, ''); setPin(v); if (v.length === 6) { dispatch(setPincode(v)); dispatch(checkPincode(v)); } }} />
          <Text style={{ color: service ? '#9be7ff' : '#cbd5da', fontSize: 12.5, marginTop: 2 }}>{service ? `Delivering to ${service.area} in ${service.eta_minutes} mins` : 'To see items in your area'}</Text>
        </View>
      </View>
      {pinError ? <Text style={{ color: '#ffb4b4', marginTop: 4 }}>{pinError}</Text> : null}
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
    <View style={{ backgroundColor: C.nav2, paddingTop: insets.top + 8, paddingHorizontal: 14 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 }}>
        <View style={{ backgroundColor: '#fff', borderRadius: 12, paddingHorizontal: 8, paddingVertical: 4 }}>
          <Image source={logo} style={{ width: 88, height: 28 }} resizeMode="contain" />
        </View>
        <View style={{ flex: 1 }} />
        <TouchableOpacity onPress={() => navigation.navigate('Account')} style={{ backgroundColor: '#fff', borderRadius: 12, paddingHorizontal: 14, height: 40, justifyContent: 'center' }}>
          <Text style={{ fontWeight: "700", color: "#080d0b" }}>👤</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => navigation.navigate('Cart')} style={{ backgroundColor: C.brand, borderRadius: 12, width: 44, height: 40, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ fontSize: 20, color: '#fff' }}>🛒</Text>
          {count > 0 && <Text style={{ position: 'absolute', right: -6, top: -6, backgroundColor: '#fff', color: C.brandDark, fontSize: 11, fontWeight: '800', minWidth: 18, textAlign: 'center', borderRadius: 9, overflow: 'hidden' }}>{count}</Text>}
        </TouchableOpacity>
      </View>
      <PinBar />
      <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: '#f1f4f5', borderRadius: 12, paddingHorizontal: 12, marginBottom: 12 }}>
        <Text style={{ fontSize: 16, color: '#6b7479' }}>🔍</Text>
        <TextInput testID="search-input" style={{ flex: 1, paddingHorizontal: 10, paddingVertical: 12, fontSize: 16, color: C.ink }} placeholder='Search for "cement"' placeholderTextColor="#8a979d" value={q} onChangeText={setQ} onSubmitEditing={go} returnKeyType="search" />
      </View>
    </View>
  );
};

export function HomeScreen({ navigation }) {
  const { width } = useCols();
  const { data, loading, error } = useData('home', '/home');
  if (loading && !data) return <Loader />;
  if (error) return <ErrorText msg={error} />;
  const hero = data.hero[0];
  const subcats = data.categories.flatMap((g) => g.children);
  const ccols = width >= 1000 ? 7 : width >= 720 ? 5 : 3;
  return (
    <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={{ paddingBottom: 30 }}>
      <SearchBar navigation={navigation} />
      {hero && (
        <View style={{ backgroundColor: C.brand, marginHorizontal: 14, marginTop: 16, borderRadius: 24, padding: 22 }}>
          <Text style={{ color: '#fff', fontSize: 26, fontWeight: '800' }}>{hero.title}</Text>
          <Text style={{ color: '#eafafd', marginVertical: 8, fontSize: 15 }}>{hero.subtitle}</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Collection', { slug: hero.link.split('/').pop() })} style={{ alignSelf: 'flex-start', backgroundColor: '#fff', borderRadius: 99, paddingHorizontal: 22, paddingVertical: 11, marginTop: 4 }}>
            <Text style={{ color: C.brandDark, fontWeight: '800' }}>{hero.cta_label}</Text>
          </TouchableOpacity>
        </View>
      )}
      <Text style={{ fontSize: 22, fontWeight: '800', marginHorizontal: 14, marginTop: 22, marginBottom: 12, color: C.ink }}>Shop by category</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 14, justifyContent: 'space-between' }}>
        {subcats.map((c) => (
          <TouchableOpacity key={c.id} testID={`cat-${c.slug}`} onPress={() => navigation.navigate('Collection', { slug: c.slug })} style={{ width: `${100 / ccols - 2}%`, marginBottom: 14, alignItems: 'center' }}>
            <View style={{ width: '100%', aspectRatio: 1, backgroundColor: '#fff', borderRadius: 16, borderWidth: 1, borderColor: C.line, padding: 8, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
              {c.image_url ? <Img src={c.image_url} alt={c.name} seed={c.id} /> : <Text style={{ fontSize: 34 }}>{c.icon}</Text>}
            </View>
            <Text numberOfLines={2} style={{ fontSize: 12.5, textAlign: 'center', fontWeight: '500', marginTop: 6, color: C.ink }}>{c.name}</Text>
          </TouchableOpacity>
        ))}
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
        <View key={t.id} style={{ backgroundColor: '#fff', marginHorizontal: 12, marginBottom: 8, padding: 16, borderRadius: 16, borderWidth: 1, borderColor: C.line }}>
          <Text>“{t.quote}”</Text><Text style={{ fontWeight: '700', marginTop: 6 }}>{t.name}</Text><Text style={{ color: C.muted, fontSize: 12 }}>{t.role}</Text>
        </View>
      ))}
    </ScrollView>
  );
}

export function CategoriesScreen({ navigation }) {
  const { data, loading } = useData('categories', '/categories');
  const { width } = useCols();
  const ccols = width >= 1000 ? 7 : width >= 720 ? 5 : 3;
  if (loading && !data) return <Loader />;
  return (
    <ScrollView style={{ backgroundColor: C.bg }}>
      {data.filter((g) => g.children.length).map((g) => (
        <View key={g.id} style={{ marginHorizontal: 14, marginTop: 18 }}>
          <Text style={{ fontWeight: '800', fontSize: 20, marginBottom: 12, color: C.ink }}>{g.name}</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
            {g.children.map((c) => (
              <TouchableOpacity key={c.id} testID={`cat-${c.slug}`} onPress={() => navigation.navigate('Collection', { slug: c.slug })} style={{ width: `${100 / ccols - 2}%`, marginBottom: 14, alignItems: 'center' }}>
                <View style={{ width: '100%', aspectRatio: 1, backgroundColor: '#fff', borderRadius: 16, borderWidth: 1, borderColor: C.line, padding: 8, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                  {c.image_url ? <Img src={c.image_url} alt={c.name} seed={c.id} /> : <Text style={{ fontSize: 34 }}>{c.icon}</Text>}
                </View>
                <Text numberOfLines={2} style={{ fontSize: 12.5, textAlign: 'center', fontWeight: '500', marginTop: 6, color: C.ink }}>{c.name}</Text>
              </TouchableOpacity>
            ))}
          </View>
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
