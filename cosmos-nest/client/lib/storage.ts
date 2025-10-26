export type Role = "user" | "admin";

export interface User {
  id: string;
  name: string;
  email: string;
  password: string; // stored locally only for demo purposes
  role: Role;
  createdAt: string;
}

export interface Room {
  id: string;
  name: string;
  description: string;
  price: number; // per night
  capacity: number;
  image: string;
  amenities: string[];
}

export interface Booking {
  id: string;
  userId: string;
  roomId: string;
  checkIn: string; // ISO date
  checkOut: string; // ISO date
  guests: number;
  total: number;
  createdAt: string;
}

const KEYS = {
  users: "hotel_users",
  rooms: "hotel_rooms",
  bookings: "hotel_bookings",
  session: "hotel_session",
} as const;

function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJSON<T>(key: string, value: T) {
  localStorage.setItem(key, JSON.stringify(value));
}

function uid(prefix = "id"): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}_${Date.now().toString(36)}`;
}

function diffNights(checkIn: string, checkOut: string): number {
  const a = new Date(checkIn);
  const b = new Date(checkOut);
  const ms = Math.max(0, b.getTime() - a.getTime());
  return Math.max(1, Math.ceil(ms / (1000 * 60 * 60 * 24)));
}

export function seedIfEmpty() {
  const users = readJSON<User[]>(KEYS.users, []);
  if (users.length === 0) {
    const list: User[] = [];
    const admin: User = {
      id: uid("usr"),
      name: "Admin",
      email: "admin@hotel.dev",
      password: "admin123",
      role: "admin",
      createdAt: new Date().toISOString(),
    };
    list.push(admin);
    for (let i = 1; i <= 24; i++) {
      const idx = i.toString().padStart(2, "0");
      list.push({
        id: uid("usr"),
        name: `Guest ${idx}`,
        email: `guest${idx}@hotel.dev`,
        password: "guest123",
        role: "user",
        createdAt: new Date().toISOString(),
      });
    }
    writeJSON(KEYS.users, list);
  }

  const rooms = readJSON<Room[]>(KEYS.rooms, []);
  if (rooms.length === 0) {
    const seedRooms: Room[] = [
      {
        id: uid("room"),
        name: "Ocean View Suite",
        description:
          "Spacious suite with panoramic ocean views, private balcony, and premium linens.",
        price: 240,
        capacity: 3,
        image:
          "https://images.unsplash.com/photo-1505692794403-34d4982fd1e9?q=80&w=1600&auto=format&fit=crop",
        amenities: ["King Bed", "Balcony", "Ensuite", "Wi‑Fi"],
      },
      {
        id: uid("room"),
        name: "Deluxe King",
        description:
          "Modern room with luxurious king bed and city skyline vistas.",
        price: 180,
        capacity: 2,
        image:
          "https://images.unsplash.com/photo-1501117716987-c8e3f3a0e0a9?q=80&w=1600&auto=format&fit=crop",
        amenities: ["King Bed", "City View", "Smart TV", "Wi‑Fi"],
      },
      {
        id: uid("room"),
        name: "Family Room",
        description:
          "Comfortable space ideal for families with a cozy seating area.",
        price: 210,
        capacity: 4,
        image:
          "https://images.unsplash.com/photo-1560066984-138dadb4c035?q=80&w=1600&auto=format&fit=crop",
        amenities: ["2 Queen Beds", "Sofa", "Mini‑Fridge", "Wi‑Fi"],
      },
      {
        id: uid("room"),
        name: "Garden Retreat",
        description:
          "Serene room facing the lush courtyard gardens.",
        price: 160,
        capacity: 2,
        image:
          "https://images.unsplash.com/photo-1505691938895-1758d7feb511?q=80&w=1600&auto=format&fit=crop",
        amenities: ["Queen Bed", "Garden View", "Coffee Maker", "Wi‑Fi"],
      },
      {
        id: uid("room"),
        name: "Penthouse Loft",
        description:
          "Top‑floor loft with floor‑to‑ceiling windows and lounge area.",
        price: 420,
        capacity: 2,
        image:
          "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?q=80&w=1600&auto=format&fit=crop",
        amenities: ["King Bed", "Lounge", "Workspace", "Wi‑Fi"],
      },
      {
        id: uid("room"),
        name: "Twin Comfort",
        description:
          "Bright room with twin beds perfect for friends or colleagues.",
        price: 140,
        capacity: 2,
        image:
          "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?q=80&w=1600&auto=format&fit=crop",
        amenities: ["Twin Beds", "Desk", "Smart TV", "Wi‑Fi"],
      },
    ];
    writeJSON(KEYS.rooms, seedRooms);
  }

  const existingBookings = readJSON<Booking[]>(KEYS.bookings, []);
  if (existingBookings.length === 0) {
    const allUsers = readJSON<User[]>(KEYS.users, []);
    const allRooms = readJSON<Room[]>(KEYS.rooms, []);
    const now = new Date();
    const bookings: Booking[] = [];
    const totalToSeed = Math.min(30, Math.max(0, allUsers.length - 1) * 2);
    for (let i = 0; i < totalToSeed; i++) {
      const user = allUsers[1 + (i % Math.max(1, allUsers.length - 1))]; // skip admin
      const room = allRooms[i % allRooms.length];
      const start = new Date(now);
      start.setDate(now.getDate() + ((i % 10) - 5));
      const nights = 1 + (i % 5);
      const end = new Date(start);
      end.setDate(start.getDate() + nights);
      const guests = Math.min(room.capacity, 1 + (i % room.capacity));
      const total = room.price * nights;
      bookings.push({
        id: uid("bkg"),
        userId: user.id,
        roomId: room.id,
        checkIn: start.toISOString().slice(0, 10),
        checkOut: end.toISOString().slice(0, 10),
        guests,
        total,
        createdAt: new Date().toISOString(),
      });
    }
    writeJSON(KEYS.bookings, bookings);
  }
}

export function getUsers(): User[] {
  return readJSON<User[]>(KEYS.users, []);
}

export function saveUsers(users: User[]) {
  writeJSON(KEYS.users, users);
}

export function registerUser(input: {
  name: string;
  email: string;
  password: string;
}): { user: User } | { error: string } {
  const users = getUsers();
  const exists = users.some((u) => u.email.toLowerCase() === input.email.toLowerCase());
  if (exists) return { error: "Email already registered" };
  const user: User = {
    id: uid("usr"),
    name: input.name.trim() || "Guest",
    email: input.email.trim(),
    password: input.password,
    role: "user",
    createdAt: new Date().toISOString(),
  };
  users.push(user);
  saveUsers(users);
  setSession(user.id);
  return { user };
}

export function authenticate(input: {
  email: string;
  password: string;
}): { user: User } | { error: string } {
  const user = getUsers().find(
    (u) => u.email.toLowerCase() === input.email.toLowerCase() && u.password === input.password,
  );
  if (!user) return { error: "Invalid credentials" };
  setSession(user.id);
  return { user };
}

function setSession(userId: string) {
  writeJSON(KEYS.session, { userId });
}

export function getCurrentUser(): User | null {
  const session = readJSON<{ userId?: string } | null>(KEYS.session, null);
  if (!session?.userId) return null;
  return getUsers().find((u) => u.id === session.userId) ?? null;
}

export function logout() {
  localStorage.removeItem(KEYS.session);
}

export function getRooms(): Room[] {
  return readJSON<Room[]>(KEYS.rooms, []);
}

export function saveRooms(rooms: Room[]) {
  writeJSON(KEYS.rooms, rooms);
}

export function addRoom(input: {
  name: string;
  description: string;
  price: number;
  capacity: number;
  image: string;
  amenities: string[];
}): Room {
  const room: Room = {
    id: uid("room"),
    name: input.name.trim(),
    description: input.description.trim(),
    price: Math.max(0, Math.round(Number(input.price))),
    capacity: Math.max(1, Math.floor(Number(input.capacity))),
    image: input.image.trim(),
    amenities: input.amenities.map((a) => a.trim()).filter(Boolean),
  };
  const rooms = getRooms();
  rooms.push(room);
  saveRooms(rooms);
  return room;
}

export function getBookings(): Booking[] {
  return readJSON<Booking[]>(KEYS.bookings, []);
}

export function saveBookings(bookings: Booking[]) {
  writeJSON(KEYS.bookings, bookings);
}

export function addBooking(input: {
  userId: string;
  roomId: string;
  checkIn: string;
  checkOut: string;
  guests: number;
}): { booking: Booking } {
  const rooms = getRooms();
  const room = rooms.find((r) => r.id === input.roomId);
  if (!room) throw new Error("Room not found");
  const nights = diffNights(input.checkIn, input.checkOut);
  const total = room.price * nights;
  const booking: Booking = {
    id: uid("bkg"),
    userId: input.userId,
    roomId: input.roomId,
    checkIn: input.checkIn,
    checkOut: input.checkOut,
    guests: input.guests,
    total,
    createdAt: new Date().toISOString(),
  };
  const bookings = getBookings();
  bookings.push(booking);
  saveBookings(bookings);
  return { booking };
}

export function getUserBookings(userId: string): Booking[] {
  return getBookings().filter((b) => b.userId === userId);
}
