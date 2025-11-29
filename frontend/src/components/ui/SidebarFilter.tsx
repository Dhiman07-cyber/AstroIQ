import React, { useState } from 'react';
import { Button } from './Button';
import { DatePicker } from './DatePicker';
import { Filter } from 'lucide-react';

interface SidebarFilterProps {
  onApplyFilters: (filters: FilterValues) => void;
}

export interface FilterValues {
  satellite: string;
  parameter: string;
  dateFrom: Date | null;
  dateTo: Date | null;
  region: string;
}

const satellites = [
  'All Satellites',
  'INSAT-3D',
  'INSAT-3DR',
  'Megha-Tropiques',
  'SCATSAT-1',
  'Oceansat',
  'RISAT'
];

const parameters = [
  'All Parameters',
  'Rainfall',
  'NDVI',
  'Humidity',
  'Temperature',
  'Ocean Color',
  'Wind Speed',
  'Sea Surface Temperature',
  'Soil Moisture'
];

const regions = [
  'All Regions',
  'North India',
  'South India',
  'East India',
  'West India',
  'North-East India',
  'Central India',
  'Himalayas',
  'Coastal Areas',
  'Bay of Bengal',
  'Arabian Sea'
];

export function SidebarFilter({ onApplyFilters }: SidebarFilterProps) {
  const [filters, setFilters] = useState<FilterValues>({
    satellite: 'All Satellites',
    parameter: 'All Parameters',
    dateFrom: null,
    dateTo: null,
    region: 'All Regions'
  });

  const handleChange = (field: keyof FilterValues, value: any) => {
    setFilters(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onApplyFilters(filters);
  };

  return (
    <div className="flex h-full flex-col rounded-lg border border-border/50 bg-card p-5">
      <div className="flex items-center gap-2">
        <Filter className="h-4 w-4" />
        <h2 className="font-semibold">Filter Datasets</h2>
      </div>
      
      <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-4">
        <div className="space-y-1.5">
          <label className="text-sm font-medium">Satellite</label>
          <select
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            value={filters.satellite}
            onChange={(e) => handleChange('satellite', e.target.value)}
          >
            {satellites.map((satellite) => (
              <option key={satellite} value={satellite}>
                {satellite}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-medium">Parameter</label>
          <select
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            value={filters.parameter}
            onChange={(e) => handleChange('parameter', e.target.value)}
          >
            {parameters.map((parameter) => (
              <option key={parameter} value={parameter}>
                {parameter}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-medium">Date Range</label>
          <div className="flex gap-2">
            <div className="flex-1">
              <DatePicker
                selected={filters.dateFrom}
                onChange={(date) => handleChange('dateFrom', date)}
                placeholder="From"
              />
            </div>
            <div className="flex-1">
              <DatePicker
                selected={filters.dateTo}
                onChange={(date) => handleChange('dateTo', date)}
                placeholder="To"
              />
            </div>
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-medium">Region</label>
          <select
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            value={filters.region}
            onChange={(e) => handleChange('region', e.target.value)}
          >
            {regions.map((region) => (
              <option key={region} value={region}>
                {region}
              </option>
            ))}
          </select>
        </div>

        <Button type="submit" className="mt-2">
          Apply Filters
        </Button>
      </form>
    </div>
  );
} 