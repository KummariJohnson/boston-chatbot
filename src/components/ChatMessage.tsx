import React from 'react';
import { cn } from '@/lib/utils'; // Assuming utils.ts is set up

interface SourceChunk {
  chunk_id: number;
  score: number;
  url: string;
  title: string;
  text_snippet: string;
}

interface ChatMessageProps {
  message: string;
  sender: 'user' | 'bot';
  sourceChunks?: SourceChunk[];
  isLoading?: boolean;
}

const ChatMessage: React.FC<ChatMessageProps> = ({ message, sender, sourceChunks, isLoading }) => {
  return (
    <div className={cn(
      "flex w-full",
      sender === 'user' ? 'justify-end' : 'justify-start'
    )}>
      <div className={cn(
        "max-w-[80%] p-3 rounded-lg shadow-sm",
        sender === 'user'
          ? 'bg-blue-600 text-white rounded-br-none'
          : 'bg-gray-100 text-gray-800 rounded-bl-none',
        isLoading && sender === 'bot' ? 'animate-pulse' : '' // Simple loading animation
      )}>
        {isLoading && sender === 'bot' ? (
          <div className="flex items-center space-x-1">
            <span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0s' }}></span>
            <span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></span>
            <span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></span>
          </div>
        ) : (
          <>
            <p className="text-sm sm:text-base">{message}</p>
            {sourceChunks && sourceChunks.length > 0 && (
              <div className="mt-3 pt-2 border-t border-gray-200 text-xs text-gray-600 space-y-2">
                <p className="font-semibold text-gray-700">Retrieved Sources:</p>
                {sourceChunks.map((chunk) => (
                  <div key={chunk.chunk_id} className="bg-gray-50 p-2 rounded-md border border-gray-200">
                    <p className="font-medium text-blue-700 text-sm">{chunk.title}</p>
                    <a href={chunk.url} target="_blank" rel="noopener noreferrer" className="text-xs text-blue-500 hover:underline">
                      {chunk.url}
                    </a>
                    <p className="text-xs text-gray-500">Score: {chunk.score}</p>
                    <p className="mt-1 text-gray-700 text-sm">{chunk.text_snippet}</p>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default ChatMessage;
