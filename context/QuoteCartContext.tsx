'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { z } from 'zod';
import { QUOTE_LIMITS } from '@/lib/validations/quote';

export const QUOTE_CART_STORAGE_KEY = 'faremant:quote-cart:v1';

const storedItemSchema = z.object({
  productId: z.string().uuid(),
  slug: z.string().min(1).max(200),
  name: z.string().min(1).max(160),
  sku: z.string().min(1).max(60),
  image: z.string().max(2048).nullable(),
  quantity: z.number().int().min(1).max(QUOTE_LIMITS.maxQuantity),
  notes: z.string().max(QUOTE_LIMITS.maxItemNotes),
});

const storedCartSchema = z.object({
  version: z.literal(1),
  items: z.array(storedItemSchema).max(QUOTE_LIMITS.maxItems),
});

export type QuoteCartItem = z.infer<typeof storedItemSchema>;
export type AddQuoteItemInput = Omit<QuoteCartItem, 'quantity' | 'notes'>;
export type AddItemResult = 'added' | 'updated' | 'limit';

type QuoteCartContextValue = {
  items: QuoteCartItem[];
  /** false durante el render del servidor y el primer render del cliente. */
  isHydrated: boolean;
  /** Total de equipos (suma de cantidades). */
  totalUnits: number;
  /** Cantidad de líneas distintas en el listado. */
  lineCount: number;
  addItem: (input: AddQuoteItemInput, quantity?: number) => AddItemResult;
  updateQuantity: (productId: string, quantity: number) => void;
  updateNotes: (productId: string, notes: string) => void;
  removeItem: (productId: string) => void;
  clear: () => void;
  hasItem: (productId: string) => boolean;
};

const QuoteCartContext = createContext<QuoteCartContextValue | null>(null);

function clampQuantity(value: number): number {
  if (!Number.isFinite(value)) return 1;
  return Math.min(QUOTE_LIMITS.maxQuantity, Math.max(1, Math.trunc(value)));
}

function readStorage(): QuoteCartItem[] {
  try {
    const raw = window.localStorage.getItem(QUOTE_CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = storedCartSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data.items : [];
  } catch {
    return [];
  }
}

function writeStorage(items: QuoteCartItem[]): void {
  try {
    if (items.length === 0) {
      window.localStorage.removeItem(QUOTE_CART_STORAGE_KEY);
      return;
    }
    window.localStorage.setItem(QUOTE_CART_STORAGE_KEY, JSON.stringify({ version: 1, items }));
  } catch {
    // Almacenamiento no disponible (modo privado, cuota llena): el carrito sigue en memoria.
  }
}

export function QuoteCartProvider({ children }: { children: ReactNode }) {
  // El estado inicial es idéntico en servidor y cliente para evitar errores de hidratación.
  const [items, setItems] = useState<QuoteCartItem[]>([]);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    setItems(readStorage());
    setIsHydrated(true);
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    writeStorage(items);
  }, [items, isHydrated]);

  // Sincroniza el listado entre pestañas abiertas.
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === QUOTE_CART_STORAGE_KEY || event.key === null) {
        setItems(readStorage());
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const addItem = useCallback(
    (input: AddQuoteItemInput, quantity = 1): AddItemResult => {
      const qty = clampQuantity(quantity);
      const existing = items.find((item) => item.productId === input.productId);

      if (!existing && items.length >= QUOTE_LIMITS.maxItems) return 'limit';

      setItems((previous) => {
        const found = previous.find((item) => item.productId === input.productId);
        if (found) {
          return previous.map((item) =>
            item.productId === input.productId
              ? { ...item, quantity: clampQuantity(item.quantity + qty) }
              : item,
          );
        }
        if (previous.length >= QUOTE_LIMITS.maxItems) return previous;
        return [...previous, { ...input, quantity: qty, notes: '' }];
      });

      return existing ? 'updated' : 'added';
    },
    [items],
  );

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    const qty = clampQuantity(quantity);
    setItems((previous) =>
      previous.map((item) => (item.productId === productId ? { ...item, quantity: qty } : item)),
    );
  }, []);

  const updateNotes = useCallback((productId: string, notes: string) => {
    const trimmed = notes.slice(0, QUOTE_LIMITS.maxItemNotes);
    setItems((previous) =>
      previous.map((item) => (item.productId === productId ? { ...item, notes: trimmed } : item)),
    );
  }, []);

  const removeItem = useCallback((productId: string) => {
    setItems((previous) => previous.filter((item) => item.productId !== productId));
  }, []);

  const clear = useCallback(() => setItems([]), []);

  const hasItem = useCallback(
    (productId: string) => items.some((item) => item.productId === productId),
    [items],
  );

  const value = useMemo<QuoteCartContextValue>(
    () => ({
      items,
      isHydrated,
      totalUnits: items.reduce((sum, item) => sum + item.quantity, 0),
      lineCount: items.length,
      addItem,
      updateQuantity,
      updateNotes,
      removeItem,
      clear,
      hasItem,
    }),
    [items, isHydrated, addItem, updateQuantity, updateNotes, removeItem, clear, hasItem],
  );

  return <QuoteCartContext.Provider value={value}>{children}</QuoteCartContext.Provider>;
}

export function useQuoteCart(): QuoteCartContextValue {
  const context = useContext(QuoteCartContext);
  if (!context) {
    throw new Error('useQuoteCart debe usarse dentro de <QuoteCartProvider>');
  }
  return context;
}
