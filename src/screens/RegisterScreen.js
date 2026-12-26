import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useAuthStore } from '../authStore';
import { useCartStore } from '../cartStore';
import { Button, Input } from '../components/ui';
import { apiError, colors } from '../theme';

export default function RegisterScreen({ navigation }) {
  const register = useAuthStore((s) => s.register);
  const fetchCart = useCartStore((s) => s.fetchCart);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const onSubmit = async () => {
    setLoading(true);
    setError('');
    try {
      await register({ name: name.trim(), email: email.trim(), password });
      await fetchCart();
      navigation.navigate('Main');
    } catch (err) {
      setError(apiError(err, 'Registration failed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.screen} testID="register-screen">
      <Text style={styles.title}>Create account</Text>
      <Input label="Name" testID="register-name" value={name} onChangeText={setName} />
      <Input
        label="Email"
        testID="register-email"
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
      />
      <Input
        label="Password"
        testID="register-password"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />
      <Text style={styles.hint}>Use 8+ characters with upper, lower, and a number.</Text>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <Button title="Create account" testID="register-submit" loading={loading} onPress={onSubmit} />
      <Pressable onPress={() => navigation.navigate('Login')}>
        <Text style={styles.link}>Already have an account? Sign in</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg, padding: 16, gap: 12 },
  title: { fontSize: 26, fontWeight: '700', color: colors.ink, marginBottom: 8 },
  hint: { color: colors.muted, fontSize: 12 },
  error: { color: colors.danger },
  link: { color: colors.brand, fontWeight: '700', textAlign: 'center', marginTop: 8 },
});
