'use client';

import { useAuth } from '@/lib/auth-context';
import { useState, useRef, useEffect } from 'react';
import { Send, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  timestamp: Date;
}

const studyTips = [
  'Regular review of notes helps retain information better.',
  'Break your study sessions into 25-minute focused intervals.',
  'Create a study schedule and stick to it consistently.',
  'Join study groups to discuss concepts with peers.',
  'Practice previous year question papers for exams.',
  'Take care of your health - sleep, exercise, and nutrition matter.',
  'Focus on understanding concepts rather than memorizing.',
  'Use active recall and spaced repetition techniques.',
];

const encouragementMessages = [
  'You\'re doing great! Keep pushing forward.',
  'Remember, every expert was once a beginner.',
  'Your effort today is the foundation of tomorrow\'s success.',
  'Don\'t compare your beginning with someone else\'s middle.',
  'Consistency beats perfection. Stay focused!',
];

export default function ChatbotPage() {
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: `Hi ${user?.name}! I'm your Progress Track study companion. Ask me about study tips, exam preparation, or motivation. How can I help you today?`,
      sender: 'bot',
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const generateBotResponse = (userMessage: string): string => {
    const lowerMessage = userMessage.toLowerCase();

    // Check for specific keywords
    if (
      lowerMessage.includes('tip') ||
      lowerMessage.includes('study') ||
      lowerMessage.includes('exam') ||
      lowerMessage.includes('prepare')
    ) {
      return studyTips[Math.floor(Math.random() * studyTips.length)];
    }

    if (
      lowerMessage.includes('motivation') ||
      lowerMessage.includes('encourage') ||
      lowerMessage.includes('feel bad') ||
      lowerMessage.includes('stressed')
    ) {
      return encouragementMessages[
        Math.floor(Math.random() * encouragementMessages.length)
      ];
    }

    if (
      lowerMessage.includes('attendance') ||
      lowerMessage.includes('attend')
    ) {
      return 'To improve your attendance, try setting calendar reminders for classes and maintaining a consistent schedule. Missing classes can impact your overall performance.';
    }

    if (
      lowerMessage.includes('marks') ||
      lowerMessage.includes('grade') ||
      lowerMessage.includes('score')
    ) {
      return 'To improve your marks, focus on understanding concepts deeply, practice regularly, and don\'t hesitate to ask instructors for help on difficult topics.';
    }

    if (lowerMessage.includes('predict') || lowerMessage.includes('will i pass')) {
      return 'Based on your current attendance and marks, you\'re on a good track! Keep up the consistent effort and you\'ll see positive results.';
    }

    if (lowerMessage.includes('hello') || lowerMessage.includes('hi')) {
      return `Hey ${user?.name}! Good to see you. How can I assist with your studies today?`;
    }

    // Default response
    return 'That\'s a great question! Can you tell me more about what you\'re struggling with? I can provide tips on studying, exam preparation, or motivation.';
  };

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: input,
      sender: 'user',
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    // Simulate bot response delay
    setTimeout(() => {
      const botResponse: Message = {
        id: (Date.now() + 1).toString(),
        text: generateBotResponse(input),
        sender: 'bot',
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, botResponse]);
      setIsLoading(false);
    }, 500);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="p-4 max-w-md mx-auto pt-4 flex flex-col h-screen">
      <div className="flex items-center gap-2 mb-4">
        <MessageCircle className="w-6 h-6 text-blue-400" />
        <h1 className="text-2xl font-bold text-white">Study Companion</h1>
      </div>

      {/* Messages Container */}
      <div className="flex-1 overflow-y-auto mb-4 space-y-4">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${
              message.sender === 'user' ? 'justify-end' : 'justify-start'
            }`}
          >
            <div
              className={`max-w-xs rounded-lg px-4 py-2 ${
                message.sender === 'user'
                  ? 'bg-blue-600 text-white rounded-br-none'
                  : 'bg-slate-800 text-slate-100 border border-slate-700 rounded-bl-none'
              }`}
            >
              <p className="text-sm">{message.text}</p>
              <span className="text-xs opacity-50 mt-1 block">
                {message.timestamp.toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </span>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-slate-800 border border-slate-700 rounded-lg rounded-bl-none px-4 py-3">
              <div className="flex gap-1">
                <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce delay-100"></div>
                <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce delay-200"></div>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="flex gap-2">
        <Input
          type="text"
          placeholder="Ask me anything..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={handleKeyPress}
          disabled={isLoading}
          className="bg-slate-900 border-slate-600 text-white placeholder-slate-500"
        />
        <Button
          onClick={handleSend}
          disabled={isLoading || !input.trim()}
          className="bg-blue-600 hover:bg-blue-700 text-white"
          size="icon"
        >
          <Send className="w-4 h-4" />
        </Button>
      </div>

      {/* Quick Tips */}
      {messages.length === 1 && (
        <div className="mt-4 space-y-2 text-xs text-slate-400">
          <p>Try asking about:</p>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setInput('Give me a study tip')}
              className="bg-slate-800/50 border border-slate-700 rounded px-2 py-1 hover:border-slate-600"
            >
              Study tips
            </button>
            <button
              onClick={() => setInput('How can I improve my marks?')}
              className="bg-slate-800/50 border border-slate-700 rounded px-2 py-1 hover:border-slate-600"
            >
              Improve marks
            </button>
            <button
              onClick={() => setInput('Motivate me')}
              className="bg-slate-800/50 border border-slate-700 rounded px-2 py-1 hover:border-slate-600"
            >
              Motivation
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
