import { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { api } from '../api';
import { useAuthStore } from '../authStore';
import { Button, EmptyState } from '../components/ui';
import { colors, formatCurrency } from '../theme';

export default function AccountScreen({ navigation }) {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const [orders, setOrders] = useState([]);

  useFocusEffect(
    useCallback(() => {
      if (!user) return;
      api.get('/orders').then((r) => setOrders(r.data.data || [])).catch(() => setOrders([]));
    }, [user])
  );

  if (!user) {
    return (
      <EmptyState
        testID="account-guest"
        title="Sign in to your account"
        subtitle="Track orders and save shipping addresses."
        actionLabel="Sign in"
        onAction={() => navigation.navigate('Login')}
      />
    );
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} testID="account-screen">
      <Text style={styles.title}>{user.name}</Text>
      <Text style={styles.email}>{user.email}</Text>
      <Button title="Sign out" variant="outline" testID="logout" onPress={logout} />
      <Text style={styles.section}>Orders</Text>
      {orders.length === 0 ? <Text style={styles.empty}>No orders yet.</Text> : null}
      {orders.map((order) => (
        <Pressable
          key={order.id}
          testID={`order-${order.orderNumber}`}
          style={styles.order}
          onPress={() => navigation.navigate('Order', { id: order.id })}
        >
          <View>
            <Text style={styles.orderNo}>{order.orderNumber}</Text>
            <Text style={styles.orderStatus}>{order.status}</Text>
          </View>
          <Text style={styles.orderTotal}>{formatCurrency(order.total)}</Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, gap: 10, paddingBottom: 32 },
  title: { fontSize: 26, fontWeight: '700', color: colors.ink },
  email: { color: colors.muted, marginBottom: 8 },
  section: { marginTop: 16, fontSize: 18, fontWeight: '700', color: colors.ink },
  empty: { color: colors.muted },
  order: {
    backgroundColor: '#fff',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  orderNo: { fontWeight: '700', color: colors.ink },
  orderStatus: { color: colors.muted, marginTop: 2 },
  orderTotal: { fontWeight: '700' },
});
