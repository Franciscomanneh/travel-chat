'use client';

import { useState, useRef, useEffect, useTransition } from 'react';
import type { FormEvent } from 'react';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { getTravelRecommendations } from './actions';
import { useToast } from '@/hooks/use-toast';
import { ChatMessage } from '@/components/chat-message';
import { Icons, getIconForCategory } from '@/components/icons';
import type { PersonalizedTravelRecommendationsOutput } from '@/ai/flows/personalized-travel-recommendations';

type Message = {
  id: string;
  role: 'user' | 'bot';
  content: React.ReactNode;
  options?: Array<{ label: string; value: string }>;
};

type Preferences = {
  tripType?: string;
  destinationType?: string;
  budgetRange?: string;
  tripDuration?: string;
};

const conversationSteps = [
  {
    key: 'tripType',
    question: '🌍 Hi there! I’m your travel assistant. Tell me a bit about what kind of trip you’re looking for — adventure, relaxation, cultural experiences, or a mix?',
    type: 'text',
  },
  {
    key: 'destinationType',
    question: 'Great! What kind of destination are you dreaming of?',
    type: 'options',
    options: [
      { label: '🏖️ Beach', value: 'beach' },
      { label: '🏙️ City', value: 'city' },
      { label: '🏔️ Mountains', value: 'mountains' },
    ],
  },
  {
    key: 'budgetRange',
    question: "Sounds lovely. What's your budget like for this trip?",
    type: 'options',
    options: [
      { label: '💰 Low', value: 'low' },
      { label: '💰💰 Medium', value: 'medium' },
      { label: '💰💰💰 High', value: 'high' },
    ],
  },
  {
    key: 'tripDuration',
    question: 'Got it. And how long will your trip be? (e.g., 3 days, 1 week)',
    type: 'text',
  },
];

function RecommendationCard({ recommendation }: { recommendation: { destination: string; description: string } }) {
  const Icon = getIconForCategory(recommendation.destination) || getIconForCategory(recommendation.description);
  return (
    <div className="mt-2 p-3 border rounded-lg bg-background/50 prose-p:my-1">
      <div className="flex items-center font-bold text-lg font-headline">
        {Icon && <div className="w-8 h-8 flex items-center justify-center mr-2">{Icon}</div>}
        <h3>{recommendation.destination}</h3>
      </div>
      <p className="text-sm mt-1">{recommendation.description}</p>
    </div>
  );
}


export default function Home() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'init',
      role: 'bot',
      content: conversationSteps[0].question,
    },
  ]);
  const [userInput, setUserInput] = useState('');
  const [step, setStep] = useState(0);
  const [preferences, setPreferences] = useState<Preferences>({});
  const [isPending, startTransition] = useTransition();
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTo({
        top: scrollAreaRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }
  }, [messages]);

  const addMessage = (role: 'user' | 'bot', content: React.ReactNode, options?: Array<{ label: string; value: string }>) => {
    setMessages((prev) => [
      ...prev,
      {
        id: `${Date.now()}-${prev.length}`,
        role,
        content,
        options,
      },
    ]);
  };

  const handleOptionClick = (value: string, label: string) => {
    addMessage('user', label);
    processUserInput(value);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!userInput.trim() || isPending) return;

    addMessage('user', userInput);
    processUserInput(userInput);
    setUserInput('');
  };

  const processUserInput = (input: string) => {
    const currentStep = conversationSteps[step];
    const newPreferences = { ...preferences, [currentStep.key]: input };
    setPreferences(newPreferences);

    const nextStepIndex = step + 1;

    if (nextStepIndex < conversationSteps.length) {
      setStep(nextStepIndex);
      const nextStep = conversationSteps[nextStepIndex];
      addMessage('bot', nextStep.question, nextStep.type === 'options' ? nextStep.options : undefined);
    } else {
      // End of questions, get recommendations
      startTransition(async () => {
        addMessage('bot', 
          <div className="flex items-center gap-2">
            <Icons.loader className="animate-spin w-5 h-5" />
            Finding the perfect getaway for you...
          </div>
        );
        const result = await getTravelRecommendations(newPreferences as Required<Preferences>);
        
        // Remove loading message
        setMessages(prev => prev.slice(0, -1));

        if (result.success && result.data?.recommendations?.length) {
          const recommendations = result.data.recommendations;
          addMessage(
            'bot',
            <>
              <p>Based on your preferences, here are a few ideas for your trip:</p>
              <div className="space-y-2 mt-4">
                {recommendations.map((rec, i) => (
                  <RecommendationCard key={i} recommendation={rec} />
                ))}
              </div>
            </>
          );
        } else {
          addMessage('bot', "I couldn't find any recommendations based on that. Let's try again!");
          toast({
            variant: "destructive",
            title: "Something went wrong",
            description: result.error || "Could not fetch recommendations.",
          });
          // Reset
          setStep(0);
          setPreferences({});
          setTimeout(() => addMessage('bot', conversationSteps[0].question), 1000);
        }
      });
    }
  };

  const showInput = conversationSteps[step]?.type === 'text' || step >= conversationSteps.length;

  return (
    <div className="flex flex-col min-h-screen items-center justify-center p-4 bg-background">
      <main className="w-full max-w-2xl flex-grow flex flex-col">
        <Card className="flex-grow flex flex-col shadow-2xl rounded-2xl overflow-hidden">
          <CardHeader className="border-b">
            <CardTitle className="font-headline text-center text-2xl text-primary">RoamWise Chat</CardTitle>
          </CardHeader>
          <CardContent className="flex-grow p-0">
            <ScrollArea className="h-[60vh] p-6" ref={scrollAreaRef}>
              {messages.map((msg) => (
                <ChatMessage key={msg.id} role={msg.role}>
                  <div className="prose dark:prose-invert prose-p:my-1 prose-headings:my-2">{msg.content}</div>
                  {msg.options && (
                    <div className="flex flex-wrap gap-2 mt-4">
                      {msg.options.map((option) => (
                        <Button
                          key={option.value}
                          variant="outline"
                          size="sm"
                          onClick={() => handleOptionClick(option.value, option.label)}
                          disabled={isPending}
                        >
                          {option.label}
                        </Button>
                      ))}
                    </div>
                  )}
                </ChatMessage>
              ))}
            </ScrollArea>
          </CardContent>
          {showInput && (
            <CardFooter className="p-4 border-t">
              <form onSubmit={handleSubmit} className="flex w-full items-center gap-2">
                <Input
                  value={userInput}
                  onChange={(e) => setUserInput(e.target.value)}
                  placeholder="Type your message..."
                  disabled={isPending || step >= conversationSteps.length}
                  className="flex-grow"
                  autoFocus
                />
                <Button type="submit" size="icon" variant="default" className="bg-accent hover:bg-accent/90" disabled={isPending || !userInput.trim()}>
                  <Icons.send className="h-5 w-5 text-accent-foreground" />
                  <span className="sr-only">Send</span>
                </Button>
              </form>
            </CardFooter>
          )}
        </Card>
      </main>
      <footer className="text-center p-4 text-muted-foreground text-sm">
        This is a demo travel recommendation chatbot created by Francisco Manneh.
      </footer>
    </div>
  );
}
