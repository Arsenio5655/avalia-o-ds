import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, Modal,
  FlatList, ActivityIndicator, Alert, ListRenderItemInfo,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';

import { convert, CURRENCIES, getCurrency, formatAmount } from '../services/currencyService';
import { logout, getSession } from '../services/authService';
import { colors, spacing, radius, fontSizes } from '../theme';
import { Currency, MainTabParamList } from '../types';

type Nav = BottomTabNavigationProp<MainTabParamList, 'Converter'>;
interface Props { navigation: Nav; onLogout: () => void; }

const NUM_KEYS = ['1','2','3','4','5','6','7','8','9','.','0','⌫'];

export default function ConverterScreen({ navigation, onLogout }: Props) {
  const [fromCurr,   setFromCurr]   = useState<Currency>(CURRENCIES[0]); // BRL
  const [toCurr,     setToCurr]     = useState<Currency>(CURRENCIES[1]); // USD
  const [inputValue, setInputValue] = useState('0');
  const [result,     setResult]     = useState<number | null>(null);
  const [rate,       setRate]       = useState<number | null>(null);
  const [loading,    setLoading]    = useState(false);
  const [picker,     setPicker]     = useState<'from' | 'to' | null>(null);
  const [userName,   setUserName]   = useState('');

  useEffect(() => {
    getSession().then((s) => { if (s) setUserName(s.name.split(' ')[0]); });
  }, []);

  // Teclado numérico
  const handleKey = (key: string): void => {
    setResult(null);
    setRate(null);
    if (key === '⌫') {
      setInputValue((v) => (v.length <= 1 ? '0' : v.slice(0, -1)));
      return;
    }
    if (key === '.' && inputValue.includes('.')) return;
    if (key === '.' && inputValue === '0') { setInputValue('0.'); return; }
    if (inputValue === '0' && key !== '.') { setInputValue(key); return; }
    if (inputValue.replace('.', '').length >= 12) return;
    setInputValue((v) => v + key);
  };

  const handleConvert = useCallback(async (): Promise<void> => {
    const amount = parseFloat(inputValue);
    if (!amount || isNaN(amount)) {
      Alert.alert('Valor inválido', 'Digite um valor para converter.'); return;
    }
    setLoading(true);
    try {
      const { result: res, rate: r } = await convert(amount, fromCurr.code, toCurr.code);
      setResult(res);
      setRate(r);
    } catch (e) {
      Alert.alert('Erro', (e as Error).message);
    } finally {
      setLoading(false);
    }
  }, [inputValue, fromCurr, toCurr]);

  const handleSwap = (): void => {
    setFromCurr(toCurr);
    setToCurr(fromCurr);
    setResult(null); setRate(null);
  };

  const handleLogout = (): void => {
    Alert.alert('Sair', 'Encerrar sessão?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Sair', style: 'destructive', onPress: async () => { await logout(); onLogout(); } },
    ]);
  };

  const renderCurrencyItem = ({ item }: ListRenderItemInfo<Currency>) => {
    const isActive = picker === 'from'
      ? item.code === fromCurr.code
      : item.code === toCurr.code;
    return (
      <TouchableOpacity
        style={[styles.pickerItem, isActive && styles.pickerItemActive]}
        onPress={() => {
          if (picker === 'from') setFromCurr(item);
          else setToCurr(item);
          setPicker(null);
          setResult(null); setRate(null);
        }}
      >
        <Text style={styles.pickerFlag}>{item.flag}</Text>
        <View style={styles.pickerInfo}>
          <Text style={styles.pickerCode}>{item.code}</Text>
          <Text style={styles.pickerName}>{item.name}</Text>
        </View>
        {isActive && <Text style={styles.pickerCheck}>✓</Text>}
      </TouchableOpacity>
    );
  };

  const displayAmount = parseFloat(inputValue) || 0;

  return (
    <View style={styles.root}>
      {/* Header */}
      <LinearGradient colors={['#001A12', colors.background]} style={styles.header}>
        <SafeAreaView edges={['top']}>
          <View style={styles.headerRow}>
            <View>
              <Text style={styles.greeting}>Olá, {userName} 👋</Text>
              <Text style={styles.headerTitle}>Conversor</Text>
            </View>
            <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
              <Text style={styles.logoutIcon}>🚪</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </LinearGradient>

      <View style={styles.body}>
        {/* Seletor de moedas */}
        <View style={styles.currencyRow}>
          <TouchableOpacity style={styles.currBtn} onPress={() => setPicker('from')}>
            <Text style={styles.currFlag}>{fromCurr.flag}</Text>
            <View>
              <Text style={styles.currCode}>{fromCurr.code}</Text>
              <Text style={styles.currName}>{fromCurr.name}</Text>
            </View>
            <Text style={styles.chevron}>▾</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.swapBtn} onPress={handleSwap}>
            <LinearGradient
              colors={[colors.primary, colors.accent]}
              style={styles.swapGrad}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
            >
              <Text style={styles.swapIcon}>⇄</Text>
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity style={styles.currBtn} onPress={() => setPicker('to')}>
            <Text style={styles.currFlag}>{toCurr.flag}</Text>
            <View>
              <Text style={styles.currCode}>{toCurr.code}</Text>
              <Text style={styles.currName}>{toCurr.name}</Text>
            </View>
            <Text style={styles.chevron}>▾</Text>
          </TouchableOpacity>
        </View>

        {/* Visor */}
        <View style={styles.display}>
          <Text style={styles.displayLabel}>
            {fromCurr.flag}  {fromCurr.symbol} {fromCurr.code}
          </Text>
          <Text style={styles.displayValue} numberOfLines={1} adjustsFontSizeToFit>
            {Number(inputValue).toLocaleString('pt-BR', {
              minimumFractionDigits: inputValue.includes('.') ? (inputValue.split('.')[1]?.length ?? 0) : 0,
              maximumFractionDigits: 6,
            })}
          </Text>

          {result !== null && (
            <View style={styles.resultBox}>
              <Text style={styles.resultLabel}>{toCurr.flag}  {toCurr.name}</Text>
              <Text style={styles.resultValue}>{formatAmount(result, toCurr.code)}</Text>
              {rate !== null && (
                <Text style={styles.rateHint}>
                  1 {fromCurr.code} = {rate.toFixed(4)} {toCurr.code}
                </Text>
              )}
            </View>
          )}
        </View>

        {/* Teclado numérico */}
        <View style={styles.keyboard}>
          {NUM_KEYS.map((k) => (
            <TouchableOpacity
              key={k}
              style={[styles.key, k === '⌫' && styles.keyDelete]}
              onPress={() => handleKey(k)}
              activeOpacity={0.7}
            >
              <Text style={[styles.keyText, k === '⌫' && styles.keyDeleteText]}>{k}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Botão converter */}
        <TouchableOpacity
          onPress={handleConvert}
          disabled={loading}
          activeOpacity={0.85}
        >
          <LinearGradient
            colors={[colors.primary, '#00A880']}
            start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
            style={styles.convertBtn}
          >
            {loading
              ? <ActivityIndicator color="#fff" />
              : <Text style={styles.convertBtnText}>Converter</Text>
            }
          </LinearGradient>
        </TouchableOpacity>
      </View>

      {/* Modal seletor de moeda */}
      <Modal visible={!!picker} transparent animationType="slide">
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setPicker(null)}
        >
          <View style={styles.modalSheet}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>
              {picker === 'from' ? 'Moeda de origem' : 'Moeda de destino'}
            </Text>
            <FlatList<Currency>
              data={CURRENCIES}
              keyExtractor={(item) => item.code}
              renderItem={renderCurrencyItem}
              showsVerticalScrollIndicator={false}
            />
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root:   { flex: 1, backgroundColor: colors.background },
  header: { paddingBottom: spacing.md, paddingHorizontal: spacing.lg },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  greeting:    { fontSize: fontSizes.xs, color: colors.textSecondary, marginBottom: 2 },
  headerTitle: { fontSize: fontSizes.lg + 4, fontWeight: '700', color: colors.textPrimary },
  logoutBtn: {
    width: 40, height: 40,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceLight,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 0.5, borderColor: colors.border,
  },
  logoutIcon: { fontSize: 18 },

  body: { flex: 1, paddingHorizontal: spacing.lg, paddingTop: spacing.sm },

  currencyRow: {
    flexDirection: 'row', alignItems: 'center',
    marginBottom: spacing.md, gap: 8,
  },
  currBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: colors.surface,
    borderRadius: radius.md, padding: spacing.sm,
    borderWidth: 0.5, borderColor: colors.border,
  },
  currFlag: { fontSize: 22 },
  currCode: { fontSize: fontSizes.md, fontWeight: '700', color: colors.textPrimary },
  currName: { fontSize: fontSizes.xs, color: colors.textMuted, width: 70 },
  chevron:  { fontSize: 12, color: colors.textMuted, marginLeft: 'auto' },
  swapBtn:  {},
  swapGrad: {
    width: 40, height: 40, borderRadius: 20,
    alignItems: 'center', justifyContent: 'center',
  },
  swapIcon: { fontSize: 18, color: '#fff', fontWeight: '700' },

  display: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    borderWidth: 0.5, borderColor: colors.border,
    minHeight: 140,
  },
  displayLabel: { fontSize: fontSizes.sm, color: colors.textSecondary, marginBottom: 4 },
  displayValue: {
    fontSize: fontSizes.hero - 4,
    fontWeight: '700',
    color: colors.textPrimary,
    letterSpacing: -1,
  },
  resultBox: {
    marginTop: spacing.sm,
    paddingTop: spacing.sm,
    borderTopWidth: 0.5,
    borderTopColor: colors.border,
  },
  resultLabel: { fontSize: fontSizes.sm, color: colors.textSecondary },
  resultValue: {
    fontSize: fontSizes.xxl,
    fontWeight: '700',
    color: colors.primary,
    letterSpacing: -0.5,
  },
  rateHint: { fontSize: fontSizes.xs, color: colors.textMuted, marginTop: 2 },

  keyboard: {
    flexDirection: 'row', flexWrap: 'wrap',
    marginBottom: spacing.md, gap: 10,
  },
  key: {
    width: '30%',
    paddingVertical: 14,
    backgroundColor: colors.surfaceLight,
    borderRadius: radius.md,
    alignItems: 'center',
    borderWidth: 0.5, borderColor: colors.border,
    flexShrink: 1,
  },
  keyText:       { fontSize: fontSizes.lg, fontWeight: '500', color: colors.textPrimary },
  keyDelete:     { backgroundColor: `${colors.error}15`, borderColor: `${colors.error}30` },
  keyDeleteText: { color: colors.error },

  convertBtn: {
    borderRadius: radius.md,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  convertBtnText: { fontSize: fontSizes.md, fontWeight: '700', color: '#fff', letterSpacing: 0.3 },

  // Modal
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
  modalSheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: 24, borderTopRightRadius: 24,
    padding: spacing.lg, maxHeight: '75%',
    borderTopWidth: 0.5, borderColor: colors.border,
  },
  modalHandle: {
    width: 40, height: 4, borderRadius: 2,
    backgroundColor: colors.border, alignSelf: 'center', marginBottom: spacing.md,
  },
  modalTitle: { fontSize: fontSizes.md, fontWeight: '700', color: colors.textPrimary, marginBottom: spacing.md },
  pickerItem: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingVertical: 14,
    borderBottomWidth: 0.5, borderBottomColor: colors.border,
  },
  pickerItemActive: {},
  pickerFlag: { fontSize: 24 },
  pickerInfo: { flex: 1 },
  pickerCode: { fontSize: fontSizes.md, fontWeight: '600', color: colors.textPrimary },
  pickerName: { fontSize: fontSizes.xs, color: colors.textMuted },
  pickerCheck:{ fontSize: 16, color: colors.primary, fontWeight: '700' },
});
