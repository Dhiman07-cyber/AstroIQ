import { format } from 'date-fns';

export interface Dataset {
  id: string;
  title: string;
  description: string;
  satellite: string;
  instrument?: string;
  parameter: string;
  captureDate: Date;
  region: string;
  resolution?: string;
  fileSize?: string;
  downloadUrl?: string;
  previewUrl?: string;
}

export interface FilterValues {
  satellite: string;
  parameter: string;
  dateFrom: Date | null;
  dateTo: Date | null;
  region: string;
}

export const mockDatasets: Dataset[] = [
  {
    id: "dataset-1",
    title: "Sea Surface Temperature - Bay of Bengal",
    description: "Daily mean sea surface temperature data from INSAT-3D satellite",
    satellite: "INSAT-3D",
    instrument: "IMAGER",
    parameter: "Sea Surface Temperature",
    captureDate: new Date(2023, 6, 15),
    region: "Bay of Bengal",
    resolution: "4km",
    fileSize: "24.5 MB",
    downloadUrl: "#",
    previewUrl: "#"
  },
  {
    id: "dataset-2",
    title: "Aerosol Optical Depth - North India",
    description: "Atmospheric aerosol loading measurements over Northern India",
    satellite: "INSAT-3D",
    instrument: "SOUNDER",
    parameter: "Aerosol Optical Depth",
    captureDate: new Date(2023, 7, 22),
    region: "North India",
    resolution: "4km",
    fileSize: "18.3 MB",
    downloadUrl: "#",
    previewUrl: "#"
  },
  {
    id: "dataset-3",
    title: "Cloud Top Temperature - Arabian Sea",
    description: "Cloud top temperature measurements for weather forecasting",
    satellite: "INSAT-3DR",
    instrument: "IMAGER",
    parameter: "Cloud Top Temperature",
    captureDate: new Date(2023, 8, 5),
    region: "Arabian Sea",
    resolution: "4km",
    fileSize: "32.1 MB",
    downloadUrl: "#",
    previewUrl: "#"
  },
  {
    id: "dataset-4",
    title: "Rainfall Estimation - Southern Peninsula",
    description: "Quantitative precipitation estimates using satellite data",
    satellite: "INSAT-3DR",
    instrument: "IMAGER",
    parameter: "Rainfall",
    captureDate: new Date(2023, 9, 10),
    region: "Southern India",
    resolution: "4km",
    fileSize: "15.7 MB",
    downloadUrl: "#",
    previewUrl: "#"
  },
  {
    id: "dataset-5",
    title: "Ocean Color - Coastal Waters",
    description: "Ocean color data for monitoring phytoplankton and water quality",
    satellite: "Oceansat-2",
    instrument: "OCM",
    parameter: "Ocean Color",
    captureDate: new Date(2023, 5, 18),
    region: "Coastal India",
    resolution: "300m",
    fileSize: "42.3 MB",
    downloadUrl: "#",
    previewUrl: "#"
  },
  {
    id: "dataset-6",
    title: "Wind Vector Data - Indian Ocean",
    description: "Ocean surface wind vector measurements for weather forecasting",
    satellite: "Oceansat-2",
    instrument: "SCAT",
    parameter: "Ocean Winds",
    captureDate: new Date(2023, 6, 30),
    region: "Indian Ocean",
    resolution: "50km",
    fileSize: "8.6 MB",
    downloadUrl: "#",
    previewUrl: "#"
  }
];

export const filterDatasets = (datasets: Dataset[], filters: FilterValues): Dataset[] => {
  return datasets.filter(dataset => {
    // Filter by satellite
    if (filters.satellite !== 'All Satellites' && dataset.satellite !== filters.satellite) {
      return false;
    }
    
    // Filter by parameter
    if (filters.parameter !== 'All Parameters' && dataset.parameter !== filters.parameter) {
      return false;
    }
    
    // Filter by region
    if (filters.region !== 'All Regions' && dataset.region !== filters.region) {
      return false;
    }
    
    // Filter by date range
    if (filters.dateFrom && dataset.captureDate < filters.dateFrom) {
      return false;
    }
    
    if (filters.dateTo && dataset.captureDate > filters.dateTo) {
      return false;
    }
    
    return true;
  });
}; 