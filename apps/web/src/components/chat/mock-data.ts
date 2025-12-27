export interface Chat {
  id: string;
  name: string;
  avatar: string;
  lastMessage: string;
  timestamp: string;
  unread?: number;
}

export interface Message {
  id: string;
  content: string;
  sender: 'user' | 'ai';
  timestamp: Date;
}

export const mockChats: Chat[] = [
  {
    id: '1',
    name: 'AI Agent',
    avatar: '/avatars/ai-agent.png',
    lastMessage: 'How can I help you today?',
    timestamp: '2 min ago',
  },
  {
    id: '2',
    name: 'Code Assistant',
    avatar: '/avatars/code-assistant.png',
    lastMessage: 'Here is the solution for your problem...',
    timestamp: '1 hour ago',
    unread: 2,
  },
  {
    id: '3',
    name: 'Writing Helper',
    avatar: '/avatars/writing-helper.png',
    lastMessage: 'I can help you improve your writing...',
    timestamp: '3 hours ago',
  },
  {
    id: '4',
    name: 'Data Analyst',
    avatar: '/avatars/data-analyst.png',
    lastMessage: 'Let me analyze that data for you...',
    timestamp: 'Yesterday',
  },
];

export const mockMessages: Record<string, Message[]> = {
  '1': [
    {
      id: '1',
      content: "Hello! I'm your AI assistant. How can I help you today?",
      sender: 'ai',
      timestamp: new Date(Date.now() - 1000 * 60 * 5),
    },
    {
      id: '2',
      content: 'I need help with my project',
      sender: 'user',
      timestamp: new Date(Date.now() - 1000 * 60 * 4),
    },
    {
      id: '3',
      content: "I'd be happy to help! What kind of project are you working on?",
      sender: 'ai',
      timestamp: new Date(Date.now() - 1000 * 60 * 3),
    },
    {
      id: '4',
      content: "It's a web application with chat functionality",
      sender: 'user',
      timestamp: new Date(Date.now() - 1000 * 60 * 2),
    },
    {
      id: '5',
      content:
        'That sounds interesting! I can help you with chat UI design, message handling, and real-time communication features.',
      sender: 'ai',
      timestamp: new Date(Date.now() - 1000 * 60 * 1),
    },
  ],
  '2': [
    {
      id: '1',
      content: "I'm your code assistant. Need help with coding?",
      sender: 'ai',
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2),
    },
    {
      id: '2',
      content: "Yes, I'm having trouble with React hooks",
      sender: 'user',
      timestamp: new Date(Date.now() - 1000 * 60 * 60),
    },
    {
      id: '3',
      content:
        'Here is the solution for your problem. You need to use the dependency array correctly...',
      sender: 'ai',
      timestamp: new Date(Date.now() - 1000 * 60 * 59),
    },
  ],
  '3': [
    {
      id: '1',
      content: 'I can help you improve your writing skills!',
      sender: 'ai',
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 4),
    },
  ],
  '4': [
    {
      id: '1',
      content: 'Let me analyze that data for you...',
      sender: 'ai',
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24),
    },
  ],
};
