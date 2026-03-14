export interface TextConfig {
  x: number
  y: number
  fontSize: number
  fontSizeMobile: number
  fontFamily: string
  fill: string
  align: 'left' | 'center' | 'right'
  width: number
  defaultText: string
  visible: boolean
}

export interface ImageSlotConfig {
  x: number
  y: number
  width: number
  height: number
  borderRadius: number
  clipType: 'rect' | 'circle' | 'roundedRect'
}

export interface TemplateConfig {
  id: string
  name: string
  thumbnail: string
  background: string
  canvasWidth: number
  canvasHeight: number
  imageSlot: ImageSlotConfig
  titleConfig: TextConfig
  messageConfig: TextConfig
  senderConfig: TextConfig
  colors: {
    primary: string
    secondary: string
    accent: string
  }
}

export interface CardState {
  templateId: string
  userImage: string | null
  imageScale: number
  imageX: number
  imageY: number
  title: string
  message: string
  senderName: string
  showTitle: boolean
  showMessage: boolean
  showSender: boolean
  isRemovingBackground: boolean
  // Text styling and position
  titleFontSize: number
  titleColor: string
  titleX: number
  titleY: number
  messageFontSize: number
  messageColor: string
  messageX: number
  messageY: number
  senderFontSize: number
  senderColor: string
  senderX: number
  senderY: number
}
