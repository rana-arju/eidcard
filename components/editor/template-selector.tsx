'use client'

import { templates } from '@/data/templates'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import Image from 'next/image'
import { Check } from 'lucide-react'

interface TemplateSelectorProps {
  selectedId: string
  onSelect: (templateId: string) => void
}

export function TemplateSelector({ selectedId, onSelect }: TemplateSelectorProps) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base">Choose Template</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-3 gap-2">
          {templates.map((template) => (
            <button
              key={template.id}
              onClick={() => onSelect(template.id)}
              className={cn(
                'relative aspect-[4/5] rounded-lg overflow-hidden border-2 transition-all',
                selectedId === template.id
                  ? 'border-primary ring-2 ring-primary/20'
                  : 'border-border hover:border-primary/50'
              )}
            >
              <Image
                src={template.thumbnail}
                alt={template.name}
                fill
                className="object-cover"
              />
              {selectedId === template.id && (
                <div className="absolute inset-0 bg-primary/20 flex items-center justify-center">
                  <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center">
                    <Check className="w-4 h-4 text-primary-foreground" />
                  </div>
                </div>
              )}
            </button>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
