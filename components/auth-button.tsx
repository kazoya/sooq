'use client';

import { GoogleAuthProvider, signInWithPopup, signOut } from 'firebase/auth';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { LogIn, LogOut } from 'lucide-react';
import { useTranslation } from '@/hooks/use-translation';
import { useAuth, useUser } from '@/firebase';
import { UserProfile } from './auth/user-profile';
import { useToast } from '@/hooks/use-toast';

export function AuthButton() {
  const { user, isUserLoading } = useUser();
  const auth = useAuth();
  const { t } = useTranslation();
  const { toast } = useToast();
  
  const handleLogin = async () => {
    if (!auth) return;
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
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

  const handleLogout = async () => {
    if (!auth) return;
    try {
      await signOut(auth);
    } catch (error) {
      console.error('Error signing out', error);
    }
  };

  if (isUserLoading) {
    return <Button variant="ghost" disabled>{t('loading')}...</Button>;
  }

  if (!user) {
    return (
      <Button variant="ghost" onClick={handleLogin}>
        <LogIn className="mr-2 h-4 w-4" />
        {t('login')}
      </Button>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="relative h-8 w-8 rounded-full">
          <Avatar className="h-8 w-8">
            <AvatarImage src={user.photoURL ?? ''} alt={user.displayName ?? ''} />
            <AvatarFallback>
              {user.displayName?.charAt(0).toUpperCase() ?? user.email?.charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56" align="end" forceMount>
        <DropdownMenuItem disabled>
            <UserProfile />
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleLogout}>
          <LogOut className="mr-2 h-4 w-4" />
          <span>{t('logout')}</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
