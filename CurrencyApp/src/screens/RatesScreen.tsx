import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList,
  TouchableOpacity, ActivityIndicator, ListRenderItemInfo,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { fetchRates, CURRENCIES, getCurrency } from '../services/currencyService';
import { colors, spacing, radius, fontSizes } from '../theme';
import { Currency } from '../types';

interface RateRow {
  currency: Currency;
  rate: number;
}

export default function RatesScreen() {
  const [base,       setBase]       = useState('USD');
  const [rows,       setRows]       = useState<RateRow[]>([]);
  const [loading,    setLoading]    = useState(false);
  const [lastUpdate, setLastUpdate] = useState<string>('');
  const [error,      setError]      = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchRates(base);
      const list: RateRow[] = CURRENCIES
        .filter((c) => c.code !== base)
        .map((c) => ({ currency: c, rate: data.rates[c.code] ?? 0 }))
        .filter((r) => r.rate > 0);
      setRows(list);
      setLastUpdate(
        new Date(data.timestamp).toLocaleTimeString('pt-BR', {
          hour: '2-digit', minute: '2-digit',
        }),
      );
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, [base]);

  useEffect(() => { load(); }, [load]);

  const renderRow = ({ item, index }: ListRenderItemInfo<RateRow>) => (
    <View style={[styles.row, index % 2 === 0 && styles.rowAlt]}>
      <Text style={styles.rowFlag}>{item.currency.flag}</Text>
      <View style={styles.rowInfo}>
        <Text style={styles.rowCode}>{item.currency.code}</Text>
        <Text style={styles.rowName}>{item.currency.name}</Text>
      </View>
      <Text style={styles.rowRate}>
        {item.rate >= 1000
          ? item.rate.toLocaleString('pt-BR', { maximumFractionDigits: 2 })
          : item.rate.toFixed(4)}
      </Text>
    </View>
  );

  const baseCurr = getCurrency(base);

  return (
    <View style={styles.root}>
      <LinearGradient colors={['#001A12', colors.background]} style={styles.header}>
        <SafeAreaView edges={['top']}>
          <Text style={styles.headerTitle}>Cotações</Text>
          {lastUpdate ? (
            <Text style={styles.updateText}>Atualizado às {lastUpdate}</Text>
          ) : null}
        </SafeAreaView>
      </LinearGradient>

      {/* Base selector */}
      <View style={styles.baseRow}>
        <Text style={styles.baseLabel}>Base:</Text>
        <FlatList
          data={CURRENCIES}
          keyExtractor={(c) => c.code}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.baseList}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[styles.baseChip, base === item.code && styles.baseChipActive]}
              onPress={() => setBase(item.code)}
            >
              <Text style={[styles.baseChipText, base === item.code && styles.baseChipTextActive]}>
                {item.flag} {item.code}
              </Text>
            </TouchableOpacity>
          )}
        />
      </View>

      {/* Banner da moeda base */}
      <View style={styles.baseBanner}>
        <LinearGradient
          colors={[`${colors.primary}18`, `${colors.primary}05`]}
          style={styles.baseBannerGrad}
          start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
        >
          <Text style={styles.baseBannerFlag}>{baseCurr.flag}</Text>
          <View>
            <Text style={styles.baseBannerCode}>1 {baseCurr.code}</Text>
            <Text style={styles.baseBannerName}>{baseCurr.name}</Text>
          </View>
          <TouchableOpacity style={styles.refreshBtn} onPress={load} disabled={loading}>
            <Text style={styles.refreshIcon}>{loading ? '⏳' : '🔄'}</Text>
          </TouchableOpacity>
        </LinearGradient>
      </View>

      {loading && rows.length === 0 ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.primary} size="large" />
          <Text style={styles.loadingText}>Buscando cotações...</Text>
        </View>
      ) : error ? (
        <View style={styles.center}>
          <Text style={styles.errorIcon}>⚠️</Text>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryBtn} onPress={load}>
            <Text style={styles.retryText}>Tentar novamente</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList<RateRow>
          data={rows}
          keyExtractor={(r) => r.currency.code}
          renderItem={renderRow}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            <View style={styles.listHeader}>
              <Text style={styles.listHeaderText}>Moeda</Text>
              <Text style={styles.listHeaderText}>Cotação</Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root:   { flex: 1, backgroundColor: colors.background },
  header: { paddingBottom: spacing.md, paddingHorizontal: spacing.lg },
  headerTitle: { fontSize: fontSizes.lg + 4, fontWeight: '700', color: colors.textPrimary },
  updateText:  { fontSize: fontSizes.xs, color: colors.textMuted, marginTop: 2 },

  baseRow:  { flexDirection: 'row', alignItems: 'center', paddingLeft: spacing.lg, marginBottom: spacing.sm },
  baseLabel:{ fontSize: fontSizes.xs, color: colors.textMuted, marginRight: spacing.sm, fontWeight: '600' },
  baseList: { gap: 6, paddingRight: spacing.lg },
  baseChip: {
    paddingHorizontal: 10, paddingVertical: 6,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    borderWidth: 0.5, borderColor: colors.border,
  },
  baseChipActive:     { backgroundColor: colors.primary, borderColor: colors.primary },
  baseChipText:       { fontSize: fontSizes.xs, color: colors.textSecondary, fontWeight: '500' },
  baseChipTextActive: { color: '#fff', fontWeight: '700' },

  baseBanner: { marginHorizontal: spacing.lg, marginBottom: spacing.sm },
  baseBannerGrad: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.sm,
    borderRadius: radius.md, padding: spacing.md,
    borderWidth: 0.5, borderColor: `${colors.primary}30`,
  },
  baseBannerFlag: { fontSize: 28 },
  baseBannerCode: { fontSize: fontSizes.lg, fontWeight: '700', color: colors.primary },
  baseBannerName: { fontSize: fontSizes.xs, color: colors.textSecondary },
  refreshBtn:     { marginLeft: 'auto' },
  refreshIcon:    { fontSize: 20 },

  center:      { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8 },
  loadingText: { fontSize: fontSizes.sm, color: colors.textMuted, marginTop: 8 },
  errorIcon:   { fontSize: 36, marginBottom: 4 },
  errorText:   { fontSize: fontSizes.sm, color: colors.error, textAlign: 'center', paddingHorizontal: spacing.xl },
  retryBtn:    { marginTop: spacing.sm, paddingHorizontal: spacing.lg, paddingVertical: 10, backgroundColor: colors.surface, borderRadius: radius.md, borderWidth: 0.5, borderColor: colors.border },
  retryText:   { fontSize: fontSizes.sm, color: colors.primary, fontWeight: '600' },

  list:          { paddingHorizontal: spacing.lg, paddingBottom: spacing.xl },
  listHeader: {
    flexDirection: 'row', justifyContent: 'space-between',
    paddingVertical: spacing.sm,
    borderBottomWidth: 0.5, borderBottomColor: colors.border,
    marginBottom: 2,
  },
  listHeaderText: { fontSize: fontSizes.xs, fontWeight: '600', color: colors.textMuted, textTransform: 'uppercase', letterSpacing: 0.5 },
  row: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingVertical: 12,
    borderBottomWidth: 0.5, borderBottomColor: `${colors.border}80`,
  },
  rowAlt:  { backgroundColor: `${colors.surface}40` },
  rowFlag: { fontSize: 22, width: 32, textAlign: 'center' },
  rowInfo: { flex: 1 },
  rowCode: { fontSize: fontSizes.md, fontWeight: '600', color: colors.textPrimary },
  rowName: { fontSize: fontSizes.xs, color: colors.textMuted },
  rowRate: { fontSize: fontSizes.md, fontWeight: '700', color: colors.primary, minWidth: 80, textAlign: 'right' },
});
