import {
  Award,
  Castle,
  Coffee,
  Crown,
  Flame,
  Flower2,
  Gem,
  Gift,
  Heart,
  Mic2,
  Music,
  Star,
} from 'lucide-react';

interface GiftIconProps {
  icon: string;
  className?: string;
  color?: string;
}

export function GiftIcon({ icon, className = 'w-6 h-6', color }: GiftIconProps) {
  const props = { className, style: color ? { color } : undefined };
  switch (icon) {
    case 'Flower2': return <Flower2 {...props} />;
    case 'Heart': return <Heart {...props} />;
    case 'Coffee': return <Coffee {...props} />;
    case 'Mic2': return <Mic2 {...props} />;
    case 'Crown': return <Crown {...props} />;
    case 'Star': return <Star {...props} />;
    case 'Gem': return <Gem {...props} />;
    case 'Castle': return <Castle {...props} />;
    case 'Music': return <Music {...props} />;
    case 'Flame': return <Flame {...props} />;
    case 'Award': return <Award {...props} />;
    default: return <Gift {...props} />;
  }
}
