import { Mountain, Umbrella, Building2, Bot, User, Send, Loader2 } from 'lucide-react';

export const Icons = {
  bot: Bot,
  user: User,
  send: Send,
  loader: Loader2,
  mountain: Mountain,
  beach: Umbrella,
  city: Building2,
};

export function getIconForCategory(category: string, className = "w-6 h-6") {
    const lowerCategory = category.toLowerCase();
    if (lowerCategory.includes('mountain') || lowerCategory.includes('alps') || lowerCategory.includes('hike')) return <Icons.mountain className={className} />;
    if (lowerCategory.includes('beach') || lowerCategory.includes('bali') || lowerCategory.includes('sea') || lowerCategory.includes('relax')) return <Icons.beach className={className} />;
    if (lowerCategory.includes('city') || lowerCategory.includes('cultural')) return <Icons.city className={className} />;
    return null;
}
