import { VisualizationParams } from '../components/ui/ControlsPanel';
import { Dataset } from './mockData';
import { subDays, format } from 'date-fns';

export interface ChartDataPoint {
  date: string;
  value: number;
}

interface ChartData {
  data: ChartDataPoint[];
  title: string;
  yAxisLabel: string;
}

// Generate random data points for the chart
const generateChartPoints = (days: number, baseValue: number, variance: number): ChartDataPoint[] => {
  const data: ChartDataPoint[] = [];
  const today = new Date();
  
  for (let i = days; i >= 0; i--) {
    const date = subDays(today, i);
    const value = baseValue + (Math.random() - 0.5) * variance;
    
    data.push({
      date: format(date, 'yyyy-MM-dd'),
      value: Number(value.toFixed(2))
    });
  }
  
  return data;
};

// Get parameter-specific chart values
const getParameterValues = (parameter: string): { baseValue: number; variance: number; yAxisLabel: string } => {
  switch (parameter) {
    case 'Sea Surface Temperature':
      return { baseValue: 28, variance: 4, yAxisLabel: 'Temperature (°C)' };
    case 'Aerosol Optical Depth':
      return { baseValue: 0.5, variance: 0.3, yAxisLabel: 'AOD' };
    case 'Cloud Top Temperature':
      return { baseValue: -40, variance: 20, yAxisLabel: 'Temperature (°C)' };
    case 'Rainfall':
      return { baseValue: 5, variance: 10, yAxisLabel: 'Rainfall (mm)' };
    case 'Ocean Color':
      return { baseValue: 0.15, variance: 0.1, yAxisLabel: 'Chlorophyll (mg/m³)' };
    case 'Ocean Winds':
      return { baseValue: 12, variance: 8, yAxisLabel: 'Wind Speed (m/s)' };
    default:
      return { baseValue: 10, variance: 5, yAxisLabel: 'Value' };
  }
};

// Generate chart data based on visualization parameters
export const getChartData = (params: VisualizationParams): ChartData => {
  const { parameter, satellite, region } = params;
  const { baseValue, variance, yAxisLabel } = getParameterValues(parameter);
  
  // Generate title based on parameters
  const title = `${parameter} - ${region} (${satellite})`;
  
  // Generate 30 days of data
  const data = generateChartPoints(30, baseValue, variance);
  
  return {
    data,
    title,
    yAxisLabel
  };
}; 