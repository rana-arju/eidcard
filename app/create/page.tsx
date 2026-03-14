'use client'

import { useRef, useState, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { CardCanvas, type CardCanvasRef } from '@/components/editor/card-canvas'
import { EditorControls } from '@/components/editor/editor-controls'
import { TemplateSelector } from '@/components/editor/template-selector'
import { useCardEditor } from '@/hooks/use-card-editor'
import { Moon, ArrowLeft, Download, Loader2 } from 'lucide-react'
import Link from 'next/link'

function CreatePageContent() {
  const searchParams = useSearchParams()
  const initialTemplateId = searchParams.get('template') || undefined
  
  const {
    cardState,
    currentTemplate,
    updateField,
    setTemplate,
    setUserImage,
    removeImageBackground,
    resetCard,
  } = useCardEditor(initialTemplateId)

  const canvasRef = useRef<CardCanvasRef>(null)
  const [isDownloading, setIsDownloading] = useState(false)

  const handleImagePositionChange = (x: number, y: number) => {
    updateField('imageX', x)
    updateField('imageY', y)
  }

  const handleDownload = async () => {
    if (!canvasRef.current) return
    
    setIsDownloading(true)
    try {
      const dataUrl = await canvasRef.current.exportImage()
      if (dataUrl) {
        const link = document.createElement('a')
        link.download = `eid-card-${Date.now()}.png`
        link.href = dataUrl
        link.click()
      }
    } finally {
      setIsDownloading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
        <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft className="w-5 h-5" />
            <Moon className="w-5 h-5 text-primary" />
            <span className="font-semibold hidden sm:inline">Eid Cards</span>
          </Link>
          
          <Button 
            onClick={handleDownload} 
            disabled={isDownloading}
            className="rounded-full px-6"
          >
            {isDownloading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Exporting...
              </>
            ) : (
              <>
                <Download className="w-4 h-4 mr-2" />
                Download
              </>
            )}
          </Button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid lg:grid-cols-[1fr,380px] gap-6">
          {/* Canvas Preview */}
          <div className="order-1 lg:order-1">
            <div className="sticky top-20">
              <div className="max-w-md mx-auto lg:max-w-lg">
                <CardCanvas
                  ref={canvasRef}
                  cardState={cardState}
                  template={currentTemplate}
                  onImagePositionChange={handleImagePositionChange}
                />
              </div>
            </div>
          </div>

          {/* Controls */}
          <div className="order-2 lg:order-2 flex flex-col gap-4">
            <TemplateSelector
              selectedId={cardState.templateId}
              onSelect={setTemplate}
            />
            
            <EditorControls
              cardState={cardState}
              template={currentTemplate}
              onUpdateField={updateField}
              onSetUserImage={setUserImage}
              onRemoveBackground={removeImageBackground}
              onReset={resetCard}
            />
          </div>
        </div>
      </main>

      {/* Mobile Download Button */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-background/80 backdrop-blur-md border-t border-border lg:hidden">
        <Button 
          onClick={handleDownload} 
          disabled={isDownloading}
          className="w-full rounded-full py-6 text-lg"
          size="lg"
        >
          {isDownloading ? (
            <>
              <Loader2 className="w-5 h-5 mr-2 animate-spin" />
              Exporting...
            </>
          ) : (
            <>
              <Download className="w-5 h-5 mr-2" />
              Download Card
            </>
          )}
        </Button>
      </div>

      {/* Bottom padding for mobile fixed button */}
      <div className="h-24 lg:hidden" />
    </div>
  )
}

export default function CreatePage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    }>
      <CreatePageContent />
    </Suspense>
  )
}
