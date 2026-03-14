'use client'

import { Moon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import Link from 'next/link'

export function Header() {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border/50">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <Moon className="w-6 h-6 text-primary" />
          <span className="font-serif font-bold text-lg text-foreground">Eid Cards</span>
        </Link>
        
        <Link href="/create">
          <Button className="rounded-full px-6">
            Create Card
          </Button>
        </Link>
      </div>
    </header>
  )
}
