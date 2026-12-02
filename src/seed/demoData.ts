// Deterministic demo data for Lodgekeeper.
//
// Generates cabins, guests and bookings around a given "today": roughly six
// months of history and three months of upcoming stays. The same seed and the
// same day always produce the same data. Booking dates are UTC-midnight
// timestamps without an offset, matching the database columns.

export interface DemoSettings {
  minBookingLength: number;
  maxBookingLength: number;
  maxGuestsPerBooking: number;
  breakfastPrice: number;
}

export interface DemoCabin {
  key: string;
  name: string;
  maxCapacity: number;
  regularPrice: number;
  discount: number;
  description: string;
  imageFile: string;
}

export interface DemoGuest {
  key: string;
  fullName: string;
  email: string;
  nationalID: string;
  nationality: string;
  countryFlag: string;
}

export type DemoStatus = "unconfirmed" | "checked-in" | "checked-out";

export interface DemoBooking {
  cabinKey: string;
  guestKey: string;
  created_at: string;
  startDate: string;
  endDate: string;
  numNights: number;
  numGuests: number;
  cabinPrice: number;
  extrasPrice: number;
  totalPrice: number;
  status: DemoStatus;
  hasBreakfast: boolean;
  isPaid: boolean;
  observations: string;
}

export interface DemoData {
  settings: DemoSettings;
  cabins: DemoCabin[];
  guests: DemoGuest[];
  bookings: DemoBooking[];
}

export interface DemoOptions {
  today?: Date;
  seed?: number;
  pastDays?: number;
  futureDays?: number;
}

const DAY_MS = 86_400_000;

export const DEMO_SETTINGS: DemoSettings = {
  minBookingLength: 2,
  maxBookingLength: 21,
  maxGuestsPerBooking: 8,
  breakfastPrice: 18,
};

export const DEMO_CABINS: DemoCabin[] = [
  { key: "birch", name: "Birch", maxCapacity: 2, regularPrice: 145, discount: 0, imageFile: "cabin-001.jpg",
    description: "A compact cabin for two at the edge of the birch grove, with a wood stove, a small kitchen and a covered porch." },
  { key: "fern", name: "Fern", maxCapacity: 2, regularPrice: 165, discount: 15, imageFile: "cabin-002.jpg",
    description: "Quiet two-person cabin by the stream, with a king-size bed, a rain shower and a private deck." },
  { key: "heath", name: "Heath", maxCapacity: 4, regularPrice: 190, discount: 0, imageFile: "cabin-003.jpg",
    description: "Open-plan cabin for small families, with two bedrooms, a full kitchen and a view over the heath." },
  { key: "linden", name: "Linden", maxCapacity: 4, regularPrice: 215, discount: 20, imageFile: "cabin-004.jpg",
    description: "Light-filled cabin under old linden trees, with a sofa bed, a fireplace and a garden terrace." },
  { key: "dune", name: "Dune", maxCapacity: 6, regularPrice: 260, discount: 0, imageFile: "cabin-005.jpg",
    description: "Three-bedroom cabin near the dunes, with a dining table for six, a sauna and bicycle storage." },
  { key: "moss", name: "Moss", maxCapacity: 6, regularPrice: 285, discount: 25, imageFile: "cabin-006.jpg",
    description: "Secluded forest cabin for groups, with a large living room, a hot tub and a fire pit." },
  { key: "polder", name: "Polder", maxCapacity: 8, regularPrice: 340, discount: 0, imageFile: "cabin-007.jpg",
    description: "Spacious cabin overlooking the polder, with four bedrooms, two bathrooms and a long veranda." },
  { key: "veluwe", name: "Veluwe", maxCapacity: 10, regularPrice: 420, discount: 40, imageFile: "cabin-008.jpg",
    description: "The largest lodge, built for gatherings: five bedrooms, an outdoor kitchen, a sauna and a hot tub." },
];

interface Country {
  nationality: string;
  code: string;
  weight: number;
  first: string[];
  last: string[];
}

const COUNTRIES: Country[] = [
  { nationality: "Netherlands", code: "nl", weight: 34,
    first: ["Sanne", "Daan", "Lotte", "Bram", "Femke", "Joris", "Anouk", "Thijs", "Iris", "Ruben", "Noor", "Sem"],
    last: ["de Vries", "Jansen", "Bakker", "Visser", "Smit", "Meijer", "de Boer", "Mulder", "Bos", "Vos", "Peters", "Hendriks"] },
  { nationality: "Germany", code: "de", weight: 18,
    first: ["Lena", "Jonas", "Hannah", "Felix", "Mia", "Lukas", "Clara", "Paul", "Greta", "Moritz"],
    last: ["Müller", "Schmidt", "Schneider", "Fischer", "Weber", "Wagner", "Becker", "Hoffmann", "Koch", "Richter"] },
  { nationality: "Belgium", code: "be", weight: 10,
    first: ["Elise", "Wout", "Margot", "Arne", "Louise", "Pieter", "Fien", "Jules"],
    last: ["Peeters", "Janssens", "Maes", "Claes", "Goossens", "Wouters", "Dubois", "Lambert"] },
  { nationality: "United Kingdom", code: "gb", weight: 9,
    first: ["Olivia", "James", "Amelia", "Oliver", "Isla", "Harry", "Grace", "George"],
    last: ["Smith", "Taylor", "Brown", "Wilson", "Evans", "Thomas", "Roberts", "Walker"] },
  { nationality: "France", code: "fr", weight: 7,
    first: ["Camille", "Hugo", "Chloé", "Louis", "Manon", "Arthur", "Léa", "Gabriel"],
    last: ["Martin", "Bernard", "Dubois", "Thomas", "Robert", "Richard", "Petit", "Durand"] },
  { nationality: "Denmark", code: "dk", weight: 5,
    first: ["Freja", "William", "Ida", "Oscar", "Alma", "Noah"],
    last: ["Nielsen", "Jensen", "Hansen", "Pedersen", "Andersen", "Christensen"] },
  { nationality: "Spain", code: "es", weight: 5,
    first: ["Lucía", "Hugo", "Martina", "Mateo", "Sofía", "Pablo"],
    last: ["García", "Fernández", "López", "Martínez", "Sánchez", "Romero"] },
  { nationality: "Italy", code: "it", weight: 4,
    first: ["Giulia", "Leonardo", "Sofia", "Francesco", "Aurora", "Lorenzo"],
    last: ["Rossi", "Russo", "Ferrari", "Esposito", "Bianchi", "Romano"] },
  { nationality: "Poland", code: "pl", weight: 4,
    first: ["Zuzanna", "Jakub", "Julia", "Antoni", "Maja", "Szymon"],
    last: ["Nowak", "Kowalski", "Wiśniewski", "Wójcik", "Kamiński", "Lewandowski"] },
  { nationality: "United States", code: "us", weight: 4,
    first: ["Emma", "Liam", "Ava", "Ethan", "Harper", "Mason"],
    last: ["Johnson", "Miller", "Davis", "Garcia", "Anderson", "Clark"] },
];

const NOTES = [
  "Arriving late, around 22:00.",
  "Travelling with a small dog.",
  "Celebrating our anniversary.",
  "One guest is vegetarian; please note for breakfast.",
  "Would like a cot for a toddler.",
  "Arriving by bicycle; is there covered storage?",
  "Early check-in would be appreciated if possible.",
  "Gluten-free breakfast, please.",
];

/** Small, fast, seedable PRNG (mulberry32). */
function createRandom(seed: number) {
  let state = seed >>> 0;
  const next = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const int = (min: number, max: number) => min + Math.floor(next() * (max - min + 1));
  const pick = <T,>(items: readonly T[]) => items[Math.floor(next() * items.length)];
  const weighted = <T extends { weight: number }>(items: readonly T[]) => {
    const total = items.reduce((sum, item) => sum + item.weight, 0);
    let roll = next() * total;
    for (const item of items) {
      roll -= item.weight;
      if (roll < 0) return item;
    }
    return items[items.length - 1];
  };
  return { next, int, pick, weighted };
}
type Random = ReturnType<typeof createRandom>;

const utcDay = (date: Date) => Math.floor(date.getTime() / DAY_MS);
/** Day number as a timestamp-without-time-zone string at midnight. */
const dayToTimestamp = (day: number) => new Date(day * DAY_MS).toISOString().slice(0, 19);

function asciiSlug(value: string) {
  return value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/ł/g, "l")
    .replace(/[^a-z]+/g, "");
}

function generateGuests(random: Random, count: number): DemoGuest[] {
  const guests: DemoGuest[] = [];
  const used = new Set<string>();
  while (guests.length < count) {
    const country = random.weighted(COUNTRIES);
    const first = random.pick(country.first);
    const last = random.pick(country.last);
    const fullName = `${first} ${last}`;
    if (used.has(fullName)) continue;
    used.add(fullName);
    const key = `guest-${guests.length + 1}`;
    guests.push({
      key,
      fullName,
      email: `${asciiSlug(first)}.${asciiSlug(last)}@example.com`,
      nationalID: String(random.int(100000000, 999999999)),
      nationality: country.nationality,
      countryFlag: `https://flagcdn.com/${country.code}.svg`,
    });
  }
  return guests;
}

/** Demand factor by month (0 = January); higher means shorter gaps between stays. */
const MONTH_DEMAND = [0.55, 0.6, 0.75, 0.9, 1.0, 1.1, 1.3, 1.3, 1.0, 0.85, 0.7, 1.0];

function stayLength(random: Random, settings: DemoSettings) {
  const roll = random.next();
  const nights = roll < 0.45 ? random.int(2, 3) : roll < 0.8 ? random.int(4, 5) : roll < 0.95 ? random.int(6, 8) : random.int(9, 14);
  return Math.min(settings.maxBookingLength, Math.max(settings.minBookingLength, nights));
}

function gapBefore(random: Random, day: number) {
  const month = new Date(day * DAY_MS).getUTCMonth();
  const demand = MONTH_DEMAND[month];
  const base = random.next() < 0.35 ? 0 : random.int(1, 5);
  return Math.max(0, Math.round(base / demand));
}

interface Slot {
  start: number;
  end: number;
}

/**
 * Stays for one cabin. Each cabin gets an anchor around today (departing
 * today, arriving today, staying through today, or free) so that today's
 * activity is never empty, then the calendar is filled backwards and forwards
 * without overlaps.
 */
function cabinSlots(random: Random, settings: DemoSettings, today: number, first: number, last: number, anchor: number): Slot[] {
  const slots: Slot[] = [];
  let anchorSlot: Slot | null = null;
  const nights = stayLength(random, settings);
  if (anchor === 0) anchorSlot = { start: today - nights, end: today };
  else if (anchor === 1) anchorSlot = { start: today, end: today + nights };
  else if (anchor === 2) {
    const before = random.int(1, nights - 1);
    anchorSlot = { start: today - before, end: today - before + nights };
  }

  let cursorBack = anchorSlot ? anchorSlot.start : today;
  let cursorForward = anchorSlot ? anchorSlot.end : today + 1;
  if (anchorSlot) slots.push(anchorSlot);

  // Backwards into the past
  for (;;) {
    const length = stayLength(random, settings);
    const end = cursorBack - gapBefore(random, cursorBack);
    const start = end - length;
    if (start < first) break;
    // Leave today free for "free" anchors and avoid touching today otherwise
    if (!anchorSlot && end > today) {
      cursorBack = today;
      continue;
    }
    slots.push({ start, end });
    cursorBack = start;
  }
  // Forwards into the future, with a thinner booking horizon further out
  for (;;) {
    const length = stayLength(random, settings);
    const horizonGap = Math.floor((cursorForward - today) / 30);
    const start = cursorForward + gapBefore(random, cursorForward) + horizonGap;
    const end = start + length;
    if (end > last) break;
    if (!anchorSlot && start === today) {
      cursorForward = today + 1;
      continue;
    }
    slots.push({ start, end });
    cursorForward = end;
  }
  return slots.sort((a, b) => a.start - b.start);
}

function statusFor(slot: Slot, today: number): DemoStatus {
  if (slot.end < today) return "checked-out";
  if (slot.start < today) return "checked-in"; // includes departures today
  return "unconfirmed"; // includes arrivals today
}

export function generateDemoData(options: DemoOptions = {}): DemoData {
  const random = createRandom(options.seed ?? 20261202);
  const today = utcDay(options.today ?? new Date());
  const first = today - (options.pastDays ?? 183);
  const last = today + (options.futureDays ?? 92);
  const settings = DEMO_SETTINGS;
  const guests = generateGuests(random, 160);
  const nowMs = (options.today ?? new Date()).getTime();

  const bookings: DemoBooking[] = [];
  DEMO_CABINS.forEach((cabin, index) => {
    const anchor = index % 4; // two cabins each: departing, arriving, staying, free
    for (const slot of cabinSlots(random, settings, today, first, last, anchor)) {
      const numNights = slot.end - slot.start;
      const capacity = Math.min(cabin.maxCapacity, settings.maxGuestsPerBooking);
      const numGuests = Math.max(1, Math.min(capacity, Math.round(capacity * (0.5 + random.next() * 0.5))));
      const hasBreakfast = random.next() < 0.4;
      const cabinPrice = numNights * (cabin.regularPrice - cabin.discount);
      const extrasPrice = hasBreakfast ? numNights * numGuests * settings.breakfastPrice : 0;
      const status = statusFor(slot, today);
      const leadDays = random.int(3, 90);
      const createdDay = Math.min(slot.start - 1, today) - (slot.start > today ? random.int(0, 30) : leadDays);
      const createdMs = Math.min(nowMs - 60_000, createdDay * DAY_MS + random.int(8, 22) * 3_600_000 + random.int(0, 59) * 60_000);
      bookings.push({
        cabinKey: cabin.key,
        guestKey: random.pick(guests).key,
        created_at: new Date(createdMs).toISOString(),
        startDate: dayToTimestamp(slot.start),
        endDate: dayToTimestamp(slot.end),
        numNights,
        numGuests,
        cabinPrice,
        extrasPrice,
        totalPrice: cabinPrice + extrasPrice,
        status,
        hasBreakfast,
        isPaid: status !== "unconfirmed" || random.next() < 0.3,
        observations: random.next() < 0.15 ? random.pick(NOTES) : "",
      });
    }
  });

  bookings.sort((a, b) => a.startDate.localeCompare(b.startDate) || a.cabinKey.localeCompare(b.cabinKey));
  return { settings, cabins: DEMO_CABINS, guests, bookings };
}

/** Rule violations in generated data; an empty list means the data is valid. */
export function validateDemoData(data: DemoData, today: Date): string[] {
  const problems: string[] = [];
  const todayDay = utcDay(today);
  const day = (ts: string) => Math.floor(Date.parse(`${ts}Z`) / DAY_MS);
  const cabins = new Map(data.cabins.map((cabin) => [cabin.key, cabin]));
  const guests = new Set(data.guests.map((guest) => guest.key));
  const byCabin = new Map<string, DemoBooking[]>();

  for (const booking of data.bookings) {
    const cabin = cabins.get(booking.cabinKey);
    const start = day(booking.startDate);
    const end = day(booking.endDate);
    const where = `${booking.cabinKey} ${booking.startDate.slice(0, 10)}`;
    if (!cabin) problems.push(`${where}: unknown cabin`);
    if (!guests.has(booking.guestKey)) problems.push(`${where}: unknown guest`);
    if (end - start !== booking.numNights) problems.push(`${where}: nights do not match dates`);
    if (booking.numNights < data.settings.minBookingLength || booking.numNights > data.settings.maxBookingLength)
      problems.push(`${where}: stay length outside settings`);
    if (cabin && (booking.numGuests < 1 || booking.numGuests > Math.min(cabin.maxCapacity, data.settings.maxGuestsPerBooking)))
      problems.push(`${where}: too many guests`);
    if (booking.totalPrice !== booking.cabinPrice + booking.extrasPrice) problems.push(`${where}: total does not add up`);
    if (booking.status !== statusFor({ start, end }, todayDay)) problems.push(`${where}: status does not match dates`);
    if (Date.parse(booking.created_at) > today.getTime()) problems.push(`${where}: created in the future`);
    if (Math.floor(Date.parse(booking.created_at) / DAY_MS) > start) problems.push(`${where}: created after arrival`);
    byCabin.set(booking.cabinKey, [...(byCabin.get(booking.cabinKey) ?? []), booking]);
  }

  for (const [cabinKey, list] of byCabin) {
    const sorted = [...list].sort((a, b) => a.startDate.localeCompare(b.startDate));
    for (let i = 1; i < sorted.length; i++) {
      if (day(sorted[i].startDate) < day(sorted[i - 1].endDate))
        problems.push(`${cabinKey}: overlapping stays on ${sorted[i].startDate.slice(0, 10)}`);
    }
  }
  return problems;
}
