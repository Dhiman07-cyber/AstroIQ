import { useState } from 'react';
import { Button } from './Button';
import { DatePicker } from './DatePicker';
import { LineChart, RefreshCw, X } from 'lucide-react';

export interface VisualizationParams {
  parameter: string;
  region: string;
  satellite: string;
  dateFrom: Date | null;
  dateTo: Date | null;
}

interface ControlsPanelProps {
  onGenerate: (params: VisualizationParams) => void;
  onClear: () => void;
  isLoading?: boolean;
}

const parameters = [
  'Rainfall',
  'Temperature',
  'Humidity',
  'NDVI',
  'Wind Speed',
  'Sea Surface Temperature',
  'Ocean Color',
  'Soil Moisture'
];

const regions = [
  'North India',
  'South India',
  'East India',
  'West India',
  'North-East India',
  'Central India',
  'Coastal Areas',
  'Bay of Bengal',
  'Arabian Sea',
  'Himalayas'
];

const satellites = [
  'INSAT-3D',
  'INSAT-3DR',
  'Megha-Tropiques',
  'SCATSAT-1',
  'Oceansat',
  'RISAT'
];

export function ControlsPanel({ onGenerate, onClear, isLoading = false }: ControlsPanelProps) {
  const [params, setParams] = useState<VisualizationParams>({
    parameter: 'Rainfall',
    region: 'North India',
    satellite: 'INSAT-3D',
    dateFrom: null,
    dateTo: null
  });

  const handleChange = (field: keyof VisualizationParams, value: any) => {
    setParams(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onGenerate(params);
  };

  return (
    <div className="rounded-lg border border-border/50 bg-card p-5">
      <div className="mb-4 flex items-center gap-2">
        <LineChart className="h-4 w-4" />
        <h2 className="font-semibold">Visualization Controls</h2>
      </div>
      
      <form onSubmit={handleSubmit} className="grid gap-6 md:grid-cols-5">
        {/* Parameter Selection */}
        <div className="space-y-1.5">
          <label className="text-sm font-medium">Parameter</label>
          <select
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            value={params.parameter}
            onChange={(e) => handleChange('parameter', e.target.value)}
          >
            {parameters.map((param) => (
              <option key={param} value={param}>
                {param}
              </option>
            ))}
          </select>
        </div>

        {/* Region Selection */}
        <div className="space-y-1.5">
          <label className="text-sm font-medium">Region</label>
          <select
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            value={params.region}
            onChange={(e) => handleChange('region', e.target.value)}
          >
            {regions.map((region) => (
              <option key={region} value={region}>
                {region}
              </option>
            ))}
          </select>
        </div>

        {/* Satellite Selection */}
        <div className="space-y-1.5">
          <label className="text-sm font-medium">Satellite</label>
          <select
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            value={params.satellite}
            onChange={(e) => handleChange('satellite', e.target.value)}
          >
            {satellites.map((satellite) => (
              <option key={satellite} value={satellite}>
                {satellite}
              </option>
            ))}
          </select>
        </div>

        {/* Date Range */}
        <div className="space-y-1.5">
          <label className="text-sm font-medium">Date Range</label>
          <div className="flex gap-2">
            <DatePicker
              selected={params.dateFrom}
              onChange={(date) => handleChange('dateFrom', date)}
              placeholder="From"
            />
          </div>
        </div>

        <div className="flex items-end space-y-1.5">
          <div className="flex h-10 items-center gap-2">
            <DatePicker
              selected={params.dateTo}
              onChange={(date) => handleChange('dateTo', date)}
              placeholder="To"
            />
          </div>
        </div>

        <div className="flex gap-2 md:col-span-5">
          <Button 
            type="submit" 
            disabled={isLoading}
            className="flex-1"
          >
            {isLoading && <RefreshCw className="mr-2 h-4 w-4 animate-spin" />}
            Generate Chart
          </Button>
          <Button 
            type="button" 
            variant="outline" 
            onClick={onClear}
            disabled={isLoading}
          >
            <X className="mr-2 h-4 w-4" />
            Clear
          </Button>
        </div>
      </form>
    </div>
  );
} 