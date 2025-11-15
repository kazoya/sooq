
'use client';

import { useState, useEffect, useRef } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { useTranslation } from '@/hooks/use-translation';
import { Sparkles, Bot, User, Loader2, Mic, MicOff, Volume2, VolumeX } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { generateListingDraft, type Message, type ListingDraft } from '@/ai/flows/listing-generator-flow';


interface AiListingAssistantProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCompletion: (draft: ListingDraft) => void;
}

export function AiListingAssistant({
  open,
  onOpenChange,
  onCompletion,
}: AiListingAssistantProps) {
  const { t, language } = useTranslation();
  const [messages, setMessages] = useState<Message[]>([]);
  const [userInput, setUserInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const recognitionRef = useRef<any>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (chatContainerRef.current) {
        chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  useEffect(() => {
    // @ts-ignore
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = language;

      recognitionRef.current.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setUserInput(transcript);
        handleSendMessage(new Event('submit') as any, transcript);
        setIsListening(false);
      };

      recognitionRef.current.onerror = (event: any) => {
        if (event.error !== 'no-speech') {
            console.error("Speech recognition error", event.error);
        }
        setIsListening(false);
      };
      
      recognitionRef.current.onend = () => {
        setIsListening(false);
      };

    }
  }, [language]);
  
  const toggleListening = () => {
    if (!recognitionRef.current) return;
    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      recognitionRef.current.start();
      setIsListening(true);
    }
  };

  const playAudio = (audioUri: string) => {
    if (!isMuted && audioRef.current && audioUri) {
        audioRef.current.src = audioUri;
        audioRef.current.play().catch(e => console.error("Audio playback failed", e));
    }
  }

  const handleSendMessage = async (e: React.FormEvent, text: string = userInput) => {
    e.preventDefault();
    if (!text.trim() || isLoading) return;

    const userMessage: Message = { role: 'user', content: text };
    const newMessages: Message[] = [...messages, userMessage];
    
    setMessages(newMessages);
    setUserInput('');
    setIsLoading(true);

    try {
      const response = await generateListingDraft({
        messages: newMessages,
        language: language,
      });
      
      if (response?.isDone) {
        onCompletion(response.listing);

        const finalBotMessageContent = language === 'ar' 
                ? "رائع! لدي كل المعلومات. سأقوم بتعبئة النموذج لك الآن. يرجى المراجعة وإضافة الصور."
                : "Great! I have all the information. I'll pre-fill the form for you now. Please review and add images.";

        const finalBotMessage: Message = {
            role: 'model',
            content: finalBotMessageContent,
        };
        setMessages(prev => [...prev, finalBotMessage]);
        
        if (response.audioDataUri) {
            playAudio(response.audioDataUri);
        }

        setTimeout(() => {
            onOpenChange(false);
            setMessages([]); // Reset for next time
        }, 3000);

      } else if (response?.botResponse) {
        const botMessage: Message = { role: 'model', content: response.botResponse };
        setMessages(prev => [...prev, botMessage]);
        if (response.audioDataUri) {
            playAudio(response.audioDataUri);
        }
      } else {
        throw new Error("Invalid response from AI");
      }

    } catch (error) {
      console.error('AI assistant error:', error);
      const errorMessage: Message = { role: 'model', content: "Sorry, I ran into an error. Please try again." };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
        setIsLoading(false);
    }
  };
  
  const startConversation = async () => {
    if (messages.length > 0) return;
    setIsLoading(true);
    try {
        const response = await generateListingDraft({ messages: [], language });
        if (response?.botResponse) {
            const botMessage: Message = { role: 'model', content: response.botResponse };
            setMessages([botMessage]);
            if (response.audioDataUri) {
                playAudio(response.audioDataUri);
            }
        }
    } catch (error) {
        console.error('AI assistant error:', error);
        const errorMessage: Message = { role: 'model', content: "Sorry, I ran into an error. Please try again." };
        setMessages([errorMessage]);
    } finally {
        setIsLoading(false);
    }
  }

  useEffect(() => {
    if (open) {
      startConversation();
    }
  }, [open, language]);


  return (
    <Dialog open={open} onOpenChange={(isOpen) => {
        if (!isOpen) {
            setMessages([]); // Reset chat on close
            audioRef.current?.pause();
        }
        onOpenChange(isOpen);
    }}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <div className="flex justify-between items-center">
            <DialogTitle className="flex items-center gap-2">
              <Sparkles className="text-primary h-5 w-5" />
              {t('aiListingAssistantTitle')}
            </DialogTitle>
            <Button variant="ghost" size="icon" onClick={() => setIsMuted(!isMuted)}>
              {isMuted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
            </Button>
          </div>
          <DialogDescription>
            {t('aiListingAssistantDescription')}
          </DialogDescription>
        </DialogHeader>
        <div className="h-[400px] flex flex-col">
            <div ref={chatContainerRef} className="flex-1 space-y-4 overflow-y-auto rounded-md border p-4">
                 {messages.map((msg, index) => (
                    <div key={index} className={`flex items-start gap-3 ${msg.role === 'user' ? 'justify-end' : ''}`}>
                         {msg.role === 'model' && (
                            <div className="bg-primary/10 p-2 rounded-full">
                                <Bot className="h-5 w-5 text-primary" />
                            </div>
                        )}
                        <div className={`rounded-lg px-3 py-2 max-w-[80%] ${msg.role === 'model' ? 'bg-muted' : 'bg-primary text-primary-foreground'}`}>
                            <p className="text-sm">{msg.content}</p>
                        </div>
                        {msg.role === 'user' && (
                             <div className="bg-muted p-2 rounded-full">
                                <User className="h-5 w-5 text-foreground" />
                            </div>
                        )}
                    </div>
                ))}
                 {isLoading && messages.length > 0 && (
                    <div className="flex items-start gap-3">
                         <div className="bg-primary/10 p-2 rounded-full">
                            <Bot className="h-5 w-5 text-primary" />
                        </div>
                        <div className="bg-muted rounded-lg px-3 py-2 flex items-center">
                            <Loader2 className="h-5 w-5 text-muted-foreground animate-spin"/>
                        </div>
                    </div>
                 )}
                  {isLoading && messages.length === 0 && (
                     <div className="flex items-center justify-center h-full">
                        <Loader2 className="h-8 w-8 text-muted-foreground animate-spin"/>
                    </div>
                 )}
            </div>
            <form onSubmit={handleSendMessage} className="mt-4 flex gap-2">
                <Button type="button" variant="outline" size="icon" onClick={toggleListening} disabled={!recognitionRef.current || isLoading}>
                    {isListening ? <MicOff /> : <Mic />}
                </Button>
                <Input
                    value={userInput}
                    onChange={(e) => setUserInput(e.target.value)}
                    placeholder={t('aiPlaceholder')}
                    className="flex-1"
                    disabled={isLoading}
                />
                <Button type="submit" disabled={isLoading || !userInput.trim()}>{t('sendMessage')}</Button>
            </form>
            <audio ref={audioRef} className="hidden" />
        </div>
      </DialogContent>
    </Dialog>
  );
}
