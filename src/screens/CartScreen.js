import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useCartStore } from '../cartStore';
import { useAuthStore } from '../authStore';
import { Button, EmptyState } from '../components/ui';
import { colors, formatCurrency } from '../theme';

export default function CartScreen({ navigation }) {
  const cart = useCartStore((s) => s.cart);
  const updateItem = useCartStore((s) => s.updateItem);
  const removeItem = useCartStore((s) => s.removeItem);
  const user = useAuthStore((s) => s.user);
  const items = cart?.items || [];

  if (!items.length) {
    return (
      <EmptyState
        testID="cart-empty"
        title="Your cart is empty"
        subtitle="Browse products and add something you like."
        actionLabel="Shop now"
        onAction={() => navigation.navigate('Shop')}
      />
    );
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} testID="cart-screen">
      {items.map((item) => (
        <View key={item.id} style={styles.row} testID={`cart-item-${item.product.slug}`}>
          <Image source={{ uri: item.product.images?.[0] }} style={styles.image} />
          <View style={styles.info}>
            <Text style={styles.name}>{item.product.name}</Text>
            <Text style={styles.price}>{formatCurrency(item.lineTotal)}</Text>
            <View style={styles.qtyRow}>
              <Button
                title="-"
                variant="outline"
                testID={`cart-minus-${item.id}`}
                style={styles.qtyBtn}
                onPress={() => updateItem(item.id, Math.max(0, item.quantity - 1))}
              />
              <Text style={styles.qty}>{item.quantity}</Text>
              <Button
                title="+"
                variant="outline"
                testID={`cart-plus-${item.id}`}
                style={styles.qtyBtn}
                onPress={() => updateItem(item.id, item.quantity + 1)}
              />
              <Button
                title="Remove"
                variant="ghost"
                testID={`cart-remove-${item.id}`}
                onPress={() => removeItem(item.id)}
              />
            </View>
          </View>
        </View>
      ))}
      <View style={styles.summary}>
        <Text style={styles.totalLabel}>Subtotal</Text>
        <Text testID="cart-subtotal" style={styles.total}>
          {formatCurrency(cart.subtotal)}
        </Text>
      </View>
      <Button
        title={user ? 'Checkout' : 'Sign in to checkout'}
        testID="cart-checkout"
        onPress={() => navigation.navigate(user ? 'Checkout' : 'Login', { from: 'Checkout' })}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, gap: 12, paddingBottom: 32 },
  row: {
    flexDirection: 'row',
    gap: 12,
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 10,
    borderWidth: 1,
    borderColor: colors.line,
  },
  image: { width: 84, height: 84, borderRadius: 12, backgroundColor: '#e2e8f0' },
  info: { flex: 1, gap: 4 },
  name: { fontWeight: '700', color: colors.ink },
  price: { color: colors.muted },
  qtyRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 },
  qtyBtn: { width: 40, minHeight: 36 },
  qty: { fontWeight: '700', minWidth: 18, textAlign: 'center' },
  summary: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
  totalLabel: { fontSize: 16, color: colors.muted },
  total: { fontSize: 18, fontWeight: '700', color: colors.ink },
});
