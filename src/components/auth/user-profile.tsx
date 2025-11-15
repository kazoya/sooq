'use client';

import { useUser } from '@/firebase';

export function UserProfile() {
  const { user } = useUser();

  if (!user) {
    return null;
  }

  return (
    <div className="flex flex-col space-y-1">
      <p className="text-sm font-medium leading-none">{user.displayName}</p>
      <p className="text-xs leading-none text-muted-foreground">
        {user.email}
      </p>
    </div>
  );
}
