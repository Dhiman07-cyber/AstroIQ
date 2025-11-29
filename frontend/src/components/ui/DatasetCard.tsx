import { ArrowUpRight, Download } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from './Button';
import { cn } from '../../lib/utils';

export interface DatasetProps {
  id: string;
  title: string;
  description: string;
  satellite: string;
  captureDate: string;
  className?: string;
}

export function DatasetCard({ 
  id, 
  title, 
  description, 
  satellite, 
  captureDate,
  className 
}: DatasetProps) {
  return (
    <div className={cn(
      "flex h-full flex-col rounded-lg border border-border/50 bg-card p-5 shadow-sm transition-all hover:shadow-md hover:-translate-y-1",
      className
    )}>
      <div className="flex-1">
        <h3 className="text-lg font-semibold">{title}</h3>
        <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{description}</p>
        
        <div className="mt-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground">Satellite:</span>
            <span className="text-xs font-medium">{satellite}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground">Date Captured:</span>
            <span className="text-xs font-medium">{captureDate}</span>
          </div>
        </div>
      </div>
      
      <div className="mt-4 flex gap-2">
        <Link 
          to={`/visualization?dataset=${id}`} 
          className="flex-1"
        >
          <Button 
            variant="default" 
            size="sm"
            className="w-full"
          >
            <span className="mr-1">View</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Button>
        </Link>
        <Button variant="outline" size="icon" className="h-9 w-9">
          <Download className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
} 