"use client"; // This is a Client Component

import { useState, useRef, useEffect } from 'react';
import ChatMessage from '@/components/ChatMessage';
import { Input } from '@/components/ui/input'; // Assuming shadcn input is used, or replace with basic input
import { Button } from '@/components/ui/button'; // Assuming shadcn button is used, or replace with basic button
import { SendHorizonal } from 'lucide-react'; // Icon for send button

// Define interfaces for message and source chunk structure
interface SourceChunk {
  chunk_id: number;
  score: number;
  url: string;
  title: string;
  text_snippet: string;
}

interface ChatMessageData {
  id: number;
  message: string;
  sender: 'user' | 'bot';
  sourceChunks?: SourceChunk[];
  isLoading?: boolean;
}

export default function ChatPage() {
  const [messages, setMessages] = useState<ChatMessageData[]>([
    { id: 1, message: "Hello! How can I help you with information about Boston University's website?", sender: 'bot' },
  ]);
  const [inputMessage, setInputMessage] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const chatHistoryRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom of chat history on new message
  useEffect(() => {
    if (chatHistoryRef.current) {
      chatHistoryRef.current.scrollTop = chatHistoryRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSendMessage = async () => {
    const query = inputMessage.trim();
    if (!query) return;

    const newUserMessage: ChatMessageData = { id: Date.now(), message: query, sender: 'user' };
    setMessages((prevMessages) => [...prevMessages, newUserMessage]);
    setInputMessage('');
    setIsLoading(true);

    // Add a temporary loading message from the bot
    const loadingBotMessage: ChatMessageData = { id: Date.now() + 1, message: '', sender: 'bot', isLoading: true };
    setMessages((prevMessages) => [...prevMessages, loadingBotMessage]);


    try {
      // Replace with your FastAPI backend URL
      const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://127.0.0.1:5000/api/v1/chat';

      const response = await fetch(backendUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ query: query }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || `HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      const botAnswer = data.answer;
      const sourceChunks = data.source_chunks;

      setMessages((prevMessages) => {
        // Remove the loading message and add the actual bot response
        const updatedMessages = prevMessages.filter(msg => msg.id !== loadingBotMessage.id);
        return [...updatedMessages, { id: Date.now(), message: botAnswer, sender: 'bot', sourceChunks: sourceChunks }];
      });

    } catch (error: any) {
      console.error('Error sending message:', error);
      setMessages((prevMessages) => {
        // Remove loading message and add error message
        const updatedMessages = prevMessages.filter(msg => msg.id !== loadingBotMessage.id);
        return [...updatedMessages, { id: Date.now(), message: `Error: ${error.message || 'Something went wrong.'}`, sender: 'bot' }];
      });
    } finally {
      setIsLoading(false);
    }
  };

  // FIX: Explicitly type the event parameter
  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !isLoading) {
      handleSendMessage();
    }
  };

  return (
    <div className="flex flex-col h-screen bg-gray-50 items-center justify-center p-4">
      <div className="flex flex-col w-full max-w-3xl h-full bg-white rounded-lg shadow-xl overflow-hidden">
        {/* Header */}
        <div className="p-4 bg-blue-700 text-white text-center text-xl font-semibold rounded-t-lg">
          Boston University Chatbot
        </div>

        {/* Chat History */}
        <div ref={chatHistoryRef} className="flex-grow p-4 overflow-y-auto space-y-4">
          {messages.map((msg) => (
            <ChatMessage
              key={msg.id}
              message={msg.message}
              sender={msg.sender}
              sourceChunks={msg.sourceChunks}
              isLoading={msg.isLoading}
            />
          ))}
        </div>

        {/* Input Area */}
        <div className="p-4 border-t border-gray-200 bg-white flex items-center space-x-3">
          <Input
            type="text"
            placeholder="Ask a question about the website..."
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            className="flex-grow p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
            disabled={isLoading}
          />
          <Button
            onClick={handleSendMessage}
            disabled={isLoading || !inputMessage.trim()}
            className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg shadow-md transition-all duration-200 flex items-center justify-center"
          >
            {isLoading ? (
              <div className="flex items-center space-x-1">
                <span className="w-2 h-2 bg-white rounded-full animate-bounce" style={{ animationDelay: '0s' }}></span>
                <span className="w-2 h-2 bg-white rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></span>
                <span className="w-2 h-2 bg-white rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></span>
              </div>
            ) : (
              <SendHorizonal size={20} />
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
