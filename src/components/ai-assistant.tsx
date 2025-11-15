
'use client';

import { useState, useRef, useEffect } from 'react';
import { askAboutListing } from '@/ai/flows/ask-about-listing-flow';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useTranslation } from '@/hooks/use-translation';
import { Sparkles, Loader2, Bot, Volume2, VolumeX } from 'lucide-react';
import { Badge } from './ui/badge';

interface AiAssistantProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  listingTitle: string;
  listingDescription: string;
}

export function AiAssistant({
  open,
  onOpenChange,
  listingTitle,
  listingDescription,
}: AiAssistantProps) {
  const { t } = useTranslation();
  const [question, setQuestion] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [aiResponse, setAiResponse] = useState<{ answer: string; audioDataUri: string } | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  const handleAsk = async () => {
    if (!question.trim()) return;
    setIsLoading(true);
    setAiResponse(null);
    try {
      const response = await askAboutListing({
        question,
        listingTitle,
        listingDescription,
      });
      setAiResponse(response);
    } catch (error) {
      console.error('Error asking AI:', error);
      setAiResponse({
        answer: 'Sorry, I encountered an error. Please try again.',
        audioDataUri: '',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleMuteToggle = () => {
    const nextMutedState = !isMuted;
    setIsMuted(nextMutedState);
    if (audioRef.current) {
        if (nextMutedState) {
            audioRef.current.pause();
        } else if (aiResponse?.audioDataUri) {
            // If unmuting and there's audio, play it.
            audioRef.current.play().catch(e => console.error("Audio playback failed:", e));
        }
    }
  };
  
  useEffect(() => {
    if (aiResponse?.audioDataUri && audioRef.current && !isMuted) {
        audioRef.current.src = aiResponse.audioDataUri;
        audioRef.current.play().catch(e => console.error("Audio playback failed:", e));
    }
  }, [aiResponse, isMuted]);

  useEffect(() => {
    // Pause audio when dialog is closed
    if (!open && audioRef.current) {
      audioRef.current.pause();
    }
  }, [open]);


  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <div className="flex justify-between items-center">
            <DialogTitle className="flex items-center gap-2">
              <Sparkles className="text-primary h-5 w-5" />
              {t('aiAssistant')}
            </DialogTitle>
             <Button variant="ghost" size="icon" onClick={handleMuteToggle}>
                {isMuted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
             </Button>
          </div>
          <DialogDescription>
            {t('askAiAbout').replace('{item}', `"${listingTitle}"`)}
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="space-y-2">
            <form
              onSubmit={e => {
                e.preventDefault();
                handleAsk();
              }}
            >
              <Input
                id="ai-question"
                placeholder={t('aiPlaceholder')}
                value={question}
                onChange={e => setQuestion(e.target.value)}
                disabled={isLoading}
              />
            </form>
          </div>
          {isLoading && (
            <div className="flex items-center justify-center p-6 text-muted-foreground space-x-2 rtl:space-x-reverse">
              <Loader2 className="h-5 w-5 animate-spin" />
              <span>{t('aiThinking')}</span>
            </div>
          )}
          {aiResponse && (
            <div className="space-y-4 rounded-md border p-4">
                <div className="flex items-start gap-3">
                    <div className="bg-primary/10 p-2 rounded-full">
                        <Bot className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                        <p className="font-semibold">{t('aiAssistant')}</p>
                        <p className="text-sm text-muted-foreground">{aiResponse.answer}</p>
                    </div>
                </div>
                 {aiResponse.audioDataUri && (
                  <div className="flex justify-end">
                    <audio ref={audioRef} controls className="w-full h-10" />
                  </div>
                )}
            </div>
          )}
        </div>
        <DialogFooter className="flex-col-reverse sm:flex-row gap-2">
            <Badge variant="outline" className="text-xs text-muted-foreground font-normal sm:mr-auto">
                {t('aiDisclaimer')}
            </Badge>
          <Button
            type="submit"
            onClick={handleAsk}
            disabled={isLoading || !question.trim()}
          >
            {isLoading ? (
              <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> {t('aiThinking')}</>
            ) : (
              t('askAi')
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
