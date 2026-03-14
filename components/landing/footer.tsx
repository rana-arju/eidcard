'use client'

import { Moon } from 'lucide-react'

export function Footer() {
  return (
    <footer className="py-8 px-4 border-t border-border">
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Moon className="w-5 h-5 text-primary" />
          <span className="font-semibold text-foreground">Eid Card Generator</span>
        </div>
        <p className="text-sm text-muted-foreground text-center">
          Create beautiful Eid cards with love. Free to use.
        </p>
      </div>
    </footer>
  )
}
