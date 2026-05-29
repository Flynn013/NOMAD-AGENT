'use client';

import { useState, useEffect } from 'react';

/**
 * A stubbed authentication hook that replaces Firebase Auth.
 * Since this is now a local-only single-user app, it always
 * returns a static "Local Agent" user.
 */
type AuthContextType = {
  user: { uid: string; email: string | null } | null;
  loading: boolean;
  auth: any; // Mocked auth instance
  logout: () => Promise<void>;
};

export const useAuth = (): AuthContextType => {
  const [user, setUser] = useState<{ uid: string; email: string | null } | null>({ 
    uid: 'local-agent-001', 
    email: 'local@nomad.agent' 
  });
  const [loading, setLoading] = useState(false);

  const logout = async () => {
    // In a local-only app, logout is essentially a state reset
    // but for now we'll just keep it as a stub.
    console.log('Local Agent logout triggered.');
  };
  
  return { 
    user, 
    loading, 
    auth: {}, // Empty object to satisfy dependencies
    logout 
  };
};
