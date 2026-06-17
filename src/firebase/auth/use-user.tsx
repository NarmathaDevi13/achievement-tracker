'use client';

import { useState, useEffect } from 'react';

export interface LocalUser {
  uid: string;
  displayName: string;
}

export function useUser() {
  const [user, setUser] = useState<LocalUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkUser = () => {
      const id = localStorage.getItem('student_id');
      const name = localStorage.getItem('student_name');
      
      if (id && name) {
        setUser({ uid: id, displayName: name });
      } else {
        setUser(null);
      }
      setLoading(false);
    };

    checkUser();
    
    // Listen for storage changes (for multi-tab support)
    window.addEventListener('storage', checkUser);
    return () => window.removeEventListener('storage', checkUser);
  }, []);

  return { user, loading };
}
