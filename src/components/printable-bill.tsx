'use client';

import React from 'react';
import type { BillItem } from '@/types';

interface PrintableBillProps {
  bill: BillItem[];
  total: number;
  date: string;
  time: string;
}

export function PrintableBill({ bill, total, date, time }: PrintableBillProps) {
  return (
    <div className="p-6 bg-white text-black font-mono text-sm">
      <div className="text-center mb-6">
        <h1 className="text-2xl font-bold mb-1">StockFlow</h1>
        <p className="text-xs">123 Market Street, Cityville</p>
        <p className="text-xs">Date: {date} | Time: {time}</p>
      </div>
      <table className="w-full">
        <thead>
          <tr className="border-b-2 border-t-2 border-black">
            <th className="text-left py-1 font-bold">Item</th>
            <th className="text-center py-1 font-bold">Qty</th>
            <th className="text-right py-1 font-bold">Price</th>
            <th className="text-right py-1 font-bold">Amount</th>
          </tr>
        </thead>
        <tbody>
          {bill.map((item) => (
            <tr key={item.itemId} className="border-b border-dashed border-black/50">
              <td className="py-1">{item.name}</td>
              <td className="text-center py-1">{item.quantity}</td>
              <td className="text-right py-1">${item.price.toFixed(2)}</td>
              <td className="text-right py-1">${(item.price * item.quantity).toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="mt-4 text-right">
        <p className="text-lg font-bold">
          TOTAL: ${total.toFixed(2)}
        </p>
      </div>
      <div className="text-center mt-8 text-xs">
        <p>Thank you for your business!</p>
        <p>*************************</p>
      </div>
    </div>
  );
}
