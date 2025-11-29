import React from 'react';
import { motion } from 'framer-motion';
import { Cloud } from 'lucide-react';
import Chat from '../components/chat/Chat';
import { useTheme } from '../components/theme/ThemeProvider';
import { cn } from '../lib/utils';

export default function AIAssistant() {
  const { theme } = useTheme();
  const isDarkTheme = theme === 'dark';
  
  return (
    <div className={cn(
      "h-[calc(100vh-4rem)] w-full overflow-hidden ai-assistant-container",
      isDarkTheme 
        ? "!bg-gray-900 text-gray-100" 
        : "premium-bg-primary text-gray-900"
    )}>
      <Chat />
    </div>
  );
}

interface SatelliteItemProps {
  name: string;
  description: string;
  icon: typeof Cloud;
}

function SatelliteItem({ name, description, icon: Icon }: SatelliteItemProps) {
  return (
    <motion.div
      className="flex items-center gap-3 rounded-lg border border-border/50 bg-card/25 p-3"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.02 }}
      transition={{ duration: 0.2 }}
    >
      <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary/10">
        <Icon className="h-4 w-4 text-primary" />
      </div>
      <div>
        <h4 className="text-sm font-medium">{name}</h4>
        <p className="text-xs text-muted-foreground">{description}</p>
      </div>
    </motion.div>
  );
} 