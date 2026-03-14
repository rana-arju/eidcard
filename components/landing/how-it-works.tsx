'use client'

import { Upload, Palette, Download } from 'lucide-react'

const steps = [
  {
    icon: Palette,
    title: 'Choose Template',
    description: 'Browse our beautiful collection of Eid card templates',
  },
  {
    icon: Upload,
    title: 'Add Your Photo',
    description: 'Upload your image and position it perfectly',
  },
  {
    icon: Download,
    title: 'Download & Share',
    description: 'Get your card in high quality and share with loved ones',
  },
]

export function HowItWorks() {
  return (
    <section className="py-16 md:py-24 px-4 bg-secondary/30">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-4 text-balance">
            How It Works
          </h2>
          <p className="text-lg text-muted-foreground text-pretty">
            Create your personalized Eid card in three simple steps
          </p>
        </div>
        
        <div className="grid md:grid-cols-3 gap-8">
          {steps.map((step, index) => (
            <div key={index} className="text-center">
              <div className="relative inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
                <step.icon className="w-7 h-7 text-primary" />
                <span className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-primary text-primary-foreground text-sm font-bold flex items-center justify-center">
                  {index + 1}
                </span>
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-2">{step.title}</h3>
              <p className="text-muted-foreground">{step.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
