import React, { useState } from 'react';
import { ScrollView, View, Text, TouchableOpacity } from 'react-native';
import { useDispatch } from 'react-redux';
import { C, inr } from '../theme';
import { useData } from '../store';
import { saveData } from '../store/slices';
import { Btn, Card, Input, Loader, ErrorText } from '../components/ui';

export function PageScreen({ route, navigation }) {
  const { slug } = route.params;
  const { data, loading, error } = useData('page', `/pages/${slug}`);
  React.useEffect(() => { if (data?.slug === slug) navigation.setOptions({ title: data.title }); }, [data, slug, navigation]);
  if (error) return <ErrorText msg={error} />;
  if (loading || !data || data.slug !== slug) return <Loader />;
  return <ScrollView style={{ backgroundColor: C.bg }}><Card><Text style={{ fontSize: 20, fontWeight: '800', marginBottom: 8 }}>{data.title}</Text><Text style={{ lineHeight: 22 }}>{data.body}</Text></Card></ScrollView>;
}

export function FaqScreen() {
  const { data, loading } = useData('faqs', '/faqs');
  const [open, setOpen] = useState(null);
  if (loading && !data) return <Loader />;
  return (
    <ScrollView style={{ backgroundColor: C.bg }}>
      {data.map((f) => (
        <TouchableOpacity key={f.id} onPress={() => setOpen(open === f.id ? null : f.id)}>
          <Card><Text style={{ fontWeight: '700' }}>{open === f.id ? '▾' : '▸'} {f.question}</Text>{open === f.id ? <Text style={{ marginTop: 6, color: C.muted }}>{f.answer}</Text> : null}</Card>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}

export function CalculatorScreen() {
  const dispatch = useDispatch();
  const [area, setArea] = useState('1200');
  const [unit, setUnit] = useState('sqft');
  const [res, setRes] = useState(null);
  const [err, setErr] = useState(null);
  const calc = async () => {
    const r = await dispatch(saveData({ url: '/calculator/estimate', body: { state: 'Telangana', city: 'Nizamabad', area, unit } }));
    if (r.error) { setErr(r.payload); setRes(null); } else { setErr(null); setRes(r.payload); }
  };
  return (
    <ScrollView style={{ backgroundColor: C.bg }} keyboardShouldPersistTaps="handled">
      <Card style={{ gap: 8 }}>
        <Text style={{ fontWeight: '800', fontSize: 18 }}>Home Construction Cost Calculator</Text>
        <Text style={{ color: C.muted }}>Nizamabad, Telangana</Text>
        <Input keyboardType="number-pad" value={area} onChangeText={setArea} placeholder="Plot area" />
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Btn small kind={unit === 'sqft' ? 'primary' : 'plain'} title="Sq.Feet" onPress={() => setUnit('sqft')} />
          <Btn small kind={unit === 'sqm' ? 'primary' : 'plain'} title="Sq.Meter" onPress={() => setUnit('sqm')} />
        </View>
        <ErrorText msg={err} />
        <Btn title="Calc" onPress={calc} />
      </Card>
      {res && (
        <Card>
          <Text style={{ fontWeight: '800', marginBottom: 6 }}>Estimate for {res.built_up_sqft} sq ft</Text>
          {res.items.map((i) => (
            <View key={i.item} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 3 }}><Text style={{ textTransform: 'capitalize' }}>{i.item.replace(/_/g, ' ')}</Text><Text>{inr(i.amount)}</Text></View>
          ))}
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', borderTopWidth: 1, borderColor: C.line, paddingTop: 6, marginTop: 4 }}><Text style={{ fontWeight: '800' }}>Total</Text><Text style={{ fontWeight: '800' }}>{inr(res.total)}</Text></View>
        </Card>
      )}
    </ScrollView>
  );
}
