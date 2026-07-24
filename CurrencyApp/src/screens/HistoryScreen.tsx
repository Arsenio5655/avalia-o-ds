import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  Alert, ListRenderItemInfo,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect } from '@react-navigation/native';
import { getHistory, clearHistory, getCurrency, formatAmount } from '../services/currencyService';
import { colors, spacing, radius, fontSizes } from '../theme';
import { ConversionEntry } from '../types';

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('pt-BR', {
    day: '2-digit', month: 'short',
    hour: '2-digit', minute: '2-digit',
  });
}

export default function HistoryScreen() {
  const [history, setHistory] = useState<ConversionEntry[]>([]);

  useFocusEffect(
    useCallback(() => { getHistory().then(setHistory); }, []),
  );

  const handleClear = (): void => {
    Alert.alert('Limpar histórico', 'Apagar todas as conversões?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Apagar', style: 'destructive',
        onPress: async () => { await clearHistory(); setHistory([]); },
      },
    ]);
  };

  const renderItem = ({ item }: ListRenderItemInfo<ConversionEntry>) => {
    const from = getCurrency(item.fromCode);
    const to   = getCurrency(item.toCode);
    return (
      <View style={styles.card}>
        <View style={styles.cardTop}>
          {/* From */}
          <View style={styles.cardSide}>
            <Text style={styles.cardFlag}>{from.flag}</Text>
            <Text style={styles.cardCode}>{from.code}</Text>
            <Text style={styles.cardAmount}>
              {formatAmount(item.fromAmount, from.code)}
            </Text>
          </View>

          {/* Arrow */}
          <View style={styles.cardArrow}>
            <LinearGradient
              colors={[colors.primary, colors.accent]}
              style={styles.arrowGrad}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
            >
              <Text style={styles.arrowIcon}>→</Text>
            </LinearGradient>
          </View>

          {/* To */}
          <View style={[styles.cardSide, styles.cardSideRight]}>
            <Text style={styles.cardFlag}>{to.flag}</Text>
            <Text style={styles.cardCode}>{to.code}</Text>
            <Text style={[styles.cardAmount, styles.cardAmountResult]}>
              {formatAmount(item.toAmount, to.code)}
            </Text>
          </View>
        </View>

        <View style={styles.cardBottom}>
          <Text style={styles.cardRate}>
            1 {from.code} = {item.rate.toFixed(4)} {to.code}
          </Text>
          <Text style={styles.cardDate}>{formatDate(item.createdAt)}</Text>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.root}>
      <LinearGradient colors={['#001A12', colors.background]} style={styles.header}>
        <SafeAreaView edges={['top']}>
          <View style={styles.headerRow}>
            <Text style={styles.headerTitle}>Histórico</Text>
            {history.length > 0 && (
              <TouchableOpacity onPress={handleClear}>
                <Text style={styles.clearText}>Limpar</Text>
              </TouchableOpacity>
            )}
          </View>
        </SafeAreaView>
      </LinearGradient>

      {history.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyIcon}>📊</Text>
          <Text style={styles.emptyTitle}>Nenhuma conversão ainda</Text>
          <Text style={styles.emptyText}>Suas conversões aparecerão aqui</Text>
        </View>
      ) : (
        <>
          <Text style={styles.countText}>{history.length} conversões</Text>
          <FlatList<ConversionEntry>
            data={history}
            keyExtractor={(item) => item.id}
            renderItem={renderItem}
            contentContainerStyle={styles.list}
            showsVerticalScrollIndicator={false}
          />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root:   { flex: 1, backgroundColor: colors.background },
  header: { paddingBottom: spacing.md, paddingHorizontal: spacing.lg },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  headerTitle: { fontSize: fontSizes.lg + 4, fontWeight: '700', color: colors.textPrimary },
  clearText:   { fontSize: fontSizes.sm, color: colors.error, fontWeight: '600' },
  countText:   { fontSize: fontSizes.xs, color: colors.textMuted, paddingHorizontal: spacing.lg, paddingTop: spacing.sm, paddingBottom: 4 },
  list:        { padding: spacing.lg, gap: 12 },

  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 0.5, borderColor: colors.border,
  },
  cardTop: {
    flexDirection: 'row', alignItems: 'center',
    marginBottom: spacing.sm,
  },
  cardSide:      { flex: 1 },
  cardSideRight: { alignItems: 'flex-end' },
  cardFlag:      { fontSize: 24, marginBottom: 2 },
  cardCode:      { fontSize: fontSizes.xs, fontWeight: '600', color: colors.textMuted },
  cardAmount:    { fontSize: fontSizes.md, fontWeight: '700', color: colors.textPrimary },
  cardAmountResult: { color: colors.primary },
  cardArrow:     { paddingHorizontal: spacing.sm },
  arrowGrad: {
    width: 32, height: 32, borderRadius: 16,
    alignItems: 'center', justifyContent: 'center',
  },
  arrowIcon:   { fontSize: 16, color: '#fff', fontWeight: '700' },
  cardBottom: {
    flexDirection: 'row', justifyContent: 'space-between',
    paddingTop: spacing.sm,
    borderTopWidth: 0.5, borderTopColor: colors.border,
  },
  cardRate:  { fontSize: fontSizes.xs, color: colors.textMuted },
  cardDate:  { fontSize: fontSizes.xs, color: colors.textMuted },

  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8 },
  emptyIcon:  { fontSize: 52, marginBottom: 8 },
  emptyTitle: { fontSize: fontSizes.lg, fontWeight: '600', color: colors.textPrimary },
  emptyText:  { fontSize: fontSizes.sm, color: colors.textMuted },
});
