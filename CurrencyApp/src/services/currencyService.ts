import AsyncStorage from '@react-native-async-storage/async-storage';
import { Currency, ExchangeRates, ConversionEntry } from '../types';

// ── API ───────────────────────────────────────────────────────────────────────
// Usamos a API gratuita exchangerate-api.com (sem chave necessária para cotações)
// Endpoint público: https://open.er-api.com/v6/latest/USD
const BASE_URL = 'https://open.er-api.com/v6/latest';
const CACHE_KEY    = '@currency_rates';
const HISTORY_KEY  = '@currency_history';
const CACHE_TTL_MS = 1000 * 60 * 30; // 30 minutos

// ── Moedas suportadas ─────────────────────────────────────────────────────────
export const CURRENCIES: Currency[] = [
  { code: 'BRL', name: 'Real Brasileiro',     symbol: 'R$', flag: '🇧🇷' },
  { code: 'USD', name: 'Dólar Americano',      symbol: '$',  flag: '🇺🇸' },
  { code: 'EUR', name: 'Euro',                 symbol: '€',  flag: '🇪🇺' },
  { code: 'GBP', name: 'Libra Esterlina',      symbol: '£',  flag: '🇬🇧' },
  { code: 'JPY', name: 'Iene Japonês',         symbol: '¥',  flag: '🇯🇵' },
  { code: 'CAD', name: 'Dólar Canadense',      symbol: 'C$', flag: '🇨🇦' },
  { code: 'AUD', name: 'Dólar Australiano',    symbol: 'A$', flag: '🇦🇺' },
  { code: 'CHF', name: 'Franco Suíço',         symbol: 'Fr', flag: '🇨🇭' },
  { code: 'CNY', name: 'Yuan Chinês',          symbol: '¥',  flag: '🇨🇳' },
  { code: 'ARS', name: 'Peso Argentino',       symbol: '$',  flag: '🇦🇷' },
  { code: 'MXN', name: 'Peso Mexicano',        symbol: '$',  flag: '🇲🇽' },
  { code: 'INR', name: 'Rúpia Indiana',        symbol: '₹',  flag: '🇮🇳' },
  { code: 'KRW', name: 'Won Sul-Coreano',      symbol: '₩',  flag: '🇰🇷' },
  { code: 'CLP', name: 'Peso Chileno',         symbol: '$',  flag: '🇨🇱' },
  { code: 'COP', name: 'Peso Colombiano',      symbol: '$',  flag: '🇨🇴' },
];

interface CachedRates {
  data: ExchangeRates;
  fetchedAt: number;
}

// ── Fetch com cache ───────────────────────────────────────────────────────────
export async function fetchRates(base: string = 'USD'): Promise<ExchangeRates> {
  const cacheRaw = await AsyncStorage.getItem(`${CACHE_KEY}_${base}`);
  if (cacheRaw) {
    const cached: CachedRates = JSON.parse(cacheRaw);
    if (Date.now() - cached.fetchedAt < CACHE_TTL_MS) return cached.data;
  }

  const res = await fetch(`${BASE_URL}/${base}`);
  if (!res.ok) throw new Error('Não foi possível buscar as cotações. Verifique sua conexão.');

  const json = await res.json();
  if (json.result !== 'success') throw new Error('API retornou um erro inesperado.');

  const rates: ExchangeRates = {
    base: json.base_code,
    rates: json.rates,
    timestamp: json.time_last_update_unix * 1000,
  };

  await AsyncStorage.setItem(
    `${CACHE_KEY}_${base}`,
    JSON.stringify({ data: rates, fetchedAt: Date.now() } satisfies CachedRates),
  );

  return rates;
}

// ── Conversão ─────────────────────────────────────────────────────────────────
export async function convert(
  amount: number,
  fromCode: string,
  toCode: string,
): Promise<{ result: number; rate: number }> {
  if (fromCode === toCode) return { result: amount, rate: 1 };

  const rates = await fetchRates(fromCode);
  const rate  = rates.rates[toCode];
  if (!rate) throw new Error(`Cotação ${toCode} não disponível.`);

  const result = amount * rate;
  await saveHistory({ fromCode, toCode, fromAmount: amount, toAmount: result, rate });
  return { result, rate };
}

// ── Histórico ─────────────────────────────────────────────────────────────────
async function saveHistory(
  entry: Omit<ConversionEntry, 'id' | 'createdAt'>,
): Promise<void> {
  try {
    const raw  = await AsyncStorage.getItem(HISTORY_KEY);
    const list: ConversionEntry[] = raw ? JSON.parse(raw) : [];
    const newEntry: ConversionEntry = {
      ...entry,
      id:        Date.now().toString(),
      createdAt: new Date().toISOString(),
    };
    await AsyncStorage.setItem(
      HISTORY_KEY,
      JSON.stringify([newEntry, ...list].slice(0, 100)),
    );
  } catch { /* histórico é melhor-esforço */ }
}

export async function getHistory(): Promise<ConversionEntry[]> {
  const raw = await AsyncStorage.getItem(HISTORY_KEY);
  return raw ? (JSON.parse(raw) as ConversionEntry[]) : [];
}

export async function clearHistory(): Promise<void> {
  await AsyncStorage.removeItem(HISTORY_KEY);
}

// ── Utilitários ───────────────────────────────────────────────────────────────
export function getCurrency(code: string): Currency {
  return CURRENCIES.find((c) => c.code === code) ?? { code, name: code, symbol: code, flag: '🏳️' };
}

export function formatAmount(amount: number, code: string): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: code,
    minimumFractionDigits: 2,
    maximumFractionDigits: code === 'JPY' || code === 'KRW' || code === 'CLP' ? 0 : 2,
  }).format(amount);
}
