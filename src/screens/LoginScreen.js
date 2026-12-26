import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useAuthStore } from '../authStore';
import { useCartStore } from '../cartStore';
import { Button, Input } from '../components/ui';
import { apiError, colors } from '../theme';

export default function LoginScreen({ navigation, route }) {
  const login = useAuthStore((s) => s.login);
  const fetchCart = useCartStore((s) => s.fetchCart);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const onSubmit = async () => {
    setLoading(true);
    setError('');
    try {
      await login(email.trim(), password);
      await fetchCart();
      const dest = route.params?.from;
      if (dest) navigation.replace(dest);
      else navigation.goBack();
    } catch (err) {
      setError(apiError(err, 'Login failed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.screen} testID="login-screen">
      <Text style={styles.title}>Sign in</Text>
      <Input
        label="Email"
        testID="login-email"
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
      />
      <Input
        label="Password"
        testID="login-password"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />
      {error ? (
        <Text testID="login-error" style={styles.error}>
          {error}
        </Text>
      ) : null}
      <Button title="Sign in" testID="login-submit" loading={loading} onPress={onSubmit} />
      <Pressable testID="go-register" onPress={() => navigation.navigate('Register')}>
        <Text style={styles.link}>Create an account</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg, padding: 16, gap: 12 },
  title: { fontSize: 26, fontWeight: '700', color: colors.ink, marginBottom: 8 },
  error: { color: colors.danger },
  link: { color: colors.brand, fontWeight: '700', textAlign: 'center', marginTop: 8 },
});
