import { useEffect, useState } from 'react';
import { ActivityIndicator, Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { api } from '../api';
import { useCartStore } from '../cartStore';
import { Button } from '../components/ui';
import { apiError, colors, formatCurrency } from '../theme';

export default function ProductScreen({ route, navigation }) {
  const { slug } = route.params;
  const addItem = useCartStore((s) => s.addItem);
  const [product, setProduct] = useState(null);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    setLoading(true);
    api
      .get(`/products/${slug}`)
      .then((r) => setProduct(r.data.data))
      .catch((err) => setMessage(apiError(err, 'Product not found')))
      .finally(() => setLoading(false));
  }, [slug]);

  const addToCart = async () => {
    setSaving(true);
    setMessage('');
    try {
      await addItem(product.id, qty);
      setMessage('Added to cart');
    } catch (err) {
      setMessage(apiError(err, 'Could not add to cart'));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.brand} />
      </View>
    );
  }

  if (!product) {
    return (
      <View style={styles.center}>
        <Text>{message || 'Product not found'}</Text>
      </View>
    );
  }

  const inStock = product.stockQuantity > 0;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} testID="product-screen">
      <Image source={{ uri: product.images?.[0] }} style={styles.image} />
      <Text style={styles.category}>{product.category?.name}</Text>
      <Text style={styles.name}>{product.name}</Text>
      <View style={styles.priceRow}>
        <Text style={styles.price}>{formatCurrency(product.price)}</Text>
        {product.compareAtPrice ? (
          <Text style={styles.compare}>{formatCurrency(product.compareAtPrice)}</Text>
        ) : null}
      </View>
      <Text style={styles.stock}>{inStock ? `${product.stockQuantity} in stock` : 'Out of stock'}</Text>
      <Text style={styles.desc}>{product.description}</Text>
      <View style={styles.qtyRow}>
        <Button title="-" variant="outline" testID="qty-minus" onPress={() => setQty((n) => Math.max(1, n - 1))} style={styles.qtyBtn} />
        <Text testID="qty-value" style={styles.qty}>
          {qty}
        </Text>
        <Button title="+" variant="outline" testID="qty-plus" onPress={() => setQty((n) => n + 1)} style={styles.qtyBtn} />
      </View>
      <Button
        title={inStock ? 'Add to cart' : 'Out of stock'}
        testID="add-to-cart"
        disabled={!inStock}
        loading={saving}
        onPress={addToCart}
      />
      {message ? (
        <Text testID="product-message" style={styles.message}>
          {message}
        </Text>
      ) : null}
      {message === 'Added to cart' ? (
        <Button
          title="View cart"
          variant="outline"
          testID="view-cart"
          onPress={() => navigation.navigate('Main', { screen: 'Cart' })}
        />
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, gap: 10, paddingBottom: 32 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  image: { width: '100%', height: 280, borderRadius: 18, backgroundColor: '#e2e8f0' },
  category: { color: colors.brand, fontWeight: '700' },
  name: { fontSize: 26, fontWeight: '700', color: colors.ink },
  priceRow: { flexDirection: 'row', gap: 8, alignItems: 'baseline' },
  price: { fontSize: 22, fontWeight: '700', color: colors.ink },
  compare: { color: colors.subtle, textDecorationLine: 'line-through' },
  stock: { color: colors.muted },
  desc: { color: colors.ink, lineHeight: 22 },
  qtyRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginVertical: 8 },
  qtyBtn: { width: 48 },
  qty: { fontSize: 18, fontWeight: '700', minWidth: 24, textAlign: 'center' },
  message: { color: colors.brandDark, fontWeight: '600' },
});
