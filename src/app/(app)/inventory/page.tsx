'use client';

import { useRef } from 'react';
import { useInventory } from '@/contexts/inventory-context';
import type { InventoryItem } from '@/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Upload } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';

function CsvImporter() {
  const { inventory, setInventory } = useInventory();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result;
      if (typeof text !== 'string') return;

      try {
        const rows = text.split('\n').filter(row => row.trim() !== '');
        const header = rows.shift()?.trim().split(',') ?? [];
        if (header.length < 4 || header[0].trim() !== 'id' || header[1].trim() !== 'name' || header[2].trim() !== 'price' || header[3].trim() !== 'stock') {
            throw new Error('Invalid CSV header. Expected: id,name,price,stock');
        }

        const newInventory: InventoryItem[] = rows.map((row, index) => {
          const [id, name, price, stock] = row.split(',');
          if (!id || !name || isNaN(parseFloat(price)) || isNaN(parseInt(stock, 10))) {
            throw new Error(`Invalid data on row ${index + 2}: "${row}"`);
          }
          return {
            id: id.trim(),
            name: name.trim(),
            price: parseFloat(price),
            stock: parseInt(stock, 10),
          };
        });

        setInventory([...inventory, ...newInventory]);
        toast({
          title: 'Import Successful',
          description: `${newInventory.length} items imported to inventory.`,
        });
      } catch (error) {
        toast({
          variant: 'destructive',
          title: 'Import Failed',
          description: error instanceof Error ? error.message : 'An unknown error occurred.',
        });
      } finally {
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
      }
    };
    reader.readAsText(file);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline">Import Inventory</CardTitle>
        <CardDescription>
          Upload a CSV file to populate the inventory. The file must have a header row: id,name,price,stock.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-center space-x-2">
          <label htmlFor="csv-upload" className="sr-only">Upload CSV</label>
          <Input
            id="csv-upload"
            ref={fileInputRef}
            type="file"
            accept=".csv"
            onChange={handleFileChange}
            className="hidden"
          />
          <Button onClick={() => fileInputRef.current?.click()}>
            <Upload className="mr-2 h-4 w-4" />
            Upload CSV
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

const addItemSchema = z.object({
  name: z.string().min(1, "Name is required"),
  price: z.coerce.number().min(0.01, "Price must be greater than 0"),
  stock: z.coerce.number().int().min(0, "Stock can't be negative"),
});

function AddItemForm() {
  const { inventory, setInventory } = useInventory();
  const { toast } = useToast();
  
  const form = useForm<z.infer<typeof addItemSchema>>({
    resolver: zodResolver(addItemSchema),
    defaultValues: {
      name: "",
      price: 0,
      stock: 0,
    },
  });

  function onSubmit(values: z.infer<typeof addItemSchema>) {
    const newItem: InventoryItem = {
      id: `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
      name: values.name,
      price: values.price,
      stock: values.stock,
    };
    setInventory([...inventory, newItem]);
    toast({
      title: "Item Added",
      description: `${newItem.name} has been added to the inventory.`,
    });
    form.reset();
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline">Add Item Manually</CardTitle>
        <CardDescription>
          Fill out the form below to add a new item to your inventory.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Item Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Organic Bananas" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="price"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Price ($)</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.01" placeholder="e.g., 0.99" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="stock"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Stock Quantity</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="e.g., 150" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <Button type="submit">Add Item</Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}


function InventoryList() {
  const { inventory } = useInventory();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline">Current Inventory</CardTitle>
        <CardDescription>
          A real-time overview of all items in stock.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="border rounded-lg">
          <ScrollArea className="h-[60vh]">
            <Table>
              <TableHeader className="sticky top-0 bg-card z-10">
                <TableRow>
                  <TableHead className="w-[100px]">ID</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead className="w-[100px]">Price</TableHead>
                  <TableHead className="text-right w-[100px]">Quantity</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {inventory.length > 0 ? inventory.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-mono text-xs">{item.id}</TableCell>
                    <TableCell className="font-medium">{item.name}</TableCell>
                    <TableCell>${item.price.toFixed(2)}</TableCell>
                    <TableCell className="text-right">{item.stock}</TableCell>
                  </TableRow>
                )) : (
                  <TableRow>
                      <TableCell colSpan={4} className="h-24 text-center">
                          No items in inventory. Use the importer above to add items.
                      </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </ScrollArea>
        </div>
      </CardContent>
    </Card>
  );
}

export default function InventoryPage() {
  return (
    <div className="container mx-auto p-4 md:p-6 lg:p-8 space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <CsvImporter />
        <AddItemForm />
      </div>
      <InventoryList />
    </div>
  );
}
