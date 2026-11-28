import React, { useEffect, useState } from 'react';
import { ScrollView, View, Text, TouchableOpacity, FlatList, TextInput } from 'react-native';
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
    <View style={{ paddingHorizontal: 12, paddingTop: 8 }}>
      <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
        <Text style={{ fontSize: 18 }}>📍</Text>
        <TextInput testID="pincode-input" style={{ flex: 1, borderWidth: 1, borderColor: C.line, borderRadius: 10, backgroundColor: '#fff', paddingHorizontal: 12, paddingVertical: 8 }}
          placeholder="Enter delivery pincode" keyboardType="number-pad" maxLength={6} value={pin}
          onChangeText={(t) => { const v = t.replace(/\D/g, ''); setPin(v); if (v.length === 6) { dispatch(setPincode(v)); dispatch(checkPincode(v)); } }} />
      </View>
      {service && <Text style={{ color: C.ok, marginTop: 4, fontWeight: '600' }}>Delivering to {service.area} in {service.eta_minutes} mins ⚡</Text>}
      {pinError ? <Text style={{ color: C.red, marginTop: 4 }}>{pinError}</Text> : null}
    </View>
  );
}

const SearchBar = ({ navigation }) => {
  const [q, setQ] = useState('');
  const go = () => q.trim() && navigation.navigate('Search', { q: q.trim() });
  return (
    <View style={{ flexDirection: 'row', gap: 8, padding: 12 }}>
      <Input testID="search-input" style={{ flex: 1 }} placeholder="Search for Cement, Plywood, Fevicol…" value={q} onChangeText={setQ} onSubmitEditing={go} returnKeyType="search" />
      <Btn title="🔍" onPress={go} style={{ paddingHorizontal: 14 }} />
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
      <View style={{ backgroundColor: C.ink, padding: 6 }}><Text style={{ color: '#fff', textAlign: 'center', fontSize: 12 }}>⚡ Construction materials delivered in 60 minutes</Text></View>
      <PinBar />
      <SearchBar navigation={navigation} />
      {hero && (
        <View style={{ backgroundColor: hero.bg_color, borderRadius: 16, margin: 12, padding: 20 }}>
          <Text style={{ color: '#fff', fontSize: 26, fontWeight: '800' }}>{hero.title}</Text>
          <Text style={{ color: '#fff', marginVertical: 8 }}>{hero.subtitle}</Text>
          <Btn kind="dark" title={hero.cta_label} style={{ alignSelf: 'flex-start' }} onPress={() => navigation.navigate('Collection', { slug: hero.link.split('/').pop() })} />
        </View>
      )}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 12, gap: 8 }}>
        {subcats.map((c) => (
          <TouchableOpacity key={c.id} testID={`cat-${c.slug}`} onPress={() => navigation.navigate('Collection', { slug: c.slug })}
            style={{ width: 96, backgroundColor: '#fff', borderRadius: 12, borderWidth: 1, borderColor: C.line, padding: 8, alignItems: 'center' }}>
            <Text style={{ fontSize: 26 }}>{c.icon}</Text><Text numberOfLines={2} style={{ fontSize: 11, textAlign: 'center', fontWeight: '600' }}>{c.name}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
      <Text style={{ fontSize: 20, fontWeight: '800', margin: 12, marginBottom: 2 }}>Deals Of The Week</Text>
      <Text style={{ color: C.muted, marginHorizontal: 12, marginBottom: 8 }}>{data.deals.length} products at our lowest ever price</Text>
      <Grid items={data.deals} navigation={navigation} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, padding: 12 }}>
        {data.tiles.map((t) => (
          <TouchableOpacity key={t.id} onPress={() => navigation.navigate('Collection', { slug: t.link.split('/').pop() })} style={{ width: '48%', backgroundColor: t.bg_color, borderRadius: 14, padding: 14, minHeight: 110, justifyContent: 'flex-end' }}>
            <Text style={{ fontSize: 11, color: '#0008', fontWeight: '600' }}>{t.subtitle}</Text><Text style={{ fontWeight: '800', fontSize: 15 }}>{t.title}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <Text style={{ fontSize: 20, fontWeight: '800', margin: 12 }}>Customers love Bright Look Homes</Text>
      {data.testimonials.map((t) => (
        <View key={t.id} style={{ backgroundColor: '#fff', marginHorizontal: 12, marginBottom: 8, padding: 14, borderRadius: 12 }}>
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
            <TouchableOpacity key={c.id} testID={`cat-${c.slug}`} onPress={() => navigation.navigate('Collection', { slug: c.slug })} style={{ backgroundColor: '#fff', padding: 14, borderRadius: 10, marginBottom: 6, borderWidth: 1, borderColor: C.line, flexDirection: 'row', justifyContent: 'space-between' }}>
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
