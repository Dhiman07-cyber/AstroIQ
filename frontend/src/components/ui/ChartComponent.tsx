import { useState, useEffect } from 'react';
import { 
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import { Download, BarChart3, LineChart as LineChartIcon, PieChart as PieChartIcon } from 'lucide-react';
import { Button } from './Button';

export type ChartDataPoint = {
  name: string;
  value: number;
  [key: string]: any;
};

export type ChartType = 'line' | 'bar' | 'pie';

interface ChartComponentProps {
  data: ChartDataPoint[];
  dataKey?: string;
  title: string;
  xAxisLabel?: string;
  yAxisLabel?: string;
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#a569bd', '#5dade2', '#58d68d', '#f4d03f'];

export function ChartComponent({ 
  data, 
  dataKey = 'value', 
  title,
  xAxisLabel = '',
  yAxisLabel = ''
}: ChartComponentProps) {
  const [chartType, setChartType] = useState<ChartType>('line');
  const [chartData, setChartData] = useState<ChartDataPoint[]>([]);

  useEffect(() => {
    if (data && data.length) {
      setChartData(data);
    }
  }, [data]);
  
  const handleDownloadCSV = () => {
    // Create CSV content
    const csvHeader = Object.keys(data[0]).join(',');
    const csvBody = data.map(item => Object.values(item).join(',')).join('\n');
    const csvContent = `${csvHeader}\n${csvBody}`;
    
    // Create a download link
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `${title.replace(/\s+/g, '_')}_data.csv`);
    document.body.appendChild(link);
    
    // Trigger download and clean up
    link.click();
    document.body.removeChild(link);
  };
  
  const handleDownloadPNG = () => {
    // In a real app, you might use html2canvas or a similar library
    // This is a placeholder for the functionality
    alert('PNG download functionality would be implemented with html2canvas or similar library');
  };

  const renderChart = () => {
    if (!chartData.length) {
      return (
        <div className="grid h-64 place-items-center">
          <p>No data available</p>
        </div>
      );
    }

    switch (chartType) {
      case 'line':
        return (
          <ResponsiveContainer width="100%" height={400}>
            <LineChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 25 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="name" 
                label={{ 
                  value: xAxisLabel, 
                  position: 'insideBottomRight', 
                  offset: -10 
                }} 
              />
              <YAxis 
                label={{ 
                  value: yAxisLabel, 
                  angle: -90, 
                  position: 'insideLeft' 
                }} 
              />
              <Tooltip />
              <Legend />
              <Line 
                type="monotone" 
                dataKey={dataKey} 
                stroke="#0088FE" 
                activeDot={{ r: 8 }} 
                strokeWidth={2}
              />
            </LineChart>
          </ResponsiveContainer>
        );
      
      case 'bar':
        return (
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 25 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="name"
                label={{ 
                  value: xAxisLabel, 
                  position: 'insideBottomRight', 
                  offset: -10 
                }} 
              />
              <YAxis 
                label={{ 
                  value: yAxisLabel, 
                  angle: -90, 
                  position: 'insideLeft' 
                }} 
              />
              <Tooltip />
              <Legend />
              <Bar dataKey={dataKey} fill="#0088FE" />
            </BarChart>
          </ResponsiveContainer>
        );
      
      case 'pie':
        return (
          <ResponsiveContainer width="100%" height={400}>
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                labelLine={true}
                outerRadius={150}
                fill="#8884d8"
                dataKey={dataKey}
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(1)}%`}
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(value) => [`${value}`, dataKey]} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        );
      
      default:
        return null;
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h3 className="text-xl font-medium">{title}</h3>
        
        <div className="flex gap-2">
          <div className="flex rounded-md border border-input">
            <Button
              type="button"
              variant={chartType === 'line' ? 'default' : 'ghost'}
              size="sm"
              className="rounded-r-none px-3"
              onClick={() => setChartType('line')}
            >
              <LineChartIcon className="mr-1 h-4 w-4" />
              Line
            </Button>
            <Button
              type="button"
              variant={chartType === 'bar' ? 'default' : 'ghost'}
              size="sm"
              className="rounded-none border-x border-input px-3"
              onClick={() => setChartType('bar')}
            >
              <BarChart3 className="mr-1 h-4 w-4" />
              Bar
            </Button>
            <Button
              type="button"
              variant={chartType === 'pie' ? 'default' : 'ghost'}
              size="sm"
              className="rounded-l-none px-3"
              onClick={() => setChartType('pie')}
            >
              <PieChartIcon className="mr-1 h-4 w-4" />
              Pie
            </Button>
          </div>
          
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleDownloadCSV}
            >
              <Download className="mr-1 h-4 w-4" />
              CSV
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleDownloadPNG}
            >
              <Download className="mr-1 h-4 w-4" />
              PNG
            </Button>
          </div>
        </div>
      </div>
      
      {renderChart()}
    </div>
  );
} 