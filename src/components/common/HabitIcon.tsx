import React from 'react';
import { 
  Sparkles, 
  BookOpen, 
  Target, 
  Footprints, 
  PenTool, 
  Heart, 
  Coffee, 
  Sun, 
  Dumbbell, 
  Code, 
  Moon, 
  CheckCircle,
  LucideIcon
} from 'lucide-react';

const ICON_MAP: Record<string, LucideIcon> = {
  'sparkles': Sparkles,
  'book-open': BookOpen,
  'book': BookOpen,
  'target': Target,
  'footprints': Footprints,
  'pen-tool': PenTool,
  'heart': Heart,
  'coffee': Coffee,
  'sun': Sun,
  'dumbbell': Dumbbell,
  'code': Code,
  'moon': Moon,
};

interface HabitIconProps {
  name: string;
  className?: string;
  color?: string;
}

export const HabitIcon: React.FC<HabitIconProps> = ({ name, className = 'w-4 h-4', color }) => {
  const IconComponent = ICON_MAP[name] || CheckCircle;
  return <IconComponent className={className} style={color ? { color } : undefined} />;
};
