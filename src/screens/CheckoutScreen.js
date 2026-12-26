import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { api } from '../api';
import { useAuthStore } from '../authStore';
import { useCartStore } from '../cartStore';
import { Button, Input } from '../components/ui';
import { apiError, colors, formatCurrency } from '../theme';

const emptyAddress = {
  fullName: '',
  phone: '',
  line1: '',
  line2: '',
  city: '',
  state: '',
  postalCode: '',
  country: 'US',
};

export default function CheckoutScreen({ navigation }) {
  const user = useAuthStore((s) => s.user);
  const cart = useCartStore((s) => s.cart);
  const guestId = useCartStore((s) => s.guestId);
  const fetchCart = useCartStore((s) => s.fetchCart);
  const [addresses, setAddresses] = useState([]);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState(emptyAddress);
  const [coupon, setCoupon] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) {
      navigation.replace('Login', { from: 'Checkout' });
      return;
    }
    api.get('/addresses').then((r) => {
      const list = r.data.data || [];
      setAddresses(list);
      const def = list.find((a) => a.isDefault) || list[0];
      if (def) setSelected(def.id);
    });
  }, [user, navigation]);

  const saveAddress = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.post('/addresses', { ...form, type: 'SHIPPING', isDefault: true });
      setAddresses((prev) => [data.data, ...prev]);
      setSelected(data.data.id);
    } catch (err) {
      setError(apiError(err, 'Could not save address'));
    } finally {
      setLoading(false);
    }
  };

  const placeOrder = async () => {
    if (!selected) {
      setError('Add a shipping address first');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const { data } = await api.post('/orders', {
        shippingAddressId: selected,
        couponCode: coupon || undefined,
        guestId: guestId || undefined,
      });
      await fetchCart();
      let paymentNote = 'Order placed. Complete card payment if prompted.';
      try {
        await api.post('/payments/create-intent', { orderId: data.data.id });
        paymentNote = 'Order placed. Card payment is ready on the website checkout if needed.';
      } catch (payErr) {
        paymentNote = apiError(payErr, 'Order placed. Payment is pending.');
      }
      navigation.replace('Order', { id: data.data.id, paymentNote });
    } catch (err) {
      setError(apiError(err, 'Checkout failed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} testID="checkout-screen">
      <Text style={styles.title}>Checkout</Text>
      {(cart?.items || []).map((item) => (
        <View key={item.id} style={styles.line}>
          <Text style={styles.lineName}>
            {item.product.name} × {item.quantity}
          </Text>
          <Text>{formatCurrency(item.lineTotal)}</Text>
        </View>
      ))}
      <Text style={styles.total}>Subtotal {formatCurrency(cart?.subtotal)}</Text>

      {addresses.map((address) => (
        <Pressable
          key={address.id}
          testID={`address-${address.id}`}
          onPress={() => setSelected(address.id)}
          style={[styles.address, selected === address.id && styles.addressActive]}
        >
          <Text style={styles.addressName}>{address.fullName}</Text>
          <Text style={styles.addressLine}>
            {address.line1}, {address.city}
          </Text>
        </Pressable>
      ))}

      <Text style={styles.section}>Shipping address</Text>
      <Input label="Full name" testID="ship-name" value={form.fullName} onChangeText={(v) => setForm({ ...form, fullName: v })} />
      <Input label="Phone" testID="ship-phone" value={form.phone} onChangeText={(v) => setForm({ ...form, phone: v })} />
      <Input label="Address" testID="ship-line1" value={form.line1} onChangeText={(v) => setForm({ ...form, line1: v })} />
      <Input label="City" testID="ship-city" value={form.city} onChangeText={(v) => setForm({ ...form, city: v })} />
      <Input label="State" testID="ship-state" value={form.state} onChangeText={(v) => setForm({ ...form, state: v })} />
      <Input label="Postal code" testID="ship-postal" value={form.postalCode} onChangeText={(v) => setForm({ ...form, postalCode: v })} />
      <Button title="Save address" variant="outline" testID="save-address" loading={loading} onPress={saveAddress} />
      <Input label="Promo code" testID="coupon" value={coupon} onChangeText={setCoupon} />
      {error ? (
        <Text testID="checkout-error" style={styles.error}>
          {error}
        </Text>
      ) : null}
      <Button title="Place order" testID="place-order" loading={loading} onPress={placeOrder} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, gap: 10, paddingBottom: 36 },
  title: { fontSize: 26, fontWeight: '700', color: colors.ink },
  line: { flexDirection: 'row', justifyContent: 'space-between' },
  lineName: { color: colors.ink, flex: 1, paddingRight: 8 },
  total: { fontWeight: '700', marginBottom: 8 },
  section: { marginTop: 8, fontWeight: '700', color: colors.ink },
  address: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 12,
    padding: 12,
  },
  addressActive: { borderColor: colors.brand, backgroundColor: colors.brandSoft },
  addressName: { fontWeight: '700', color: colors.ink },
  addressLine: { color: colors.muted, marginTop: 2 },
  error: { color: colors.danger },
});
