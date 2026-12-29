import { calculate } from "./engine.js";

const dayNumber = (value) => {
  const text = String(value).trim();
  if (!/^\d{1,3}$/.test(text) || Number(text) > 365)
    throw Error("Enter a whole day from 0 (today) to 365.");
  return Number(text);
};
const cents = (value) => {
  const text = String(value).trim();
  if (text.length > 30 || !/^\d+(?:\.\d{1,2})?$/.test(text) || Number(text) > 100000000)
    throw Error("Enter a cash amount from 0 to 100000000 with up to two decimals.");
  const [whole, fraction = ""] = text.split(".");
  return Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
};
export const money = (amount) => (amount / 100).toLocaleString("en-US", {
  minimumFractionDigits: 2, maximumFractionDigits: 2,
});

/** Calculate conservative day-by-day cash obligations using exact integer cents.
 * Funds arriving on the same day as payments are not counted until after the
 * payments, so the plan never assumes income arrives before deadlines.
 * Refundable amounts remain outflows; no refund is assumed.
 */
export function timeline(savings, entries, dueDays, extraFunds, fundsDay) {
  calculate([savings], entries);
  if (!Array.isArray(dueDays) || dueDays.length !== entries.length)
    throw Error("Choose a due day for each listed payment.");
  const incoming = cents(extraFunds);
  const arrival = dayNumber(fundsDay);
  const events = new Map();
  const get = (day) => {
    if (!events.has(day)) events.set(day, { due: 0, received: 0 });
    return events.get(day);
  };
  entries.forEach(([amount], index) => {
    get(dayNumber(dueDays[index])).due += cents(amount);
  });
  if (incoming) get(arrival).received += incoming;
  let cash = cents(savings), firstShortfall = null, maximumTopUp = 0;
  const days = [...events.keys()].sort((a,b) => a-b).map(day => {
    const event = events.get(day);
    const beforeIncome = cash - event.due;
    if (beforeIncome < 0 && firstShortfall === null)
      firstShortfall = { day, amount: -beforeIncome };
    maximumTopUp = Math.max(maximumTopUp, -beforeIncome);
    cash = beforeIncome + event.received;
    return { day, due:event.due, received:event.received, beforeIncome, closing:cash };
  });
  return { firstShortfall, maximumTopUp, closing:cash, days };
}
