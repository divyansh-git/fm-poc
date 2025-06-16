import React, { useState } from 'react';
import {
  TableContainer,
  Paper,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Button
} from '@mui/material';
import dayjs from 'dayjs';

interface RangeAvg {
    id: number;
    date:string
    avg_atmospheric_humidity:number | string
    avg_atmospheric_pressure:number | string
    avg_atmospheric_temperature:number | string
    avg_battery_voltage:number | string
    avg_canopy_temperature:number | string
    avg_k_readings:number | string
    avg_leaf_wetness:number | string
    avg_n_readings:number | string
    avg_p_readings:number | string
    avg_soil_humidity:number | string
    avg_soil_moisture_1:number | string
    avg_soil_moisture_2:number | string
    avg_soil_temperature:number | string
    avg_solar_voltage:number | string
    avg_wind_speed:number | string
    cumulative_precipitation:number | string
    max_atmospheric_humidity:number | string
    max_atmospheric_pressure:number | string
    max_atmospheric_temperature:number | string
    max_battery_voltage:number | string
    max_canopy_temperature:number | string
    max_k_readings:number | string
    max_leaf_wetness:number | string
    max_n_readings:number | string
    max_p_readings:number | string
    max_soil_humidity:number | string
    max_soil_moisture_1:number | string
    max_soil_moisture_2:number | string
    max_soil_temperature:number | string
    max_solar_voltage:number | string
    max_wind_speed:number | string
    min_atmospheric_humidity:number | string
    min_atmospheric_pressure: number | string
    min_atmospheric_temperature: number | string
    min_battery_voltage: number | string
    min_canopy_temperature: number | string
    min_k_readings: number | string
    min_leaf_wetness: number | string
    min_n_readings: number | string
    min_p_readings: number | string
    min_soil_humidity: number | string
    min_soil_moisture_1: number | string
    min_soil_moisture_2: number | string
    min_soil_temperature: number | string
    min_solar_voltage: number | string
    min_wind_speed: number | string
  }

// Metric definition
const metricGroups: { key: string; category: string; unit: string }[] = [
  { key: 'atmospheric_temperature', category: 'Weather', unit: '°C' },
  { key: 'atmospheric_pressure', category: 'Weather', unit: 'hPa' },
  { key: 'atmospheric_humidity', category: 'Weather', unit: '%RH' },
  { key: 'wind_speed', category: 'Weather', unit: 'km/h' },
  { key: 'solar_voltage', category: 'Weather', unit: 'V' },
  { key: 'battery_voltage', category: 'Power Supply', unit: 'V' },
  { key: 'canopy_temperature', category: 'Crop Condition', unit: '°C' },
  { key: 'leaf_wetness', category: 'Crop Condition', unit: '%RH' },
  { key: 'k_readings', category: 'Soil Nutrients', unit: 'mg/kg' },
  { key: 'n_readings', category: 'Soil Nutrients', unit: 'mg/kg' },
  { key: 'p_readings', category: 'Soil Nutrients', unit: 'mg/kg' },
  { key: 'soil_moisture_1', category: 'Soil Moisture', unit: 'cb' },
  { key: 'soil_moisture_2', category: 'Soil Moisture', unit: 'cb' },
  { key: 'soil_humidity', category: 'Soil Moisture', unit: '%RH' },
  { key: 'soil_temperature', category: 'Soil Condition', unit: '°Ct' },
];

// Dummy rangeData structure
// Replace this with actual data from your API or props
const rangeData = [
  {
    date: '2025-06-10',
    max_atmospheric_temperature: '35.2',
    min_atmospheric_temperature: '21.5',
    avg_atmospheric_temperature: '28.6',
    max_atmospheric_pressure: '1015',
    min_atmospheric_pressure: '1002',
    avg_atmospheric_pressure: '1008.5',
    cumulative_precipitation: '12.3',
    // ... other metrics
  },
  {
    date: '2025-06-11',
    max_atmospheric_temperature: '33.0',
    min_atmospheric_temperature: '22.0',
    avg_atmospheric_temperature: '27.5',
    max_atmospheric_pressure: '1014',
    min_atmospheric_pressure: '1001',
    avg_atmospheric_pressure: '1007.8',
    cumulative_precipitation: '0',
    // ... other metrics
  }
];

const MetricTable = () => {
  const [showMore, setShowMore] = useState(false);
  const initialVisibleRows = 5;

  const visibleMetricGroups = showMore
    ? metricGroups
    : metricGroups.slice(0, initialVisibleRows);

  return (
    <>
      {rangeData && rangeData.length > 0 ? (
        <TableContainer component={Paper} sx={{ marginTop: 2, borderRadius: '10px' }}>
          <Table>
            <TableHead>
              <TableRow sx={{ backgroundColor: '#00A9AC' }}>
                <TableCell sx={{ border: '1px solid #ccc', borderRight: '1px solid black', textAlign: 'center' }} />
                {rangeData.map((data) => (
                  <TableCell
                    key={data.date || 'range-data'}
                    colSpan={3}
                    sx={{
                      border: '1px solid #ccc',
                      borderRight: '1px solid black',
                      textAlign: 'center',
                      fontWeight: '700',
                      color: 'white',
                      fontSize: '14px'
                    }}
                  >
                    {data.date && dayjs(data.date).isValid()
                      ? dayjs(data.date).format('DD/MM/YYYY')
                      : 'Range Data'}
                  </TableCell>
                ))}
              </TableRow>
              <TableRow sx={{ backgroundColor: '#F4EDED' }}>
                <TableCell sx={{ border: '1px solid #ccc', borderRight: '1px solid black', textAlign: 'center', fontWeight: '700' }}>Parameter</TableCell>
                {rangeData.map(() => (
                  <>
                    <TableCell sx={{ border: '1px solid #ccc', textAlign: 'center', fontWeight: '700' }}>Max</TableCell>
                    <TableCell sx={{ border: '1px solid #ccc', textAlign: 'center', fontWeight: '700' }}>Min</TableCell>
                    <TableCell sx={{ border: '1px solid #ccc', borderRight: '1px solid black', textAlign: 'center', fontWeight: '700' }}>Avg</TableCell>
                  </>
                ))}
              </TableRow>
            </TableHead>

            <TableBody>
              {visibleMetricGroups.map(({ key, category, unit }, index) => {
                const showCategory =
                  index === 0 || category !== visibleMetricGroups[index - 1].category;

                return (
                  <React.Fragment key={key}>
                    {showCategory && (
                      <TableRow>
                        <TableCell
                          colSpan={1 + rangeData.length * 3}
                          sx={{
                            backgroundColor: '#e0f7fa',
                            fontWeight: 700,
                            textAlign: 'left',
                            paddingLeft: 2,
                            border: '1px solid #ccc'
                          }}
                        >
                          {category}
                        </TableCell>
                      </TableRow>
                    )}

                    <TableRow>
                      <TableCell
                        sx={{
                          border: '1px solid #ccc',
                          textAlign: 'center',
                          borderRight: '1px solid black',
                          fontWeight: '700',
                          width: '250px'
                        }}
                      >
                        {`${key.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())} (${unit})`}
                      </TableCell>
                      {rangeData.map((data) => {
                         const maxKey = `max_${key}` as keyof RangeAvg;
                         const minKey = `min_${key}` as keyof RangeAvg;
                         const avgKey = `avg_${key}` as keyof RangeAvg;

                  return (
                    <>
                      <TableCell sx={{ border: '1px solid #ccc', textAlign: 'center' }}>
                        {parseFloat(data[maxKey] as string) || parseFloat(data[maxKey] as string) === 0
                          ? parseFloat(data[maxKey] as string).toFixed(1)
                          : data[maxKey]}
                      </TableCell>
                      <TableCell sx={{ border: '1px solid #ccc', textAlign: 'center' }}>
                        {parseFloat(data[minKey] as string) || parseFloat(data[minKey] as string) === 0
                          ? parseFloat(data[minKey] as string).toFixed(1)
                          : data[minKey]}
                      </TableCell>
                      <TableCell sx={{ border: '1px solid #ccc',borderRight:'1px solid black', textAlign: 'center' }}>
                        {parseFloat(data[avgKey] as string) || parseFloat(data[avgKey] as string) === 0
                          ? parseFloat(data[avgKey] as string).toFixed(1)
                          : data[avgKey]}
                      </TableCell>
                     
                    </>
                  );
                      })}
                    </TableRow>
                  </React.Fragment>
                );
              })}

              {/* Toggle Button */}
              {metricGroups.length > initialVisibleRows && (
                <TableRow>
                  <TableCell colSpan={1 + rangeData.length * 3} align="center">
                    <Button
                      variant="outlined"
                      size="small"
                      onClick={() => setShowMore(!showMore)}
                    >
                      {showMore ? 'View Less' : 'View More'}
                    </Button>
                  </TableCell>
                </TableRow>
              )}

              {/* Precipitation row at the bottom */}
              <TableRow>
                <TableCell sx={{ border: '1px solid #ccc', textAlign: 'center', fontWeight: '700' }}>
                  Precipitation (mm)
                </TableCell>
                {rangeData.map((data) => (
                  <TableCell
                    key={`precip-${data.date}`}
                    sx={{ border: '1px solid #ccc', borderRight: '1px solid black', textAlign: 'center' }}
                    colSpan={3}
                  >
                    {parseFloat(data.cumulative_precipitation) || parseFloat(data.cumulative_precipitation) === 0
                      ? parseFloat(data.cumulative_precipitation).toFixed(1)
                      : data.cumulative_precipitation || '--'}
                  </TableCell>
                ))}
              </TableRow>
            </TableBody>
          </Table>
        </TableContainer>
      ) : (
        <p>No data to display</p>
      )}
    </>
  );
};

export default MetricTable;
