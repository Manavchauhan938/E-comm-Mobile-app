import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { api } from '../api';
import { Button } from '../components/ui';
import { apiError, colors, formatCurrency } from '../theme';

export default function OrderScreen({ route, navigation }) {
  const { id, paymentNote } = route.params;
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get(`/orders/${id}`)
      .then((r) => setOrder(r.data.data))
      .catch((err) => setError(apiError(err, 'Could not load order')));
  }, [id]);

  if (!order && !error) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.brand} />
      </View>
    );
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} testID="order-screen">
      <Text style={styles.title}>Order {order?.orderNumber || ''}</Text>
      {paymentNote ? <Text style={styles.note}>{paymentNote}</Text> : null}
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {order ? (
        <>
          <Text style={styles.status}>Status: {order.status}</Text>
          <Text style={styles.total}>Total {formatCurrency(order.total)}</Text>
          {(order.items || []).map((item) => (
            <View key={item.id} style={styles.line}>
              <Text>
                {item.productName} × {item.quantity}
              </Text>
              <Text>{formatCurrency(item.lineTotal)}</Text>
            </View>
          ))}
        </>
      ) : null}
      <Button title="Continue shopping" testID="order-continue" onPress={() => navigation.navigate('Main')} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, gap: 10 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 24, fontWeight: '700', color: colors.ink },
  note: { color: colors.brandDark },
  status: { color: colors.muted },
  total: { fontWeight: '700', fontSize: 18 },
  line: { flexDirection: 'row', justifyContent: 'space-between' },
  error: { color: colors.danger },
});
