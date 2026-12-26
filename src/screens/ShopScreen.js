import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { api } from '../api';
import { ProductCard } from '../components/ui';
import { colors } from '../theme';

const SORTS = [
  { id: 'newest', label: 'Newest' },
  { id: 'price_asc', label: 'Price ↑' },
  { id: 'price_desc', label: 'Price ↓' },
];

export default function ShopScreen({ navigation, route }) {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState(route.params?.category || '');
  const [sort, setSort] = useState(route.params?.sort || 'newest');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (route.params?.category != null) setCategory(route.params.category);
    if (route.params?.sort) setSort(route.params.sort);
  }, [route.params]);

  useEffect(() => {
    api.get('/categories').then((r) => setCategories(r.data.data || []));
  }, []);

  useEffect(() => {
    setLoading(true);
    api
      .get('/products', {
        params: {
          page: 1,
          limit: 24,
          sort,
          category: category || undefined,
          search: search || undefined,
        },
      })
      .then((r) => setProducts(r.data.data || []))
      .finally(() => setLoading(false));
  }, [category, sort, search]);

  return (
    <View style={styles.screen} testID="shop-screen">
      <TextInput
        testID="shop-search"
        value={search}
        onChangeText={setSearch}
        placeholder="Search products"
        placeholderTextColor={colors.subtle}
        style={styles.search}
      />
      <View style={styles.row}>
        <Pressable
          testID="filter-all"
          onPress={() => setCategory('')}
          style={[styles.chip, !category && styles.chipActive]}
        >
          <Text style={[styles.chipText, !category && styles.chipTextActive]}>All</Text>
        </Pressable>
        {categories.map((cat) => (
          <Pressable
            key={cat.id}
            testID={`filter-${cat.slug}`}
            onPress={() => setCategory(cat.slug)}
            style={[styles.chip, category === cat.slug && styles.chipActive]}
          >
            <Text style={[styles.chipText, category === cat.slug && styles.chipTextActive]}>
              {cat.name}
            </Text>
          </Pressable>
        ))}
      </View>
      <View style={styles.row}>
        {SORTS.map((item) => (
          <Pressable
            key={item.id}
            testID={`sort-${item.id}`}
            onPress={() => setSort(item.id)}
            style={[styles.chip, sort === item.id && styles.chipActive]}
          >
            <Text style={[styles.chipText, sort === item.id && styles.chipTextActive]}>
              {item.label}
            </Text>
          </Pressable>
        ))}
      </View>
      {loading ? (
        <ActivityIndicator color={colors.brand} style={{ marginTop: 24 }} />
      ) : (
        <FlatList
          data={products}
          keyExtractor={(item) => item.id}
          numColumns={2}
          columnWrapperStyle={styles.grid}
          contentContainerStyle={{ paddingBottom: 24 }}
          renderItem={({ item }) => (
            <View style={styles.item}>
              <ProductCard
                product={item}
                onPress={() => navigation.navigate('Product', { slug: item.slug })}
              />
            </View>
          )}
          ListEmptyComponent={<Text style={styles.empty}>No products found.</Text>}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg, padding: 16 },
  search: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 12,
    color: colors.ink,
  },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 10 },
  chip: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  chipActive: { backgroundColor: colors.brand, borderColor: colors.brand },
  chipText: { color: colors.ink, fontWeight: '600', fontSize: 12 },
  chipTextActive: { color: '#fff' },
  grid: { gap: 12 },
  item: { flex: 1, marginBottom: 12 },
  empty: { textAlign: 'center', color: colors.muted, marginTop: 32 },
});
