export const currencies = {
  USD: "USD - US Dollar",
  EUR: "EUR - Euro",
  GBP: "GBP - British Pound",
  CNY: "CNY - Chinese Yuan",
  JPY: "JPY - Japanese Yen",
  KRW: "KRW - South Korean Won",
  AUD: "AUD - Australian Dollar",
  CAD: "CAD - Canadian Dollar",
  CHF: "CHF - Swiss Franc",
  INR: "INR - Indian Rupee",
  SGD: "SGD - Singapore Dollar",
  HKD: "HKD - Hong Kong Dollar",
  BTC: "BTC - Bitcoin",
  ETH: "ETH - Ethereum",
  BNB: "BNB - Binance Coin",
  SOL: "SOL - Solana",
  XRP: "XRP - Ripple",
  ADA: "ADA - Cardano",
  DOGE: "DOGE - Dogecoin",
  DOT: "DOT - Polkadot",
  MATIC: "MATIC - Polygon",
  LTC: "LTC - Litecoin",
  AVAX: "AVAX - Avalanche",
  USDT: "USDT - Tether",
  USDC: "USDC - USD Coin",
};
export const cryptoIds = {
  BTC: "bitcoin",
  ETH: "ethereum",
  BNB: "binancecoin",
  SOL: "solana",
  XRP: "ripple",
  ADA: "cardano",
  DOGE: "dogecoin",
  DOT: "polkadot",
  MATIC: "matic-network",
  LTC: "litecoin",
  AVAX: "avalanche-2",
  USDT: "tether",
  USDC: "usd-coin",
};
const day = 86400000;
export const iso = (ms) => new Date(ms).toISOString().slice(0, 10);
// USD per unit. USD is the identity; never invent a rate for missing dates.
export function cross(a, b) {
  return Object.keys(a ?? b ?? {})
    .sort()
    .flatMap((date) => {
      const left = a === null ? 1 : a[date],
        right = b === null ? 1 : b[date];
      return left > 0 && right > 0 && Number.isFinite(left / right)
        ? [{ date, value: left / right }]
        : [];
    });
}
const cache = new Map();
async function request(url, signal) {
  const hit = cache.get(url);
  if (hit && Date.now() - hit.time < 600000) return hit.data;
  const res = await fetch(url, { signal });
  if (!res.ok) throw Error("Data provider returned " + res.status);
  const data = await res.json();
  cache.set(url, { data, time: Date.now() });
  return data;
}
export async function historyFor(from, to, signal) {
  if (from === to) return [{ date: iso(Date.now()), value: 1 }];
  const pair = [from, to];
  const fiat = pair.some((c) => c !== "USD" && !cryptoIds[c])
    ? request(
        `https://api.frankfurter.dev/v1/${iso(Date.now() - 100 * day)}..?base=USD`,
        signal,
      )
    : null;
  async function series(code) {
    if (code === "USD") return null;
    if (cryptoIds[code]) {
      const data = await request(
        `https://api.coingecko.com/api/v3/coins/${cryptoIds[code]}/market_chart?vs_currency=usd&days=90&interval=daily`,
        signal,
      );
      return Object.fromEntries(
        data.prices.map(([time, usd]) => [iso(time), usd]),
      );
    }
    const data = await fiat;
    return Object.fromEntries(
      Object.entries(data.rates)
        .filter(([, row]) => row[code] > 0)
        .map(([date, row]) => [date, 1 / row[code]]),
    );
  }
  const [a, b] = await Promise.all(pair.map(series));
  const points = cross(a, b);
  if (!points.length) throw Error("No overlapping quotes");
  return points;
}
