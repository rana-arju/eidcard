'use client'

import { useEffect, useRef, useState, useCallback, forwardRef, useImperativeHandle } from 'react'
import type { CardState, TemplateConfig } from '@/lib/types'

interface CardCanvasProps {
  cardState: CardState
  template: TemplateConfig
  onImagePositionChange?: (x: number, y: number) => void
  className?: string
}

export interface CardCanvasRef {
  exportImage: () => Promise<string | null>
}

export const CardCanvas = forwardRef<CardCanvasRef, CardCanvasProps>(
  function CardCanvas({ cardState, template, onImagePositionChange, className }, ref) {
    const canvasRef = useRef<HTMLCanvasElement>(null)
    const containerRef = useRef<HTMLDivElement>(null)
    const [scale, setScale] = useState(1)
    const [isDragging, setIsDragging] = useState(false)
    const [dragStart, setDragStart] = useState({ x: 0, y: 0 })
    const [bgImage, setBgImage] = useState<HTMLImageElement | null>(null)
    const [userImage, setUserImage] = useState<HTMLImageElement | null>(null)

    // Calculate scale to fit container
    useEffect(() => {
      const updateScale = () => {
        if (containerRef.current) {
          const containerWidth = containerRef.current.offsetWidth
          const newScale = containerWidth / template.canvasWidth
          setScale(newScale)
        }
      }
      
      updateScale()
      window.addEventListener('resize', updateScale)
      return () => window.removeEventListener('resize', updateScale)
    }, [template.canvasWidth])

    // Load background image
    useEffect(() => {
      const img = new Image()
      img.crossOrigin = 'anonymous'
      img.onload = () => setBgImage(img)
      img.src = template.background
    }, [template.background])

    // Load user image
    useEffect(() => {
      if (cardState.userImage) {
        const img = new Image()
        img.crossOrigin = 'anonymous'
        img.onload = () => setUserImage(img)
        img.src = cardState.userImage
      } else {
        setUserImage(null)
      }
    }, [cardState.userImage])

    // Draw canvas
    const drawCanvas = useCallback((exportMode = false) => {
      const canvas = canvasRef.current
      if (!canvas) return

      const ctx = canvas.getContext('2d')
      if (!ctx) return

      const currentScale = exportMode ? 1 : scale
      canvas.width = template.canvasWidth * currentScale
      canvas.height = template.canvasHeight * currentScale

      ctx.scale(currentScale, currentScale)

      // Draw background
      if (bgImage) {
        ctx.drawImage(bgImage, 0, 0, template.canvasWidth, template.canvasHeight)
      } else {
        ctx.fillStyle = '#f5f5f5'
        ctx.fillRect(0, 0, template.canvasWidth, template.canvasHeight)
      }

      // Draw user image in slot
      if (userImage) {
        const slot = template.imageSlot
        ctx.save()

        // Create clipping path
        if (slot.clipType === 'circle') {
          const centerX = slot.x + slot.width / 2
          const centerY = slot.y + slot.height / 2
          const radius = Math.min(slot.width, slot.height) / 2
          ctx.beginPath()
          ctx.arc(centerX, centerY, radius, 0, Math.PI * 2)
          ctx.clip()
        } else if (slot.clipType === 'roundedRect') {
          ctx.beginPath()
          const radius = slot.borderRadius
          ctx.moveTo(slot.x + radius, slot.y)
          ctx.lineTo(slot.x + slot.width - radius, slot.y)
          ctx.quadraticCurveTo(slot.x + slot.width, slot.y, slot.x + slot.width, slot.y + radius)
          ctx.lineTo(slot.x + slot.width, slot.y + slot.height - radius)
          ctx.quadraticCurveTo(slot.x + slot.width, slot.y + slot.height, slot.x + slot.width - radius, slot.y + slot.height)
          ctx.lineTo(slot.x + radius, slot.y + slot.height)
          ctx.quadraticCurveTo(slot.x, slot.y + slot.height, slot.x, slot.y + slot.height - radius)
          ctx.lineTo(slot.x, slot.y + radius)
          ctx.quadraticCurveTo(slot.x, slot.y, slot.x + radius, slot.y)
          ctx.closePath()
          ctx.clip()
        } else {
          ctx.beginPath()
          ctx.rect(slot.x, slot.y, slot.width, slot.height)
          ctx.clip()
        }

        // Calculate cover fit
        const imgRatio = userImage.width / userImage.height
        const slotRatio = slot.width / slot.height
        
        let drawWidth, drawHeight
        if (imgRatio > slotRatio) {
          drawHeight = slot.height * cardState.imageScale
          drawWidth = drawHeight * imgRatio
        } else {
          drawWidth = slot.width * cardState.imageScale
          drawHeight = drawWidth / imgRatio
        }

        const drawX = slot.x + (slot.width - drawWidth) / 2 + cardState.imageX
        const drawY = slot.y + (slot.height - drawHeight) / 2 + cardState.imageY

        ctx.drawImage(userImage, drawX, drawY, drawWidth, drawHeight)
        ctx.restore()
      }

      // Draw texts
      const drawText = (
        text: string,
        field: 'title' | 'message' | 'sender',
        visible: boolean
      ) => {
        if (!visible || !text) return

        const config = field === 'title' 
          ? template.titleConfig 
          : field === 'message'
          ? template.messageConfig
          : template.senderConfig

        const fontSize = cardState[`${field}${field === 'sender' ? 'Name' : ''}`.replace('Name', 'FontSize') as keyof CardState] as number
        const color = cardState[`${field}${field === 'sender' ? 'Name' : ''}`.replace('Name', 'Color') as keyof CardState] as string
        const x = cardState[`${field}${field === 'sender' ? 'Name' : ''}`.replace('Name', 'X') as keyof CardState] as number
        const y = cardState[`${field}${field === 'sender' ? 'Name' : ''}`.replace('Name', 'Y') as keyof CardState] as number
        
        ctx.save()
        ctx.font = `bold ${fontSize}px ${config.fontFamily}`
        ctx.fillStyle = color
        ctx.textAlign = config.align
        ctx.textBaseline = 'middle'

        // Word wrap
        const words = text.split(' ')
        const lines: string[] = []
        let currentLine = ''

        words.forEach(word => {
          const testLine = currentLine ? `${currentLine} ${word}` : word
          const metrics = ctx.measureText(testLine)
          if (metrics.width > config.width && currentLine) {
            lines.push(currentLine)
            currentLine = word
          } else {
            currentLine = testLine
          }
        })
        if (currentLine) lines.push(currentLine)

        const lineHeight = fontSize * 1.3
        const startY = y - (lines.length - 1) * lineHeight / 2

        lines.forEach((line, i) => {
          ctx.fillText(line, x, startY + i * lineHeight)
        })
        ctx.restore()
      }

      drawText(cardState.title, 'title', cardState.showTitle)
      drawText(cardState.message, 'message', cardState.showMessage)
      drawText(cardState.senderName, 'sender', cardState.showSender)
    }, [bgImage, userImage, cardState, template, scale])

    useEffect(() => {
      drawCanvas()
    }, [drawCanvas])

    // Export function
    useImperativeHandle(ref, () => ({
      exportImage: async () => {
        const exportCanvas = document.createElement('canvas')
        exportCanvas.width = template.canvasWidth
        exportCanvas.height = template.canvasHeight
        const ctx = exportCanvas.getContext('2d')
        if (!ctx) return null

        // Draw background
        if (bgImage) {
          ctx.drawImage(bgImage, 0, 0, template.canvasWidth, template.canvasHeight)
        }

        // Draw user image
        if (userImage) {
          const slot = template.imageSlot
          ctx.save()

          if (slot.clipType === 'circle') {
            const centerX = slot.x + slot.width / 2
            const centerY = slot.y + slot.height / 2
            const radius = Math.min(slot.width, slot.height) / 2
            ctx.beginPath()
            ctx.arc(centerX, centerY, radius, 0, Math.PI * 2)
            ctx.clip()
          } else if (slot.clipType === 'roundedRect') {
            ctx.beginPath()
            const radius = slot.borderRadius
            ctx.moveTo(slot.x + radius, slot.y)
            ctx.lineTo(slot.x + slot.width - radius, slot.y)
            ctx.quadraticCurveTo(slot.x + slot.width, slot.y, slot.x + slot.width, slot.y + radius)
            ctx.lineTo(slot.x + slot.width, slot.y + slot.height - radius)
            ctx.quadraticCurveTo(slot.x + slot.width, slot.y + slot.height, slot.x + slot.width - radius, slot.y + slot.height)
            ctx.lineTo(slot.x + radius, slot.y + slot.height)
            ctx.quadraticCurveTo(slot.x, slot.y + slot.height, slot.x, slot.y + slot.height - radius)
            ctx.lineTo(slot.x, slot.y + radius)
            ctx.quadraticCurveTo(slot.x, slot.y, slot.x + radius, slot.y)
            ctx.closePath()
            ctx.clip()
          } else {
            ctx.beginPath()
            ctx.rect(slot.x, slot.y, slot.width, slot.height)
            ctx.clip()
          }

          const imgRatio = userImage.width / userImage.height
          const slotRatio = slot.width / slot.height
          
          let drawWidth, drawHeight
          if (imgRatio > slotRatio) {
            drawHeight = slot.height * cardState.imageScale
            drawWidth = drawHeight * imgRatio
          } else {
            drawWidth = slot.width * cardState.imageScale
            drawHeight = drawWidth / imgRatio
          }

          const drawX = slot.x + (slot.width - drawWidth) / 2 + cardState.imageX
          const drawY = slot.y + (slot.height - drawHeight) / 2 + cardState.imageY

          ctx.drawImage(userImage, drawX, drawY, drawWidth, drawHeight)
          ctx.restore()
        }

        // Draw texts
        const drawText = (
          text: string,
          field: 'title' | 'message' | 'sender',
          visible: boolean
        ) => {
          if (!visible || !text) return
          
          const config = field === 'title' 
            ? template.titleConfig 
            : field === 'message'
            ? template.messageConfig
            : template.senderConfig

          const fontSize = cardState[`${field}${field === 'sender' ? 'Name' : ''}`.replace('Name', 'FontSize') as keyof CardState] as number
          const color = cardState[`${field}${field === 'sender' ? 'Name' : ''}`.replace('Name', 'Color') as keyof CardState] as string
          const x = cardState[`${field}${field === 'sender' ? 'Name' : ''}`.replace('Name', 'X') as keyof CardState] as number
          const y = cardState[`${field}${field === 'sender' ? 'Name' : ''}`.replace('Name', 'Y') as keyof CardState] as number

          ctx.save()
          ctx.font = `bold ${fontSize}px ${config.fontFamily}`
          ctx.fillStyle = color
          ctx.textAlign = config.align
          ctx.textBaseline = 'middle'

          const words = text.split(' ')
          const lines: string[] = []
          let currentLine = ''

          words.forEach(word => {
            const testLine = currentLine ? `${currentLine} ${word}` : word
            const metrics = ctx.measureText(testLine)
            if (metrics.width > config.width && currentLine) {
              lines.push(currentLine)
              currentLine = word
            } else {
              currentLine = testLine
            }
          })
          if (currentLine) lines.push(currentLine)

          const lineHeight = fontSize * 1.3
          const startY = y - (lines.length - 1) * lineHeight / 2

          lines.forEach((line, i) => {
            ctx.fillText(line, x, startY + i * lineHeight)
          })
          ctx.restore()
        }

        drawText(cardState.title, 'title', cardState.showTitle)
        drawText(cardState.message, 'message', cardState.showMessage)
        drawText(cardState.senderName, 'sender', cardState.showSender)

        return exportCanvas.toDataURL('image/png', 1.0)
      }
    }), [bgImage, userImage, cardState, template])

    // Handle drag for image repositioning
    const handleMouseDown = (e: React.MouseEvent) => {
      if (!userImage) return
      setIsDragging(true)
      const rect = canvasRef.current?.getBoundingClientRect()
      if (rect) {
        setDragStart({
          x: e.clientX - cardState.imageX * scale,
          y: e.clientY - cardState.imageY * scale
        })
      }
    }

    const handleMouseMove = (e: React.MouseEvent) => {
      if (!isDragging || !onImagePositionChange) return
      const newX = (e.clientX - dragStart.x) / scale
      const newY = (e.clientY - dragStart.y) / scale
      onImagePositionChange(newX, newY)
    }

    const handleMouseUp = () => {
      setIsDragging(false)
    }

    const handleTouchStart = (e: React.TouchEvent) => {
      if (!userImage || e.touches.length !== 1) return
      setIsDragging(true)
      const touch = e.touches[0]
      setDragStart({
        x: touch.clientX - cardState.imageX * scale,
        y: touch.clientY - cardState.imageY * scale
      })
    }

    const handleTouchMove = (e: React.TouchEvent) => {
      if (!isDragging || !onImagePositionChange || e.touches.length !== 1) return
      const touch = e.touches[0]
      const newX = (touch.clientX - dragStart.x) / scale
      const newY = (touch.clientY - dragStart.y) / scale
      onImagePositionChange(newX, newY)
    }

    const handleTouchEnd = () => {
      setIsDragging(false)
    }

    return (
      <div 
        ref={containerRef} 
        className={`relative w-full ${className}`}
        style={{ aspectRatio: `${template.canvasWidth}/${template.canvasHeight}` }}
      >
        <canvas
          ref={canvasRef}
          className={`w-full h-full rounded-lg shadow-lg ${userImage ? 'cursor-move' : ''}`}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        />
        {userImage && (
          <div className="absolute bottom-2 left-2 right-2 text-center text-xs text-muted-foreground bg-background/80 rounded px-2 py-1">
            Drag to reposition your photo
          </div>
        )}
      </div>
    )
  }
)
