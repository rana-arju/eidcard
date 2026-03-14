'use client'

import { useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import { Switch } from '@/components/ui/switch'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { Upload, RotateCcw, ImageIcon, Loader2 } from 'lucide-react'
import type { CardState, TemplateConfig } from '@/lib/types'

interface EditorControlsProps {
  cardState: CardState
  template: TemplateConfig
  onUpdateField: <K extends keyof CardState>(field: K, value: CardState[K]) => void
  onSetUserImage: (image: string | null) => void
  onRemoveBackground: () => Promise<void>
  onReset: () => void
}

export function EditorControls({
  cardState,
  template,
  onUpdateField,
  onSetUserImage,
  onRemoveBackground,
  onReset,
}: EditorControlsProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (event) => {
        onSetUserImage(event.target?.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Image Upload */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <ImageIcon className="w-4 h-4" />
            Your Photo
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            className="hidden"
          />
          <Button
            variant="outline"
            className="w-full"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload className="w-4 h-4 mr-2" />
            {cardState.userImage ? 'Change Photo' : 'Upload Photo'}
          </Button>

          {cardState.userImage && (
            <>
              <div className="flex flex-col gap-2">
                <Label className="text-sm">Zoom</Label>
                <Slider
                  value={[cardState.imageScale]}
                  min={0.5}
                  max={2}
                  step={0.05}
                  onValueChange={([value]) => onUpdateField('imageScale', value)}
                />
              </div>
              <Button
                variant="secondary"
                className="w-full mt-1 bg-primary/10 hover:bg-primary/20 text-primary border-primary/20"
                onClick={onRemoveBackground}
                disabled={cardState.isRemovingBackground}
              >
                {cardState.isRemovingBackground ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Removing Background...
                  </>
                ) : (
                  <>
                    <ImageIcon className="w-4 h-4 mr-2" />
                    Remove Background
                  </>
                )}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onSetUserImage(null)}
                className="text-destructive hover:text-destructive mt-1"
                disabled={cardState.isRemovingBackground}
              >
                Remove Photo
              </Button>
            </>
          )}
        </CardContent>
      </Card>

      {/* Text Controls */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Customize Text</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          {/* Title */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="title" className="text-sm">Title</Label>
              <Switch
                checked={cardState.showTitle}
                onCheckedChange={(checked) => onUpdateField('showTitle', checked)}
              />
            </div>
            {cardState.showTitle && (
              <div className="flex flex-col gap-3 pt-1">
                <Input
                  id="title"
                  value={cardState.title}
                  onChange={(e) => onUpdateField('title', e.target.value)}
                  placeholder="Eid Mubarak"
                />
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-2">
                    <Label className="text-xs text-muted-foreground">Size: {cardState.titleFontSize}px</Label>
                    <Slider
                      value={[cardState.titleFontSize]}
                      min={20}
                      max={150}
                      step={1}
                      onValueChange={([value]) => onUpdateField('titleFontSize', value)}
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label className="text-xs text-muted-foreground">Color</Label>
                    <div className="flex items-center gap-2">
                      <Input
                        type="color"
                        value={cardState.titleColor}
                        onChange={(e) => onUpdateField('titleColor', e.target.value)}
                        className="w-10 h-8 p-1 cursor-pointer"
                      />
                      <span className="text-xs font-mono uppercase">{cardState.titleColor}</span>
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-2">
                    <Label className="text-xs text-muted-foreground">X Position: {Math.round(cardState.titleX)}</Label>
                    <Slider
                      value={[cardState.titleX]}
                      min={0}
                      max={template.canvasWidth}
                      step={1}
                      onValueChange={([value]) => onUpdateField('titleX', value)}
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label className="text-xs text-muted-foreground">Y Position: {Math.round(cardState.titleY)}</Label>
                    <Slider
                      value={[cardState.titleY]}
                      min={0}
                      max={template.canvasHeight}
                      step={1}
                      onValueChange={([value]) => onUpdateField('titleY', value)}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Message */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="message" className="text-sm">Message</Label>
              <Switch
                checked={cardState.showMessage}
                onCheckedChange={(checked) => onUpdateField('showMessage', checked)}
              />
            </div>
            {cardState.showMessage && (
              <div className="flex flex-col gap-3 pt-1">
                <Textarea
                  id="message"
                  value={cardState.message}
                  onChange={(e) => onUpdateField('message', e.target.value)}
                  placeholder="Your blessing message"
                  rows={2}
                />
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-2">
                    <Label className="text-xs text-muted-foreground">Size: {cardState.messageFontSize}px</Label>
                    <Slider
                      value={[cardState.messageFontSize]}
                      min={10}
                      max={100}
                      step={1}
                      onValueChange={([value]) => onUpdateField('messageFontSize', value)}
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label className="text-xs text-muted-foreground">Color</Label>
                    <div className="flex items-center gap-2">
                      <Input
                        type="color"
                        value={cardState.messageColor}
                        onChange={(e) => onUpdateField('messageColor', e.target.value)}
                        className="w-10 h-8 p-1 cursor-pointer"
                      />
                      <span className="text-xs font-mono uppercase">{cardState.messageColor}</span>
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-2">
                    <Label className="text-xs text-muted-foreground">X Position: {Math.round(cardState.messageX)}</Label>
                    <Slider
                      value={[cardState.messageX]}
                      min={0}
                      max={template.canvasWidth}
                      step={1}
                      onValueChange={([value]) => onUpdateField('messageX', value)}
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label className="text-xs text-muted-foreground">Y Position: {Math.round(cardState.messageY)}</Label>
                    <Slider
                      value={[cardState.messageY]}
                      min={0}
                      max={template.canvasHeight}
                      step={1}
                      onValueChange={([value]) => onUpdateField('messageY', value)}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Sender Name */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="sender" className="text-sm">From</Label>
              <Switch
                checked={cardState.showSender}
                onCheckedChange={(checked) => onUpdateField('showSender', checked)}
              />
            </div>
            {cardState.showSender && (
              <div className="flex flex-col gap-3 pt-1">
                <Input
                  id="sender"
                  value={cardState.senderName}
                  onChange={(e) => onUpdateField('senderName', e.target.value)}
                  placeholder="Your Name"
                />
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-2">
                    <Label className="text-xs text-muted-foreground">Size: {cardState.senderFontSize}px</Label>
                    <Slider
                      value={[cardState.senderFontSize]}
                      min={10}
                      max={100}
                      step={1}
                      onValueChange={([value]) => onUpdateField('senderFontSize', value)}
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label className="text-xs text-muted-foreground">Color</Label>
                    <div className="flex items-center gap-2">
                      <Input
                        type="color"
                        value={cardState.senderColor}
                        onChange={(e) => onUpdateField('senderColor', e.target.value)}
                        className="w-10 h-8 p-1 cursor-pointer"
                      />
                      <span className="text-xs font-mono uppercase">{cardState.senderColor}</span>
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-2">
                    <Label className="text-xs text-muted-foreground">X Position: {Math.round(cardState.senderX)}</Label>
                    <Slider
                      value={[cardState.senderX]}
                      min={0}
                      max={template.canvasWidth}
                      step={1}
                      onValueChange={([value]) => onUpdateField('senderX', value)}
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label className="text-xs text-muted-foreground">Y Position: {Math.round(cardState.senderY)}</Label>
                    <Slider
                      value={[cardState.senderY]}
                      min={0}
                      max={template.canvasHeight}
                      step={1}
                      onValueChange={([value]) => onUpdateField('senderY', value)}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Reset */}
      <Button variant="outline" onClick={onReset} className="w-full">
        <RotateCcw className="w-4 h-4 mr-2" />
        Reset Card
      </Button>
    </div>
  )
}
