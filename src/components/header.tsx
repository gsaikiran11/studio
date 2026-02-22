'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ShoppingBasket, Boxes } from 'lucide-react';

import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

export default function Header() {
  const pathname = usePathname();

  const navLinks = [
    { href: '/', label: 'Billing', icon: ShoppingBasket },
    { href: '/inventory', label: 'Inventory', icon: Boxes },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-14 max-w-screen-2xl items-center">
        <Link href="/" className="mr-6 flex items-center space-x-2">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-6 w-6 text-primary"
          >
            <path d="M21 10.83a2 2 0 0 0-3.33-1.55L4 12.33V19a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-5.5" />
            <path d="M18 9.33V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v5.33" />
            <path d="M12.33 14 10 12h-1" />
            <path d="M15.33 16H14" />
            <path d="m14 14-2 2" />
          </svg>
          <span className="font-bold font-headline text-lg">StockFlow</span>
        </Link>
        <nav className="flex items-center gap-4 text-sm">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                'transition-colors hover:text-foreground/80',
                pathname === link.href ? 'text-foreground font-semibold' : 'text-foreground/60'
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
