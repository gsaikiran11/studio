'use client';

import type { ReactNode } from 'react';
import { createContext, useContext, useState, useCallback } from 'react';
import type { InventoryItem } from '@/types';

const initialInventory: InventoryItem[] = [
  { id: '1', name: 'Organic Apples', price: 2.5, stock: 100 },
  { id: '2', name: 'Whole Wheat Bread', price: 3.0, stock: 50 },
  { id: '3', name: 'Almond Milk', price: 4.25, stock: 75 },
  { id: '4', name: 'Avocado', price: 1.75, stock: 80 },
  { id: '5', name: 'Quinoa', price: 5.5, stock: 40 },
  { id: '6', name: 'Spinach', price: 2.0, stock: 60 },
  { id: '7', name: 'Free-Range Eggs', price: 4.99, stock: 30 },
  { id: '8', name: 'Artisanal Cheese', price: 8.00, stock: 25 },
];

interface InventoryContextType {
  inventory: InventoryItem[];
  setInventory: (items: InventoryItem[]) => void;
  updateStock: (updates: { itemId: string; quantity: number }[]) => void;
  getItemById: (id: string) => InventoryItem | undefined;
}

const InventoryContext = createContext<InventoryContextType | undefined>(undefined);

export function InventoryProvider({ children }: { children: ReactNode }) {
  const [inventory, setInventory] = useState<InventoryItem[]>(initialInventory);

  const updateStock = useCallback((updates: { itemId: string; quantity: number }[]) => {
    setInventory((currentInventory) => {
      const newInventory = [...currentInventory];
      updates.forEach(({ itemId, quantity }) => {
        const itemIndex = newInventory.findIndex((item) => item.id === itemId);
        if (itemIndex !== -1) {
          newInventory[itemIndex] = {
            ...newInventory[itemIndex],
            stock: newInventory[itemIndex].stock - quantity,
          };
        }
      });
      return newInventory;
    });
  }, []);

  const getItemById = useCallback((id: string) => {
    return inventory.find(item => item.id === id);
  }, [inventory]);

  const value = { inventory, setInventory, updateStock, getItemById };

  return (
    <InventoryContext.Provider value={value}>
      {children}
    </InventoryContext.Provider>
  );
}

export function useInventory() {
  const context = useContext(InventoryContext);
  if (context === undefined) {
    throw new Error('useInventory must be used within an InventoryProvider');
  }
  return context;
}
