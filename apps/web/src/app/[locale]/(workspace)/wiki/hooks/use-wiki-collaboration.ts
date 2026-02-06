import { useEffect, useState } from 'react';
import { HocuspocusProvider } from '@hocuspocus/provider';
import * as Y from 'yjs';

type RemoteUser = { name: string; color: string; avatar?: string };

type UseWikiCollaborationOptions = {
  documentId?: string;
  token?: string;
};

export const useWikiCollaboration = ({ documentId, token }: UseWikiCollaborationOptions) => {
  const [provider, setProvider] = useState<HocuspocusProvider | null>(null);
  const [doc, setDoc] = useState<Y.Doc | null>(null);
  const [isProviderConnected, setIsProviderConnected] = useState(false);
  const [remoteUsers, setRemoteUsers] = useState<Map<number, RemoteUser>>(() => new Map());

  useEffect(() => {
    if (!documentId) return;

    const getUserToken = (): string => {
      const localToken = token || localStorage.getItem('token');
      return localToken || '';
    };

    const newDoc = new Y.Doc();
    const newProvider = new HocuspocusProvider({
      url: process.env.NEXT_PUBLIC_COLLABORATE_WS_URL || '',
      name: `document-collaborate-${documentId}`,
      document: newDoc,
      token: getUserToken(),
      onConnect: () => {
        console.warn('Connected to collaboration server');
        setIsProviderConnected(true);
      },
      onDisconnect: () => {
        console.warn('Disconnected from collaboration server');
        setIsProviderConnected(false);
      },
      onAuthenticated: () => {
        console.warn('Authentication successful');
      },
      onAuthenticationFailed: (error) => {
        console.error('Authentication failed:', error);
        setIsProviderConnected(false);
      },
      onAwarenessChange: ({ states }) => {
        if (!newProvider.awareness) return;
        const users = new Map<number, RemoteUser>();
        for (const current of states) {
          const { clientId, user } = current;
          if (clientId === newProvider.awareness.clientID) {
            continue;
          }
          if (user) {
            users.set(clientId, user);
          }
        }
        setRemoteUsers(users);
      },
    });

    setDoc(newDoc);
    setProvider(newProvider);

    return () => {
      newProvider.destroy();
      newDoc.destroy();
      setIsProviderConnected(false);
    };
  }, [documentId, token]);

  return {
    doc,
    provider,
    isProviderConnected,
    remoteUsers,
  };
};
