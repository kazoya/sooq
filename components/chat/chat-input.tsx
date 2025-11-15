'use client'

import { useState, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Card } from '@/components/ui/card'
import { Send, Image as ImageIcon, Loader2 } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'
import { uploadImage } from '@/lib/image-service'

interface ChatInputProps {
  onSendMessage: (content: string, messageType?: 'text' | 'image', imageUrl?: string, imagePath?: string) => void
  loading?: boolean
  disabled?: boolean
  placeholder?: string
}

export function ChatInput({ 
  onSendMessage, 
  loading = false, 
  disabled = false,
  placeholder = "Type your message..."
}: ChatInputProps) {
  const [message, setMessage] = useState('')
  const [isUploading, setIsUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const { toast } = useToast()

  console.log('📝 ChatInput: Component rendered with props:', {
    loading,
    disabled,
    placeholder
  })

  const handleSubmit = (e: React.FormEvent) => {
    console.log('📝 ChatInput: handleSubmit called with message:', message.substring(0, 50))
    e.preventDefault()
    if (message.trim() && !loading && !disabled) {
      console.log('📝 ChatInput: Sending message')
      onSendMessage(message.trim())
      setMessage('')
      console.log('📝 ChatInput: Message sent and input cleared')
    } else {
      console.log('📝 ChatInput: Submit prevented due to conditions:', {
        hasMessage: !!message.trim(),
        loading,
        disabled
      })
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit(e)
    }
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    console.log('📝 ChatInput: handleImageUpload called with file:', {
      name: file?.name,
      size: file?.size,
      type: file?.type
    })
    
    if (!file) {
      console.log('📝 ChatInput: No file selected')
      return
    }

    // Validate file type
    if (!file.type.startsWith('image/')) {
      console.log('📝 ChatInput: Invalid file type:', file.type)
      toast({
        title: 'Invalid file type',
        description: 'Please select an image file.',
        variant: 'destructive'
      })
      return
    }

    // Validate file size (5MB limit)
    if (file.size > 5 * 1024 * 1024) {
      console.log('📝 ChatInput: File too large:', file.size)
      toast({
        title: 'File too large',
        description: 'Please select an image smaller than 5MB.',
        variant: 'destructive'
      })
      return
    }

    console.log('📝 ChatInput: Starting image upload')
    setIsUploading(true)
    try {
      // Generate a temporary item ID for image upload
      const tempItemId = `temp_${Date.now()}`
      console.log('📝 ChatInput: Uploading image with tempItemId:', tempItemId)
      
      const result = await uploadImage({
        itemId: tempItemId,
        imageIndex: 1,
        file,
        bucket: 'public'
      })

      console.log('📝 ChatInput: Upload result:', result)

      if (result.error) {
        console.error('📝 ChatInput: Upload error:', result.error)
        throw new Error(result.error)
      }

      console.log('📝 ChatInput: Sending image message')
      onSendMessage(
        message.trim() || 'Shared an image',
        'image',
        result.url,
        result.path
      )
      setMessage('')
      console.log('📝 ChatInput: Image message sent successfully')
    } catch (error) {
      console.error('📝 ChatInput: Upload failed:', error)
      toast({
        title: 'Upload failed',
        description: error instanceof Error ? error.message : 'Failed to upload image',
        variant: 'destructive'
      })
    } finally {
      console.log('📝 ChatInput: Upload process completed')
      setIsUploading(false)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  const isDisabled = disabled || loading || isUploading

  return (
    <Card className="p-4">
      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="flex gap-2">
          <Textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            disabled={isDisabled}
            className="min-h-[60px] max-h-[120px] resize-none"
          />
          <div className="flex flex-col gap-2">
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={() => fileInputRef.current?.click()}
              disabled={isDisabled}
            >
              <ImageIcon className="w-4 h-4" />
            </Button>
            <Button
              type="submit"
              size="icon"
              disabled={isDisabled || !message.trim()}
            >
              {loading || isUploading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
            </Button>
          </div>
        </div>
        
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleImageUpload}
          className="hidden"
        />
        
        <div className="flex justify-between items-center text-xs text-muted-foreground">
          <span>Press Enter to send, Shift+Enter for new line</span>
          <span>{message.length}/1000</span>
        </div>
      </form>
    </Card>
  )
}
