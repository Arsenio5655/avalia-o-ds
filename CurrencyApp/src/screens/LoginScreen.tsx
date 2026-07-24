import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, ScrollView, ActivityIndicator, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { login, register } from '../services/authService';
import { colors, spacing, radius, fontSizes } from '../theme';

type Mode = 'login' | 'register';

interface Props {
  onLogin: () => void;
}

export default function LoginScreen({ onLogin }: Props) {
  const [mode, setMode]         = useState<Mode>('login');
  const [name, setName]         = useState('');
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading]   = useState(false);

  const handleSubmit = async (): Promise<void> => {
    setLoading(true);
    try {
      mode === 'login'
        ? await login(email.trim(), password)
        : await register(name.trim(), email.trim(), password);
      onLogin();
    } catch (e) {
      Alert.alert('Ops!', (e as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const toggleMode = (): void => {
    setMode((p) => (p === 'login' ? 'register' : 'login'));
    setName(''); setEmail(''); setPassword('');
  };

  return (
    <View style={styles.root}>
      <LinearGradient
        colors={['#00C89610', '#0A0A14', '#0A0A14']}
        style={StyleSheet.absoluteFill}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 0.4 }}
      />
      <SafeAreaView style={styles.safe}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.flex}
        >
          <ScrollView
            contentContainerStyle={styles.scroll}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {/* Logo */}
            <View style={styles.logoArea}>
              <View style={styles.logoRing}>
                <LinearGradient
                  colors={[colors.primary, colors.accent]}
                  style={styles.logoGrad}
                  start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                >
                  <Text style={styles.logoIcon}>💱</Text>
                </LinearGradient>
              </View>
              <Text style={styles.appName}>CurrencyApp</Text>
              <Text style={styles.tagline}>Câmbio em tempo real</Text>
            </View>

            {/* Tabs */}
            <View style={styles.tabs}>
              {(['login', 'register'] as Mode[]).map((m) => (
                <TouchableOpacity
                  key={m}
                  style={[styles.tab, mode === m && styles.tabActive]}
                  onPress={() => setMode(m)}
                >
                  <Text style={[styles.tabText, mode === m && styles.tabTextActive]}>
                    {m === 'login' ? 'Entrar' : 'Cadastrar'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Form */}
            <View style={styles.form}>
              {mode === 'register' && (
                <View style={styles.field}>
                  <Text style={styles.label}>Nome</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Seu nome completo"
                    placeholderTextColor={colors.textMuted}
                    value={name}
                    onChangeText={setName}
                    autoCapitalize="words"
                    returnKeyType="next"
                  />
                </View>
              )}

              <View style={styles.field}>
                <Text style={styles.label}>E-mail</Text>
                <TextInput
                  style={styles.input}
                  placeholder="seu@email.com"
                  placeholderTextColor={colors.textMuted}
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  returnKeyType="next"
                />
              </View>

              <View style={styles.field}>
                <Text style={styles.label}>Senha</Text>
                <TextInput
                  style={styles.input}
                  placeholder={mode === 'register' ? 'Mínimo 6 caracteres' : '••••••••'}
                  placeholderTextColor={colors.textMuted}
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry
                  returnKeyType="done"
                  onSubmitEditing={handleSubmit}
                />
              </View>

              <TouchableOpacity
                onPress={handleSubmit}
                disabled={loading}
                activeOpacity={0.85}
                style={styles.btnWrap}
              >
                <LinearGradient
                  colors={[colors.primary, '#00A880']}
                  start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                  style={styles.btn}
                >
                  {loading
                    ? <ActivityIndicator color="#fff" />
                    : <Text style={styles.btnText}>
                        {mode === 'login' ? 'Entrar' : 'Criar conta'}
                      </Text>
                  }
                </LinearGradient>
              </TouchableOpacity>
            </View>

            <Text style={styles.hint}>
              {mode === 'login' ? 'Não tem conta? ' : 'Já tem conta? '}
              <Text style={styles.hintLink} onPress={toggleMode}>
                {mode === 'login' ? 'Cadastre-se' : 'Entrar'}
              </Text>
            </Text>

            {/* Disclaimer */}
            <Text style={styles.disclaimer}>
              🔒 Dados armazenados localmente no dispositivo
            </Text>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root:      { flex: 1, backgroundColor: colors.background },
  safe:      { flex: 1 },
  flex:      { flex: 1 },
  scroll: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xl,
  },
  logoArea:  { alignItems: 'center', marginBottom: spacing.xl },
  logoRing: {
    width: 88, height: 88,
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: `${colors.primary}40`,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: spacing.md,
  },
  logoGrad: {
    width: 72, height: 72, borderRadius: 20,
    alignItems: 'center', justifyContent: 'center',
  },
  logoIcon:  { fontSize: 32 },
  appName: {
    fontSize: fontSizes.xl,
    fontWeight: '700',
    color: colors.textPrimary,
    letterSpacing: -0.5,
    marginBottom: 4,
  },
  tagline:   { fontSize: fontSizes.sm, color: colors.textSecondary },
  tabs: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: radius.full,
    padding: 4,
    marginBottom: spacing.lg,
    borderWidth: 0.5,
    borderColor: colors.border,
  },
  tab:           { flex: 1, paddingVertical: 10, borderRadius: radius.full, alignItems: 'center' },
  tabActive:     { backgroundColor: colors.primary },
  tabText:       { fontSize: fontSizes.sm, fontWeight: '500', color: colors.textMuted },
  tabTextActive: { color: '#fff', fontWeight: '600' },
  form: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 0.5,
    borderColor: colors.border,
    marginBottom: spacing.md,
  },
  field:   { marginBottom: spacing.md },
  label:   { fontSize: fontSizes.xs, fontWeight: '600', color: colors.textSecondary, marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.6 },
  input: {
    backgroundColor: colors.surfaceLight,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 13,
    fontSize: fontSizes.md,
    color: colors.textPrimary,
    borderWidth: 0.5,
    borderColor: colors.border,
  },
  btnWrap: { marginTop: spacing.sm },
  btn: {
    borderRadius: radius.md,
    paddingVertical: 15,
    alignItems: 'center',
  },
  btnText:      { fontSize: fontSizes.md, fontWeight: '700', color: '#fff', letterSpacing: 0.3 },
  hint:         { textAlign: 'center', fontSize: fontSizes.sm, color: colors.textMuted, marginBottom: spacing.md },
  hintLink:     { color: colors.primary, fontWeight: '600' },
  disclaimer:   { textAlign: 'center', fontSize: fontSizes.xs, color: colors.textMuted },
});
