'use client';
import * as React from 'react';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Box from '@mui/material/Box';
import { FormControl, FormHelperText, Grid, InputLabel, MenuItem, Select } from '@mui/material';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { fetchCrops } from '@/lib/apifetch/cropFetch';
import { fetchIoTData } from '@/lib/apifetch/report';
import { z as zod } from 'zod';

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

type DataPoint = {
  name: string;
  airTemp: number;
  airHumidity: number;
  soilTemp: number;
  windPressure: number;
  soilMoisture: number;
  solarRadiation: number;
  precipitation: number;
  windSpeed: number;
};

export interface Crop {
  id: number;
  farm_id: number;
  farmer_id: string;
  farm_name: string;
  crop_name: string;
}

interface IotFarmData {
  Iot_farm: number;
}

const schema = zod.object({
  farmer: zod.string().min(1, { message: 'Farmer Search is required' }),
  field1: zod.coerce.number().min(1, { message: 'Farmer Selection is required' }).nullable(),
  field2: zod.coerce.number().min(1, { message: 'Farmer Selection is required' }).nullable(),
});

export type Values = zod.infer<typeof schema>;


export const CompareIoTFarm: React.FC = () => {

  const [farms, setFarms] = useState<Crop[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [chartData, setChartData] = useState<any>([]); // State to store chart data

  const { control, watch, formState: { errors } } = useForm<Values>({
    defaultValues: {
      farmer: '',
      field1: null,
      field2: null,
    },
    resolver: zodResolver(schema)
  });
  // State to toggle visibility of each line
  const [showAirTemp, setShowAirTemp] = useState(true);
  const [showAirHumidity, setShowAirHumidity] = useState(true);
  const [showSoilTemp, setShowSoilTemp] = useState(true);
  const [showWindPressure, setShowWindPressure] = useState(true);
  const [showSoilMoisture, setShowSoilMoisture] = useState(true);
  const [showSolarRadiation, setShowSolarRadiation] = useState(true);
  const [showPrecipitation, setShowPrecipitation] = useState(true);
  const [showWindSpeed, setShowWindSpeed] = useState(true);

  const data: DataPoint[] = [
    { name: 'Jan', airTemp: 22, airHumidity: 65, soilTemp: 18, windPressure: 1012, soilMoisture: 40, solarRadiation: 250, precipitation: 50, windSpeed: 12 },
    { name: 'Feb', airTemp: 24, airHumidity: 60, soilTemp: 20, windPressure: 1015, soilMoisture: 35, solarRadiation: 270, precipitation: 40, windSpeed: 15 },
    { name: 'Mar', airTemp: 28, airHumidity: 55, soilTemp: 22, windPressure: 1010, soilMoisture: 30, solarRadiation: 300, precipitation: 45, windSpeed: 14 },
    { name: 'Apr', airTemp: 30, airHumidity: 50, soilTemp: 25, windPressure: 1008, soilMoisture: 25, solarRadiation: 350, precipitation: 30, windSpeed: 18 },
    { name: 'May', airTemp: 32, airHumidity: 45, soilTemp: 28, windPressure: 1005, soilMoisture: 20, solarRadiation: 400, precipitation: 20, windSpeed: 20 },
    { name: 'Jun', airTemp: 34, airHumidity: 40, soilTemp: 30, windPressure: 1002, soilMoisture: 15, solarRadiation: 450, precipitation: 10, windSpeed: 22 },
    { name: 'Jul', airTemp: 35, airHumidity: 38, soilTemp: 32, windPressure: 1000, soilMoisture: 10, solarRadiation: 500, precipitation: 5, windSpeed: 25 },
    { name: 'Aug', airTemp: 33, airHumidity: 42, soilTemp: 31, windPressure: 1003, soilMoisture: 12, solarRadiation: 480, precipitation: 8, windSpeed: 23 },
    { name: 'Sep', airTemp: 30, airHumidity: 47, soilTemp: 29, windPressure: 1007, soilMoisture: 18, solarRadiation: 460, precipitation: 12, windSpeed: 21 },
    { name: 'Oct', airTemp: 28, airHumidity: 53, soilTemp: 26, windPressure: 1010, soilMoisture: 22, solarRadiation: 420, precipitation: 18, windSpeed: 19 },
    { name: 'Nov', airTemp: 25, airHumidity: 58, soilTemp: 23, windPressure: 1012, soilMoisture: 25, solarRadiation: 390, precipitation: 25, windSpeed: 16 },
    { name: 'Dec', airTemp: 22, airHumidity: 60, soilTemp: 20, windPressure: 1015, soilMoisture: 30, solarRadiation: 350, precipitation: 30, windSpeed: 14 },
  ];

  useEffect(() => {
    const getFarmData = async () => {
      setLoading(true);
      try {
        const IoTFarmData = await fetchIoTData();
        const IotFarms = IoTFarmData.data.results.map((item: IotFarmData) => item.Iot_farm);
        const response = await fetchCrops();
        if (response?.success) {
          const farmIds = response.crop.map((crop: Crop) => crop.farm_id);
          const IotfarmArray = IotFarms.filter((value: number) => farmIds.includes(value));
          const filteredCrops = response?.crop.filter((crop: Crop) => IotfarmArray.includes(crop.farm_id));
          setFarms(filteredCrops);
        } else {
          setFarms([]);
        }
      } catch (error) {
        setFarms([]);
      } finally {
        setLoading(false);
      }
    };
    getFarmData();
  }, []);

  const toggleLine = (param: number) => {
    if (param === 1) setShowAirTemp(!showAirTemp);
    if (param === 2) setShowAirHumidity(!showAirHumidity);
    if (param === 3) setShowSoilTemp(!showSoilTemp);
    if (param === 4) setShowWindPressure(!showWindPressure);
    if (param === 5) setShowSoilMoisture(!showSoilMoisture);
    if (param === 6) setShowSolarRadiation(!showSolarRadiation);
    if (param === 7) setShowPrecipitation(!showPrecipitation);
    if (param === 8) setShowWindSpeed(!showWindSpeed);
  };

  return (
    <div>
      {/* Chart */}
      <Box sx={{ padding: 2 }}>
      {/* Dropdown for farm selection */}
      <Grid container spacing={2} sx={{ marginTop: 2, marginBottom: 2 }}>
        <Grid item sm={6} xs={12}>
          <Controller
            name="field1"
            control={control}
            render={({ field }) => (
              <FormControl fullWidth>
                <InputLabel>Farm 1</InputLabel>
                <Select {...field} label="farm1">
                  {farms.length > 0 ? farms.map((el) => (
                    <MenuItem key={el.farm_id} value={el.farm_id}>{el.farm_name}</MenuItem>
                  )) : <MenuItem disabled>No Farmers Available</MenuItem>}
                </Select>
                {errors.field1 && <FormHelperText>{errors.field1.message}</FormHelperText>}
              </FormControl>
            )}
          />
        </Grid>
        <Grid item sm={6} xs={12}>
          <Controller
            name="field2"
            control={control}
            render={({ field }) => (
              <FormControl fullWidth>
                <InputLabel>Farm 2</InputLabel>
                <Select {...field} label="farm2">
                  {farms.length > 0 ? farms.map((el) => (
                    <MenuItem key={el.farm_id} value={el.farm_id}>{el.farm_name}</MenuItem>
                  )) : <MenuItem disabled>No Farmers Available</MenuItem>}
                </Select>
                {errors.field2 && <FormHelperText>{errors.field2.message}</FormHelperText>}
              </FormControl>
            )}
          />
        </Grid>
      </Grid>

   
    </Box>
      <ResponsiveContainer width="100%" height={400}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" />
          <Tooltip />
          <Legend />

          {/* Y-Axis for air temperature */}
          <YAxis yAxisId="left1" orientation="left" stroke="#8884d8" dx={1} />
          {showAirTemp && <Line yAxisId="left1" type="monotone" dataKey="airTemp" stroke="#8884d8" />}

          {/* Y-Axis for air humidity */}
          <YAxis yAxisId="left2" orientation="left" stroke="#82ca9d" dx={1} />
          {showAirHumidity && <Line yAxisId="left2" type="monotone" dataKey="airHumidity" stroke="#82ca9d" />}

          {/* Y-Axis for soil temperature */}
          <YAxis yAxisId="left3" orientation="left" stroke="#ffc658" dx={1} />
          {showSoilTemp && <Line yAxisId="left3" type="monotone" dataKey="soilTemp" stroke="#ffc658" />}

          {/* Y-Axis for wind pressure */}
          <YAxis yAxisId="left4" orientation="left" stroke="#ff7300" dx={1} />
          {showWindPressure && <Line yAxisId="left4" type="monotone" dataKey="windPressure" stroke="#ff7300" />}

          {/* Y-Axis for soil moisture */}
          <YAxis yAxisId="left5" orientation="left" stroke="#413ea0" dx={1} />
          {showSoilMoisture && <Line yAxisId="left5" type="monotone" dataKey="soilMoisture" stroke="#413ea0" />}

          {/* Y-Axis for solar radiation */}
          <YAxis yAxisId="left6" orientation="left" stroke="#8884d8" dx={1} />
          {showSolarRadiation && <Line yAxisId="left6" type="monotone" dataKey="solarRadiation" stroke="#8884d8" />}

          {/* Y-Axis for precipitation */}
          <YAxis yAxisId="left7" orientation="left" stroke="#82ca9d" dx={1} />
          {showPrecipitation && <Line yAxisId="left7" type="monotone" dataKey="precipitation" stroke="#82ca9d" />}

          {/* Y-Axis for wind speed */}
          <YAxis yAxisId="left8" orientation="left" stroke="#ffc658" dx={1} />
          {showWindSpeed && <Line yAxisId="left8" type="monotone" dataKey="windSpeed" stroke="#ffc658" />}
        </LineChart>
      </ResponsiveContainer>

      {/* Buttons to toggle visibility, moved below the chart */}
      <div style={{ textAlign: 'center', marginTop: '20px' }}>
        <button onClick={() => toggleLine(1)}>Toggle Air Temp Line</button>
        <button onClick={() => toggleLine(2)}>Toggle Air Humidity Line</button>
        <button onClick={() => toggleLine(3)}>Toggle Soil Temp Line</button>
        <button onClick={() => toggleLine(4)}>Toggle Wind Pressure Line</button>
        <button onClick={() => toggleLine(5)}>Toggle Soil Moisture Line</button>
        <button onClick={() => toggleLine(6)}>Toggle Solar Radiation Line</button>
        <button onClick={() => toggleLine(7)}>Toggle Precipitation Line</button>
        <button onClick={() => toggleLine(8)}>Toggle Wind Speed Line</button>
      </div>
    </div>
  );
};

