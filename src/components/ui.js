import {
  ActivityIndicator,
  Image,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { colors, formatCurrency } from '../theme';

export function Button({
  title,
  onPress,
  variant = 'primary',
  loading = false,
  disabled = false,
  testID,
  style,
}) {
  const isOutline = variant === 'outline';
  const isGhost = variant === 'ghost';
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={title}
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.button,
        isOutline && styles.buttonOutline,
        isGhost && styles.buttonGhost,
        (disabled || loading) && styles.buttonDisabled,
        pressed && styles.buttonPressed,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={isOutline || isGhost ? colors.brand : '#fff'} />
      ) : (
        <Text
          style={[
            styles.buttonText,
            (isOutline || isGhost) && styles.buttonTextDark,
          ]}
        >
          {title}
        </Text>
      )}
    </Pressable>
  );
}

export function Input({ label, testID, style, ...props }) {
  return (
    <View style={styles.inputWrap}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <TextInput
        testID={testID}
        placeholderTextColor={colors.subtle}
        style={[styles.input, style]}
        {...props}
      />
    </View>
  );
}

export function ProductCard({ product, onPress }) {
  return (
    <Pressable
      testID={`product-${product.slug}`}
      accessibilityRole="button"
      accessibilityLabel={product.name}
      onPress={onPress}
      style={styles.card}
    >
      <Image source={{ uri: product.images?.[0] }} style={styles.cardImage} />
      <View style={styles.cardBody}>
        <Text style={styles.cardTitle} numberOfLines={1}>
          {product.name}
        </Text>
        <Text style={styles.cardMeta} numberOfLines={1}>
          {product.category?.name || 'Product'}
        </Text>
        <View style={styles.priceRow}>
          <Text style={styles.price}>{formatCurrency(product.price)}</Text>
          {product.compareAtPrice ? (
            <Text style={styles.compare}>{formatCurrency(product.compareAtPrice)}</Text>
          ) : null}
        </View>
      </View>
    </Pressable>
  );
}

export function EmptyState({ title, subtitle, actionLabel, onAction, testID }) {
  return (
    <View style={styles.empty} testID={testID}>
      <Text style={styles.emptyTitle}>{title}</Text>
      {subtitle ? <Text style={styles.emptySub}>{subtitle}</Text> : null}
      {actionLabel ? <Button title={actionLabel} onPress={onAction} style={{ marginTop: 16 }} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: colors.brand,
    borderRadius: 14,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  buttonOutline: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: colors.line,
  },
  buttonGhost: {
    backgroundColor: 'transparent',
  },
  buttonDisabled: { opacity: 0.55 },
  buttonPressed: { opacity: 0.85 },
  buttonText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  buttonTextDark: { color: colors.ink },
  inputWrap: { gap: 6 },
  label: { color: colors.ink, fontWeight: '600', fontSize: 13 },
  input: {
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
    color: colors.ink,
    fontSize: 15,
  },
  card: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.line,
  },
  cardImage: { width: '100%', height: 130, backgroundColor: '#e2e8f0' },
  cardBody: { padding: 10, gap: 4 },
  cardTitle: { color: colors.ink, fontWeight: '700', fontSize: 14 },
  cardMeta: { color: colors.muted, fontSize: 12 },
  priceRow: { flexDirection: 'row', alignItems: 'baseline', gap: 6, marginTop: 2 },
  price: { color: colors.ink, fontWeight: '700' },
  compare: { color: colors.subtle, textDecorationLine: 'line-through', fontSize: 12 },
  empty: { padding: 28, alignItems: 'center' },
  emptyTitle: { color: colors.ink, fontSize: 18, fontWeight: '700', textAlign: 'center' },
  emptySub: { color: colors.muted, marginTop: 8, textAlign: 'center' },
});
