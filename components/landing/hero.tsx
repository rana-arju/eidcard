'use client'

import { Button } from '@/components/ui/button'
import { ArrowRight, Sparkles } from 'lucide-react'
import Link from 'next/link'

export function Hero() {
  return (
    <section className="relative min-h-[90vh] flex items-center justify-center px-4 py-16 overflow-hidden">
      {/* Background decorations */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-secondary/40 via-background to-background" />
      
      {/* Decorative elements */}
      <div className="absolute top-20 left-10 w-20 h-20 rounded-full bg-accent/20 blur-2xl" />
      <div className="absolute bottom-40 right-10 w-32 h-32 rounded-full bg-primary/10 blur-3xl" />
      <div className="absolute top-1/3 right-1/4 w-16 h-16 rounded-full bg-secondary/50 blur-xl" />
      
      <div className="relative z-10 max-w-4xl mx-auto text-center">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-secondary/60 text-secondary-foreground mb-6">
          <Sparkles className="w-4 h-4" />
          <span className="text-sm font-medium">Create Beautiful Eid Cards</span>
        </div>
        
        <h1 className="text-4xl md:text-6xl lg:text-7xl font-serif font-bold text-foreground mb-6 leading-tight text-balance">
          Share the Joy of{' '}
          <span className="text-primary">Eid Mubarak</span>
        </h1>
        
        <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed text-pretty">
          Create personalized Eid greeting cards with your own photos. Choose from beautiful templates, 
          customize your message, and share blessings with loved ones.
        </p>
        
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link href="/create">
            <Button size="lg" className="text-lg px-8 py-6 rounded-full shadow-lg hover:shadow-xl transition-all">
              Start Creating
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
          </Link>
          <Link href="#templates">
            <Button variant="outline" size="lg" className="text-lg px-8 py-6 rounded-full">
              View Templates
            </Button>
          </Link>
        </div>
        
        {/* Stats */}
        <div className="mt-16 grid grid-cols-3 gap-8 max-w-md mx-auto">
          <div className="text-center">
            <div className="text-2xl md:text-3xl font-bold text-primary">6+</div>
            <div className="text-sm text-muted-foreground">Templates</div>
          </div>
          <div className="text-center">
            <div className="text-2xl md:text-3xl font-bold text-primary">Free</div>
            <div className="text-sm text-muted-foreground">To Use</div>
          </div>
          <div className="text-center">
            <div className="text-2xl md:text-3xl font-bold text-primary">HD</div>
            <div className="text-sm text-muted-foreground">Downloads</div>
          </div>
        </div>
      </div>
    </section>
  )
}
