'use client';

import { useState, useMemo, useCallback } from 'react';
import { Plus, Minus, Trash2, Search, Barcode, ShoppingBasket, Printer } from 'lucide-react';
import { useInventory } from '@/contexts/inventory-context';
import type { BillItem, InventoryItem } from '@/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableRow } from '@/components/ui/table';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useToast } from '@/hooks/use-toast';
import { Separator } from '@/components/ui/separator';
import { PrintableBill } from '@/components/printable-bill';

export default function BillingPage() {
  const { inventory, updateStock, getItemById } = useInventory();
  const [bill, setBill] = useState<BillItem[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const { toast } = useToast();
  const [printDate, setPrintDate] = useState('');
  const [printTime, setPrintTime] = useState('');

  const handlePrint = useCallback(() => {
    if (bill.length === 0) {
      toast({
        variant: "destructive",
        title: "Bill is empty",
        description: "Add items to the bill before printing.",
      });
      return;
    }
    const now = new Date();
    setPrintDate(now.toLocaleDateString());
    setPrintTime(now.toLocaleTimeString());
    
    // We need to wait for state to update before printing
    // for the new date/time to be rendered.
    setTimeout(() => {
      window.print();
    }, 100);
  }, [bill, toast]);

  const filteredInventory = useMemo(() => {
    return inventory.filter(item =>
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) && item.stock > 0
    );
  }, [inventory, searchTerm]);

  const addToBill = (item: InventoryItem) => {
    const existingItem = bill.find(billItem => billItem.itemId === item.id);
    if (existingItem) {
      updateBillItemQuantity(item.id, existingItem.quantity + 1);
    } else {
      if (item.stock > 0) {
        setBill([...bill, { itemId: item.id, name: item.name, price: item.price, quantity: 1 }]);
      } else {
        toast({
          variant: "destructive",
          title: "Out of Stock",
          description: `${item.name} is out of stock.`,
        });
      }
    }
  };
  
  const scanItem = (scannedId: string) => {
    if (!scannedId) return;
    const item = getItemById(scannedId);
    if (item) {
      if (item.stock > 0) {
        addToBill(item);
      } else {
         toast({
          variant: "destructive",
          title: "Out of Stock",
          description: `${item.name} is out of stock.`,
        });
      }
    } else {
      toast({
        variant: "destructive",
        title: "Item Not Found",
        description: `No item with ID "${scannedId}" found.`,
      });
    }
  };

  const updateBillItemQuantity = (itemId: string, quantity: number) => {
    const itemInInventory = getItemById(itemId);
    if (!itemInInventory) return;

    if (quantity > itemInInventory.stock) {
      toast({
        variant: "destructive",
        title: "Stock Limit Exceeded",
        description: `Only ${itemInInventory.stock} units of ${itemInInventory.name} available.`,
      });
      quantity = itemInInventory.stock;
    }

    if (quantity <= 0) {
      removeFromBill(itemId);
    } else {
      setBill(bill.map(item =>
        item.itemId === itemId ? { ...item, quantity } : item
      ));
    }
  };

  const removeFromBill = (itemId: string) => {
    setBill(bill.filter(item => item.itemId !== itemId));
  };

  const total = useMemo(() => {
    return bill.reduce((acc, item) => acc + item.price * item.quantity, 0);
  }, [bill]);
  
  const handleCheckout = () => {
    if (bill.length === 0) return;

    const stockUpdates = bill.map(item => ({ itemId: item.itemId, quantity: item.quantity }));
    updateStock(stockUpdates);

    toast({
      title: "Checkout Successful!",
      description: `Bill total: $${total.toFixed(2)}. Inventory updated.`,
    });
    
    setBill([]);
  };

  return (
    <div className="container mx-auto p-4 md:p-6 lg:p-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="font-headline">Select Items</CardTitle>
              <div className="flex flex-col sm:flex-row gap-2 pt-4">
                 <div className="relative flex-grow">
                  <Barcode className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                  <Input 
                    placeholder="Scan or enter item ID..." 
                    className="pl-10"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        scanItem(e.currentTarget.value);
                        e.currentTarget.value = '';
                      }
                    }}
                  />
                 </div>
                 <div className="relative flex-grow">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                  <Input 
                    placeholder="Search for items..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                 </div>
              </div>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[500px]">
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 p-1">
                  {filteredInventory.map(item => (
                    <Card key={item.id} className="flex flex-col hover:shadow-md transition-shadow">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-base font-medium">{item.name}</CardTitle>
                      </CardHeader>
                      <CardContent className="flex-grow">
                        <p className="text-muted-foreground text-sm">In stock: {item.stock}</p>
                        <p className="font-semibold text-lg text-primary">${item.price.toFixed(2)}</p>
                      </CardContent>
                      <CardFooter>
                        <Button className="w-full" variant="outline" onClick={() => addToBill(item)}>
                          <Plus className="mr-2 h-4 w-4" /> Add to Bill
                        </Button>
                      </CardFooter>
                    </Card>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </div>
        
        <div className="lg:col-span-1">
          <Card className="sticky top-20">
            <CardHeader>
              <CardTitle className="font-headline">Current Bill</CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[400px]">
                {bill.length === 0 ? (
                  <div className="text-center text-muted-foreground py-16">
                    <ShoppingBasket className="mx-auto h-12 w-12" />
                    <p className="mt-4">Your bill is empty.</p>
                    <p className="text-sm">Scan an item or add it from the list.</p>
                  </div>
                ) : (
                  <Table>
                    <TableBody>
                      {bill.map(item => (
                        <TableRow key={item.itemId}>
                          <TableCell className="font-medium pr-0">{item.name}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-1">
                              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => updateBillItemQuantity(item.itemId, item.quantity - 1)}>
                                <Minus className="h-4 w-4" />
                              </Button>
                              <span className="w-4 text-center">{item.quantity}</span>
                              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => updateBillItemQuantity(item.itemId, item.quantity + 1)}>
                                <Plus className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                          <TableCell className="text-right">${(item.price * item.quantity).toFixed(2)}</TableCell>
                          <TableCell className="pl-0">
                            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => removeFromBill(item.itemId)}>
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </ScrollArea>
              <Separator className="my-4" />
              <div className="flex justify-between text-xl font-bold px-1">
                <span>Total</span>
                <span>${total.toFixed(2)}</span>
              </div>
            </CardContent>
            <CardFooter className="flex flex-col gap-2">
              <Button size="lg" className="w-full font-headline text-lg" onClick={handleCheckout} disabled={bill.length === 0}>
                Finalize Bill
              </Button>
              <Button size="lg" variant="outline" className="w-full" onClick={handlePrint} disabled={bill.length === 0}>
                <Printer className="mr-2 h-4 w-4" />
                Print Bill
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
      <div id="printable-bill" style={{ position: 'absolute', left: '-9999px', top: 'auto', width: '100%' }}>
        <PrintableBill bill={bill} total={total} date={printDate} time={printTime} />
      </div>
    </div>
  );
}
