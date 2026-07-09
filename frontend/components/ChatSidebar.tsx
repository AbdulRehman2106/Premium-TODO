"use client";

import React from 'react';
import ChatAvatar3D from '@/components/three/ChatAvatar3D';

export const ChatSidebar: React.FC = () => {
  return (
    <aside className="fixed right-0 top-0 h-full w-64 bg-primary/20 backdrop-blur-md p-4 overflow-y-auto">
      <div className="flex items-center gap-3 mb-4">
        <ChatAvatar3D />
        <h3 className="text-xl font-semibold text-white">AI Assistant</h3>
      </div>
      <p className="text-gray-300">Chat UI will be integrated here.</p>
    </aside>
  );
};
