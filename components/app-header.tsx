
'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Menu, Mountain, Globe, Settings } from 'lucide-react';
import { AuthButton } from './auth-button';
import { useTranslation } from '@/hooks/use-translation.tsx';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useUser, useAuth } from '@/firebase';
import { useRouter } from 'next/navigation';
import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { useState } from 'react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { useToast } from '@/hooks/use-toast';
import { VisuallyHidden } from '@radix-ui/react-visually-hidden';


export function AppHeader() {
  const { t, setLanguage, language } = useTranslation();
  const { user, loading } = useUser();
  const auth = useAuth();
  const router = useRouter();
  const [showLoginDialog, setShowLoginDialog] = useState(false);
  const { toast } = useToast();

  const handlePostClick = () => {
    if (user) {
      router.push('/list-item');
    } else {
      setShowLoginDialog(true);
    }
  };

  const handleLogin = async () => {
    if (!auth) return;
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
      setShowLoginDialog(false);
    } catch (error: any) {
      console.error('Error signing in with Google', error);
      if (error.code === 'auth/popup-blocked') {
        toast({
          title: t('error'),
          description: 'Pop-up blocked. Please allow pop-ups for this site to sign in.',
          variant: 'destructive',
        });
      } else {
         toast({
          title: t('error'),
          description: error.message,
          variant: 'destructive',
        });
      }
    }
  };


  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-14 items-center">
        <div className="mr-4 hidden md:flex">
          <Link href="/" className="mr-6 flex items-center space-x-2">
            <Mountain className="h-6 w-6 text-primary" />
            <span className="hidden font-bold sm:inline-block font-headline">
              {t('appName')}
            </span>
          </Link>
          <nav className="flex items-center space-x-6 text-sm font-medium">
            <Link
              href="/browse"
              className="transition-colors hover:text-foreground/80 text-foreground/60"
            >
              {t('browse')}
            </Link>
            <Link
              href="/#features"
              className="transition-colors hover:text-foreground/80 text-foreground/60"
            >
              {t('features')}
            </Link>
            <Link
              href="/#trending"
              className="transition-colors hover:text-foreground/80 text-foreground/60"
            >
              {t('trending')}
            </Link>
          </nav>
        </div>

        {/* Mobile Nav */}
        <Sheet>
          <SheetTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              aria-label="Toggle Navigation"
            >
              <Menu className="h-6 w-6" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left">
            <SheetHeader>
                <VisuallyHidden>
                    <SheetTitle>Mobile Navigation</SheetTitle>
                </VisuallyHidden>
            </SheetHeader>
            <Link href="/" className="mr-6 flex items-center space-x-2">
              <Mountain className="h-6 w-6 text-primary" />
              <span className="font-bold font-headline">{t('appName')}</span>
            </Link>
            <div className="mt-6 flex flex-col space-y-4">
              <Link href="/browse" className="text-lg font-medium">
                {t('browse')}
              </Link>
              <Link href="/#features" className="text-lg font-medium">
                {t('features')}
              </Link>
              <Link href="/#trending" className="text-lg font-medium">
                {t('trending')}
              </Link>
            </div>
          </SheetContent>
        </Sheet>
        
        <div className="flex flex-1 items-center justify-between space-x-2 md:justify-end">
          <div className="w-full flex-1 md:w-auto md:flex-none">
          </div>
          <nav className="flex items-center space-x-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon">
                  <Globe className="h-5 w-5" />
                  <span className="sr-only">Change language</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => setLanguage('en')} disabled={language === 'en'}>
                  English
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setLanguage('ar')} disabled={language === 'ar'}>
                  العربية
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <AuthButton />
            {user && (
              <Button 
                variant="outline" 
                onClick={() => router.push('/dashboard')}
                className="flex items-center gap-2"
              >
                <Settings className="w-4 h-4" />
                Dashboard
              </Button>
            )}
            <Button onClick={handlePostClick} style={{backgroundColor: 'hsl(var(--accent))', color: 'hsl(var(--accent-foreground))'}} className="hover:opacity-90" disabled={loading}>
                {t('postAnItem')}
            </Button>
          </nav>
        </div>
      </div>
       <AlertDialog open={showLoginDialog} onOpenChange={setShowLoginDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('loginRequiredTitle')}</AlertDialogTitle>
            <AlertDialogDescription>
              {t('loginRequiredDescription')}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('cancel')}</AlertDialogCancel>
            <AlertDialogAction onClick={handleLogin}>{t('login')}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </header>
  );
}
