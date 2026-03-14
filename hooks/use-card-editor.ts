'use client'

import { useState, useCallback } from 'react'
import type { CardState } from '@/lib/types'
import { templates } from '@/data/templates'

const defaultCardState: CardState = {
  templateId: templates[0].id,
  userImage: null,
  imageScale: 1,
  imageX: 0,
  imageY: 0,
  title: 'Eid Mubarak',
  message: 'Wishing you joy, peace, and countless blessings',
  senderName: 'From Your Name',
  showTitle: true,
  showMessage: true,
  showSender: true,
  isRemovingBackground: false,
  titleFontSize: 72,
  titleColor: '#000000',
  titleX: 0,
  titleY: 0,
  messageFontSize: 36,
  messageColor: '#000000',
  messageX: 0,
  messageY: 0,
  senderFontSize: 32,
  senderColor: '#000000',
  senderX: 0,
  senderY: 0,
}

export function useCardEditor(initialTemplateId?: string) {
  const initialTemplate = initialTemplateId 
    ? templates.find(t => t.id === initialTemplateId) || templates[0]
    : templates[0]
    
  const [cardState, setCardState] = useState<CardState>({
    ...defaultCardState,
    templateId: initialTemplate.id,
    title: initialTemplate.titleConfig.defaultText,
    titleFontSize: initialTemplate.titleConfig.fontSize,
    titleColor: initialTemplate.titleConfig.fill,
    titleX: initialTemplate.titleConfig.x,
    titleY: initialTemplate.titleConfig.y,
    message: initialTemplate.messageConfig.defaultText,
    messageFontSize: initialTemplate.messageConfig.fontSize,
    messageColor: initialTemplate.messageConfig.fill,
    messageX: initialTemplate.messageConfig.x,
    messageY: initialTemplate.messageConfig.y,
    senderName: initialTemplate.senderConfig.defaultText,
    senderFontSize: initialTemplate.senderConfig.fontSize,
    senderColor: initialTemplate.senderConfig.fill,
    senderX: initialTemplate.senderConfig.x,
    senderY: initialTemplate.senderConfig.y,
  })

  const updateField = useCallback(<K extends keyof CardState>(
    field: K,
    value: CardState[K]
  ) => {
    setCardState(prev => ({ ...prev, [field]: value }))
  }, [])

  const setTemplate = useCallback((templateId: string) => {
    const template = templates.find(t => t.id === templateId)
    if (template) {
      setCardState(prev => ({
        ...prev,
        templateId,
        title: template.titleConfig.defaultText,
        titleFontSize: template.titleConfig.fontSize,
        titleColor: template.titleConfig.fill,
        titleX: template.titleConfig.x,
        titleY: template.titleConfig.y,
        message: template.messageConfig.defaultText,
        messageFontSize: template.messageConfig.fontSize,
        messageColor: template.messageConfig.fill,
        messageX: template.messageConfig.x,
        messageY: template.messageConfig.y,
        senderName: template.senderConfig.defaultText,
        senderFontSize: template.senderConfig.fontSize,
        senderColor: template.senderConfig.fill,
        senderX: template.senderConfig.x,
        senderY: template.senderConfig.y,
        imageX: 0,
        imageY: 0,
        imageScale: 1,
      }))
    }
  }, [])

  const setUserImage = useCallback((imageDataUrl: string | null) => {
    setCardState(prev => ({
      ...prev,
      userImage: imageDataUrl,
      imageX: 0,
      imageY: 0,
      imageScale: 1,
      isRemovingBackground: false,
    }))
  }, [])

  const removeImageBackground = useCallback(async () => {
    if (!cardState.userImage) return

    setCardState(prev => ({ ...prev, isRemovingBackground: true }))
    
    try {
      const { removeBackground } = await import('@imgly/background-removal')
      const blob = await (await fetch(cardState.userImage)).blob()
      const processedBlob = await removeBackground(blob)
      
      const reader = new FileReader()
      reader.onloadend = () => {
        setCardState(prev => ({
          ...prev,
          userImage: reader.result as string,
          isRemovingBackground: false,
        }))
      }
      reader.readAsDataURL(processedBlob)
    } catch (error) {
      console.error('Failed to remove background:', error)
      setCardState(prev => ({ ...prev, isRemovingBackground: false }))
    }
  }, [cardState.userImage])

  const resetCard = useCallback(() => {
    const template = templates.find(t => t.id === cardState.templateId) || templates[0]
    setCardState({
      ...defaultCardState,
      templateId: cardState.templateId,
      title: template.titleConfig.defaultText,
      titleFontSize: template.titleConfig.fontSize,
      titleColor: template.titleConfig.fill,
      titleX: template.titleConfig.x,
      titleY: template.titleConfig.y,
      message: template.messageConfig.defaultText,
      messageFontSize: template.messageConfig.fontSize,
      messageColor: template.messageConfig.fill,
      messageX: template.messageConfig.x,
      messageY: template.messageConfig.y,
      senderName: template.senderConfig.defaultText,
      senderFontSize: template.senderConfig.fontSize,
      senderColor: template.senderConfig.fill,
      senderX: template.senderConfig.x,
      senderY: template.senderConfig.y,
    })
  }, [cardState.templateId])

  const currentTemplate = templates.find(t => t.id === cardState.templateId) || templates[0]

  return {
    cardState,
    currentTemplate,
    updateField,
    setTemplate,
    setUserImage,
    removeImageBackground,
    resetCard,
  }
}
