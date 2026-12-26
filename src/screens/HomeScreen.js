import { useEffect, useState } from 'react';
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  View,
  Pressable,
  ActivityIndicator,
} from 'react-native';
import { api } from '../api';
import { ProductCard, Button } from '../components/ui';
import { colors } from '../theme';

export default function HomeScreen({ navigation }) {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([
      api.get('/products', { params: { limit: 4, sort: 'newest' } }),
      api.get('/categories'),
    ])
      .then(([p, c]) => {
        setProducts(p.data.data || []);
        setCategories((c.data.data || []).filter((x) => !x.parentId));
      })
      .catch((err) => setError(err.message || 'Could not load store'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} testID="home-screen">
      <Text style={styles.kicker}>E-COMM</Text>
      <Text style={styles.title}>Commerce that feels effortless</Text>
      <Text style={styles.subtitle}>
        Shop the same catalog as the E-Comm website, with fast checkout and clear pricing.
      </Text>
      <View style={styles.actions}>
        <Button title="Shop now" testID="home-shop-now" onPress={() => navigation.navigate('Shop')} />
        <Button
          title="New arrivals"
          variant="outline"
          testID="home-new-arrivals"
          onPress={() => navigation.navigate('Shop', { sort: 'newest' })}
        />
      </View>
      <Image
        source={{ uri: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1200&q=80' }}
        style={styles.hero}
      />

      <Text style={styles.section}>Categories</Text>
      <View style={styles.chips}>
        {categories.map((cat) => (
          <Pressable
            key={cat.id}
            testID={`category-${cat.slug}`}
            style={styles.chip}
            onPress={() => navigation.navigate('Shop', { category: cat.slug })}
          >
            <Text style={styles.chipText}>{cat.name}</Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.section}>Featured products</Text>
      {loading ? <ActivityIndicator color={colors.brand} /> : null}
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <View style={styles.grid}>
        {products.map((product) => (
          <View key={product.id} style={styles.gridItem}>
            <ProductCard
              product={product}
              onPress={() => navigation.navigate('Product', { slug: product.slug })}
            />
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, paddingBottom: 32 },
  kicker: { color: colors.brand, fontWeight: '700', letterSpacing: 2, fontSize: 12 },
  title: { marginTop: 8, fontSize: 30, fontWeight: '700', color: colors.ink },
  subtitle: { marginTop: 8, color: colors.muted, fontSize: 15, lineHeight: 22 },
  actions: { marginTop: 16, gap: 10 },
  hero: { marginTop: 18, width: '100%', height: 200, borderRadius: 18, backgroundColor: '#e2e8f0' },
  section: { marginTop: 24, marginBottom: 12, fontSize: 18, fontWeight: '700', color: colors.ink },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    backgroundColor: colors.brandSoft,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
  },
  chipText: { color: colors.brandDark, fontWeight: '600' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  gridItem: { width: '48%' },
  error: { color: colors.danger, marginBottom: 12 },
});
