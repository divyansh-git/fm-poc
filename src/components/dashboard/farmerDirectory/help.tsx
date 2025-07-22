
'use client';

import dynamic from "next/dynamic";
import * as React from 'react';
import { useState, useEffect } from 'react';
import { useForm, Controller, SubmitHandler, set } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
// import Alert from '@mui/material/Alert';
// import CardActions from '@mui/material/CardActions';
// import CardContent from '@mui/material/CardContent';
// import CardHeader from '@mui/material/CardHeader';
// import Divider from '@mui/material/Divider';
// import FormControl from '@mui/material/FormControl';
// import InputLabel from '@mui/material/InputLabel';
// import MenuItem from '@mui/material/MenuItem';
// import OutlinedInput from '@mui/material/OutlinedInput';
import dayjs, { Dayjs } from 'dayjs';
// import Select from '@mui/material/Select';
import { axisClasses, ChartsReferenceLine, LineChart, PiecewiseColorLegend } from '@mui/x-charts';
// import TextField from '@mui/material/TextField';
// import FormHelperText from '@mui/material/FormHelperText';
import { z as zod } from 'zod'
import { Box, Grid } from '@mui/system';
import { Collapse, FormControl, InputLabel, MenuItem, Paper, Select, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from '@mui/material';
import axios from 'axios';
// import CloseIcon from '@mui/icons-material/Close';
import IconButton from '@mui/material/IconButton';
import { fetchAllCrops, fetchcrop, fetchFarmByID } from '@/lib/apifetch/FarmerDirectoryRoutes';
import { Loader } from '@/components/loader/laoder';
import { BarChart } from '@mui/x-charts/BarChart';
import { DateCalendar, DatePicker, LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { Avatar, Badge} from '@mui/material';
import { PickersDay, PickersDayProps } from "@mui/x-date-pickers";
import { ExpandMore, ExpandLess } from '@mui/icons-material';
// import { tree } from 'next/dist/build/templates/app-page';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import { CssBaseline } from '@mui/material';
// import FarmMap from './farmMaps'; q
import {  TileLayer } from 'react-leaflet';
import {LatLngTuple } from 'leaflet';
// import 'leaflet/dist/leaflet.css';
// import L from 'leaflet';
import 'leaflet/dist/leaflet.css';  
import { start } from "repl";
import download from '../../../../public/assets/material-symbols_download-rounded.svg'
import apiClient from "@/lib/auth/apiClient";

const MapContainer = dynamic(() => import('react-leaflet').then(mod => mod.MapContainer), { ssr: false });
// const TileLayer = dynamic(() => import('react-leaflet').then(mod => mod.TileLayer), { ssr: false });
const Polyline = dynamic(() => import('react-leaflet').then(mod => mod.Polyline), { ssr: false });
// const Marker = dynamic(() => import("react-leaflet").then(mod => mod.Marker), { ssr: false });
// const Popup = dynamic(() => import("react-leaflet").then(mod => mod.Popup), { ssr: false });

const theme = createTheme({
  typography: {
    fontFamily: 'Montserrat, Times, sans-serif', // Global font family
  },
});




interface addTractorProps {
    // setModal: React.Dispatch<React.SetStateAction<boolean>>;
    farmId: number;
    farmName:string;
    id:number
  }
  interface dataType{
    parameter:string,
    reading:number[],
    timestamp:string[],
    limit:number[],
    header:string,
    label:string,
    color:string
}

type ReadingData = {
    obj: {
      reading: number | {[key:string]:number};
      timestamp?: string;
    };
  };

type RangeType = {
  [key: string]: number[]; // or any other type if needed
};

type HeadersType = {
  [key: string]: string; // or any other type if needed
};
type LabelType = {
  [key: string]: string; // or any other type if needed
};

type ColorType = {
  [key: string]: string; // or any other type if needed
};

type ButtonType = {
  soil_condition: string;
  soil_nutrients: string;
  power_Supply: string;
  crop_condition: string;
  weather: string;
  rain: string;
};

const ButtonTypes: ButtonType = {
  weather: "Weather",
  rain: "Rain",
  soil_condition: "Soil Condition", 
  soil_nutrients: "Soil Nutrients",
  crop_condition: "Crop Condition",
  power_Supply: "Power Supply",
};

const headers:HeadersType={
  rain_guage_readings:"Rain Guage",
  battery_voltage_readings:"Battery Voltage",
  atmospheric_tempratrature_readings:"Atmospheric Temperature",
  atmospheric_pressure_redings:"Atmospheric Pressure",
  atmospheric_humidity_readings:"Atmospheric Humidity",
  soil_temprature_readings:"Soil Temperature",
  lux_readings:"Lux Readings",
  wind_speed_readings:"Wind Speed",
  soil_moisture_reading_1:"Soil Moisture 1",
  soil_moistre_readings_2:"Soil Moisture 2",
  soil_humidity_readings:"Soil Humidity",
  leaf_wetness_readings:"Leaf Wetness",
  solar_voltage_readings:"Solar Voltage",
  npk_readings:"NPK Readings",
  
}



const label:LabelType={
  rain_guage_readings:"mm",
  battery_voltage_readings:"Voltage",
  atmospheric_tempratrature_readings:"°Celsius",
  atmospheric_pressure_redings:"hPa",
  atmospheric_humidity_readings:"%RH",
  soil_temprature_readings:"°Celsius",
  lux_readings:"w/m²",
  wind_speed_readings:"km/",
  soil_moisture_reading_1:"cb",
  soil_moistre_readings_2:"cb",
  soil_humidity_readings:"%RH",
  leaf_wetness_readings:"%RH",
  solar_voltage_readings:"Voltage",
  npk_readings:"NPK Readings",

}

const color:ColorType={
rain_guage_readings:"#1f77b4",
atmospheric_tempratrature_readings:"red",
atmospheric_pressure_redings:"blue",
atmospheric_humidity_readings:"lightgreen",
soil_temprature_readings:"orange",
lux_readings:"black",
wind_speed_readings:"gray",
soil_moisture_reading_1:"brown",
soil_moistre_readings_2:"brown",
soil_humidity_readings:"purple",
leaf_wetness_readings:"green",
solar_voltage_readings:"pink",
battery_voltage_readings:"#bcbd22",
npk_readings:"red",

}


const range:RangeType={
  rain_guage_readings:[0,80],
  atmospheric_tempratrature_readings:[0,60],
  atmospheric_pressure_redings:[850,1150],
  atmospheric_humidity_readings:[0,110],
  soil_temprature_readings:[0,60],
  lux_readings:[0,50000],
  wind_speed_readings:[0,20],
  soil_moisture_reading_1:[0,40],
  soil_moistre_readings_2:[0,40],
  soil_humidity_readings:[0,200],
  leaf_wetness_readings:[0,20],
  solar_voltage_readings:[0,30],
  battery_voltage_readings:[0,20],
  npk_readings:[0,400],
}

interface farmer {
  farms:farms[]
}

interface farms {
    farm_name: string;
    area: number;
    land_coordinates: number[][];
  }

  interface Crop {
    id: number;
    variety: string | null;
    crop_name: string;
    crop_type: string;
    farmer_id: number;
    createdAt: string;
    updatedAt: string;
    crop_stage: string | null;
    age_of_crop: string | null;
    sowing_date: string;
    growth_stage: string | null;
    pruning_date: string | null;
    pruning_type: string | null;
    planting_type: string | null;
    harvesting_date: string;
    fruit_pruning_date: string | null;
    initial_crop_stage: string | null;
    initial_crop_stage_date: string | null;
    currentStage: string;
    dayCompleted: number;
  }
  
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

  type Props = {
    rangeData: RangeAvg[];
  };

  interface CropData {
    id: number;
    crop_name: string;
    crop_type: "ST" | "LT";
    age_of_crop: number;
    harvesting_date: string;
    initial_crop_stage:string;
    initial_crop_stage_date:string
    sowing_date:string
    variety : string
    yield:string
  }


interface ApiResponse {
  [key: string]: Array<Object>; // Allows any key with array values
}



const schema = zod.object({
  histogram: zod.string().min(1, { message: 'histogram required' }),
  average: zod.string().min(1, { message: 'average required' }),

});
export type Values = zod.infer<typeof schema>;

  const FarmDetails: React.FC<addTractorProps> = ({farmId, farmName, id}) => {
  const [isPending, setIsPending] = useState<boolean>();
  const [farm,setFarm] = React.useState<farms>()
  const [crop,setCrop] = React.useState<Crop[]>([]);

  const [data,setData] = React.useState<dataType[]>()
  const [reading, setReading]= useState<ApiResponse>({})
  const [loading, setLoading] = useState<boolean>(true); 
  const [showNdvi, SetShowNdvi] = useState<boolean>(false);
  const [showNdmi, SetShowNdmi] = useState<boolean>(false);
  const [dateNdmi, setDateNdmi] = useState<number[]>();
  const [avgNdmi, setAvgNdmi] = useState<number[]>([]);
  const [dateNdvi, setDateNdvi] = useState<number[]>();
  const [avgNdvi, setAvgNdvi] = useState<number[]>([]);
  const [imageUrlNdvi, setimageUrlNdvi] = useState<string | undefined>(undefined);
  const [imageUrlNdmi, setimageUrlNdmi] = useState<string | undefined>(undefined);
  const [cropStage, setCropStage] = useState<string | undefined>(undefined);
  const [allCrops, setAllCrops] = useState<{ [key: string]: CropData[] }>({});

  const [date, setDate] = useState<Dayjs | null>(dayjs());
  const [dateAvgTableFrom, setDateAvgTableFrom] = useState<Dayjs | null>(dayjs());
  const [dateAvgTableTo, setDateAvgTableTo] = useState<Dayjs | null>(dayjs());

  const [binsNdvi, setBinsNdvi] = useState<number[]>();
  const [frequencyNdvi, setFrequencyNdvi] = useState<number[]>([]);
  const [binsNdmi, setBinsNdmi] = useState<number[]>();
  const [frequencyNdmi, setFrequencyNdmi] = useState<number[]>([]);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [divColor, setDivColor] = useState<boolean>(false);
  const [xDomain, setXDomain] = useState<string[]>([]);
  const [farmer, setFarmer] = useState({}); //farmer detail
  const [lat, setLat] = useState<number>(0);
  const [long, setLong] = useState<number>(0);
  const [location, setLocation] = useState<string[]>([]);  
  const [position, setPosition] = useState<LatLngTuple[]>([]);
  const [centerPosition, setCenterPosition] = useState<LatLngTuple>();
  const [activeDiv, setActiveDiv] = useState<number>(1);
  const [isClient, setIsClient] = useState(false);
  const [activeButton, setActiveButton] = useState<string | null>('Weather');
  const [rangeData, setRangeData] = useState<RangeAvg[]>([])
  // const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [selectedCategory, setSelectedCategory] = useState<string[]>([
    "atmospheric_tempratrature_readings",
    "atmospheric_pressure_redings",
    "atmospheric_humidity_readings",
    "wind_speed_readings",
    "lux_readings"
  ]);

  const { control, watch } = useForm({
    defaultValues: {
      histogram: 'ndvi',
      average: 'ndvi',
    },
  });

  const selectedHistogram = watch('histogram');
  const selectedAverage = watch('average');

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
  
  const GraphGroups: { key: string; category: string; unit: string }[] = [
    { key: 'atmospheric_tempratrature_readings', category: 'Weather', unit: '°C' },
    { key: 'atmospheric_pressure_redings', category: 'Weather', unit: 'hPa' },
    { key: 'atmospheric_humidity_readings', category: 'Weather', unit: '%RH' },
    { key: 'wind_speed_readings', category: 'Weather', unit: 'km/h' },
    { key: 'lux_readings', category: 'Weather', unit: 'km/h' },
    { key: 'solar_voltage_readings', category: 'Power Supply', unit: 'V' },
    { key: 'battery_voltage_readings', category: 'Power Supply', unit: 'V' },
    { key: 'leaf_wetness_readings', category: 'Crop Condition', unit: '%RH' },
    { key: 'npk_readings', category: 'Soil Nutrients', unit: 'mg/kg' },
    // { key: 'n_readings', category: 'Soil Nutrients', unit: 'mg/kg' },
    // { key: 'p_readings', category: 'Soil Nutrients', unit: 'mg/kg' },
    { key: 'soil_moisture_reading_1', category: 'Soil Condition', unit: 'cb' },
    { key: 'soil_moistre_readings_2', category: 'Soil Condition', unit: 'cb' },
    { key: 'soil_humidity_readings', category: 'Soil Condition', unit: '%RH' },
    { key: 'soil_temprature_readings', category: 'Soil Condition', unit: '°Ct' },
    { key: 'rain_guage_readings', category: 'Rain', unit: '°Ct' },
    
    
  ];

  const metricCategoryMap = Object.fromEntries(
    metricGroups.map(({ key, category }) => [key, category])
  );



  useEffect(() => {
    // Runs only on client, after hydration
    setIsClient(true);
  }, []);

  const toggleExpand = (parameter: string) => {
    setExpanded((prev) => ({ ...prev, [parameter]: !prev[parameter] }));
  };







  const oneDayData = async (Parameter: string, Range: number[]) => {
    if (!farmId) return;
  
    const endDate = dayjs().format('YYYY/MM/DD');
    const startDate = dayjs().subtract(1, 'day').format('YYYY/MM/DD');
  
    try {
      const oneDayResult = await apiClient.get<{ result: ReadingData[] }>(
        `https://fdcserver.escortskubota.com/admin/farmer/readings/?start_date=${startDate}&end_date=${endDate}&farm_id=${farmId}&parameter=${Parameter}`
      );
  
      const filteredData = oneDayResult.data.result.filter(item => {
        if (typeof item.obj.reading === 'object') {
          const leafHumi = item.obj.reading["leaf_humi"];
          return leafHumi <= Range[1] && leafHumi >= Range[0];
        } else {
          return item.obj.reading <= Range[1] && item.obj.reading >= Range[0];
        }
      });
  
      const Readings = filteredData.map(item => {
        if (typeof item.obj.reading === 'object') {
          return item.obj.reading["leaf_humi"];
        } else {
          return item.obj.reading;
        }
      });
  
      const Timestamps = filteredData.map(item => {
        const formattedTime = dayjs(item.obj.timestamp).format('HH:mm');
        const formattedDate = dayjs(item.obj.timestamp).format('DD MMM');
        return `${formattedTime}, ${formattedDate}`;
      });
  
      setData(prev =>
        prev?.map(el => {
          if (el.parameter === Parameter) {
            return {
              ...el,
              reading: Readings,
              timestamp: Timestamps
            };
          }
          return el;
        })
      );
      const now = new Date();
      const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
      const domain = [];
      for (let i = 0; i <= 24; i++) {
        const dt = new Date(oneDayAgo.getTime() + i * 60 * 60 * 1000); // hourly ticks
        domain.push(dt.toISOString());
      }
      setXDomain(domain);
    } catch (error) {
      console.error("Error fetching 1 day data:", error);
    }
  };

  // const customDate = async (Parameter: string, Range: number[], startDate, endDate) => {
  //   if (!farmId) return;
  
  //   const endDate = dayjs().format('YYYY/MM/DD');
  //   const startDate = dayjs().subtract(1, 'day').format('YYYY/MM/DD');
  
  //   try {
  //     const oneDayResult = await axios.get<{ result: ReadingData[] }>(
  //       `https://fdcserver.escortskubota.com/admin/farmer/readings/?start_date=${startDate}&end_date=${endDate}&farm_id=${farmId}&parameter=${Parameter}`
  //     );
  
  //     const filteredData = oneDayResult.data.result.filter(item => {
  //       if (typeof item.obj.reading === 'object') {
  //         const leafHumi = item.obj.reading["leaf_humi"];
  //         return leafHumi <= Range[1] && leafHumi >= Range[0];
  //       } else {
  //         return item.obj.reading <= Range[1] && item.obj.reading >= Range[0];
  //       }
  //     });
  
  //     const Readings = filteredData.map(item => {
  //       if (typeof item.obj.reading === 'object') {
  //         return item.obj.reading["leaf_humi"];
  //       } else {
  //         return item.obj.reading;
  //       }
  //     });
  
  //     const Timestamps = filteredData.map(item => {
  //       const formattedTime = dayjs(item.obj.timestamp).format('HH:mm');
  //       const formattedDate = dayjs(item.obj.timestamp).format('DD MMM');
  //       return `${formattedTime}, ${formattedDate}`;
  //     });
  
  //     setData(prev =>
  //       prev?.map(el => {
  //         if (el.parameter === Parameter) {
  //           return {
  //             ...el,
  //             reading: Readings,
  //             timestamp: Timestamps
  //           };
  //         }
  //         return el;
  //       })
  //     );
  //   } catch (error) {
  //     console.error("Error fetching 1 day data:", error);
  //   }
  // };
  
  
const oneWeekData  = async(Parameter:string,farm_id: number,Range:number[]) =>{
    const endDate = dayjs().format('YYYY/MM/DD');
    const startDate = dayjs().subtract(7, 'days').format('YYYY/MM/DD');
  
    const oneWeekData = await apiClient.get<{ result: ReadingData[] }>(
        `https://fdcserver.escortskubota.com/admin/farmer/readings/?start_date=${startDate}&end_date=${endDate}&farm_id=${farm_id}&parameter=${Parameter}`
    );
    console.log("zzz", Parameter, oneWeekData.data.result);
        const filteredOneWeekData = oneWeekData.data.result.filter((item) => {
          if (typeof item.obj.reading === 'object') {
            if( Parameter === "leaf_wetness_readings"){
              const leafHumi = item.obj.reading["leaf_humi"];
            
              return (leafHumi <= range[Parameter][1] && leafHumi >= range[Parameter][0]);
            }
            else if(Parameter === "npk_readings"){
              const N = item.obj.reading["N"];
              return (N <= range[Parameter][1] && N >= range[Parameter][0]);
            }
           
        }
        else{
          return (item.obj.reading <=range[Parameter][1] && range[Parameter][0] <= item.obj.reading)
        }
      });
        console.log(Parameter,filteredOneWeekData)
  
        const Readings = filteredOneWeekData.map((item) => {
          if (typeof item.obj.reading === 'object'){
            if( Parameter === "npk_readings"){
              const N = item.obj.reading["N"];
              return N;
            }
          else if(Parameter === "leaf_wetness_readings"){
            const leafHumi = item.obj.reading["leaf_humi"];
            return leafHumi;
          }
            
            
            const leafHumi = item.obj.reading["leaf_humi"];
            return leafHumi;
          }
          else{
            return item.obj.reading
          }
       });
  
    const Timestamps = filteredOneWeekData.map((item) => {
    const formattedTime = dayjs(item.obj.timestamp).format('HH:mm');
    const formattedDate = dayjs(item.obj.timestamp).format('DD MMM');
    return `${formattedTime}, ${formattedDate}`;
    });
    setData((prev) =>
      prev?.map((el: dataType) => {
        if (el.parameter === Parameter) {
          return {
            ...el,         
            reading: Readings,  
            timestamp: Timestamps, 
          };
        }
        return el;  
      })
    );
  }



  useEffect(() => {
    
    const initialData: dataType[] = Object.keys(headers).map((key) => ({
      parameter: key,
      reading: [],
      timestamp: [],
      limit: range[key],
      header: headers[key],
      label: label[key],
      color: color[key],
    }));

    setData(initialData);
    const getNdvi = async() =>{
      try{
        const ndvi =  await apiClient.get(
          `https://tonwv78p3g.execute-api.us-west-2.amazonaws.com/test1/report/${farmId}/ndvi`,
          {
            responseType: "blob",
            headers: {
              "Content-Type": "application/json",
            },
          }
        );
        console.log(ndvi)
        const contentType = ndvi.headers["content-type"];
        if (contentType === "image/png" || contentType === "image/svg+xml") {
          const imageBlob = new Blob([ndvi.data], { type: contentType });
          setimageUrlNdvi(URL.createObjectURL(imageBlob));
        } else {
          console.error("Unsupported content type:", contentType);
        }
      }
      catch(err){
        console.error("Error fetching data:", err);
      }
    }

    const getNdmi = async() =>{
      try{
        const ndmi =  await apiClient.get(
          `https://tonwv78p3g.execute-api.us-west-2.amazonaws.com/test1/report/${farmId}/ndmi`,
          {
            responseType: "blob",
            headers: {
              "Content-Type": "application/json",
            },
          }
        );
        console.log(ndmi)
        const contentType = ndmi.headers["content-type"];
        if (contentType === "image/png" || contentType === "image/svg+xml") {
          const imageBlob = new Blob([ndmi.data], { type: contentType });
          setimageUrlNdmi(URL.createObjectURL(imageBlob));
        } else {
          console.error("Unsupported content type:", contentType);
        }
      }
      catch(err){
        console.error("Error fetching data:", err);
      }
    }
    

    const getAvgNdvi = async() => {
      try{
        const avgNdvi = await apiClient.get(`https://tonwv78p3g.execute-api.us-west-2.amazonaws.com/test1/fmcc?farmID=${farmId}&farmName=${farmName}&index=NDVI`)
        console.log(avgNdvi)
        const arrayOfAvg = avgNdvi.data.avg_index_values;
        const newAvgNdvi = arrayOfAvg.flat();
        setAvgNdvi(newAvgNdvi)
        setDateNdvi(avgNdvi.data.dates)
        console.log(avgNdvi.data.dates)
        console.log(newAvgNdvi)
      }
      catch(err){
        console.log(err)
      }
    }

    const getAvgNdmi = async() => {
      try{
        const avgNdmi = await apiClient.get(`https://tonwv78p3g.execute-api.us-west-2.amazonaws.com/test1/fmcc?farmID=${farmId}&farmName=${farmName}&index=NDMI`)
        console.log(avgNdmi)
        const arrayOfAvg = avgNdmi.data.avg_index_values;
        const newAvgNdmi = arrayOfAvg.flat();
        setAvgNdmi(newAvgNdmi)
        setDateNdmi(avgNdmi.data.dates)
        console.log(avgNdmi.data.dates)
        console.log(newAvgNdmi)
      }
      catch(err){
        console.log(err)
      }
    }

    const rangeAvgData = async () => {
      try {
        console.log('in'); 
    
        const data = await apiClient.post(
          'https://fdcserver.escortskubota.com/admin/farmer/iotdataStatsByRange',
          { 
            farm_id: farmId,
          }
        );
    
        console.log(data)
        setRangeData(data?.data?.allData);
      } catch (err) {
        console.log(err);  
      }
    };
    

    getNdmi()
    getNdvi()
    getAvgNdvi()
    getAvgNdmi()
    rangeAvgData()

  }, []);

  const fetchLocation = async () => {
    console.log("hi",lat,long)
    if (lat !== 0 && long !== 0) {
      const location = await getLocationFromCoordinates(lat, long);
      const locationArray = location.split(",");  
      setLocation(locationArray);
    }
  };

  async function getLocationFromCoordinates(lat: number|undefined, lng: number|undefined): Promise<string> {
    console.log(lat, lng)
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}`;
    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Error with the request: ${response.statusText}`);
      }
      const data: { display_name: string } = await response.json();
      return data?.display_name || "Location not found";
    } catch (error) {
      console.log(error);
      return "Error fetching location";
    }
  }

  const handleAvgData = async() => {
         console.log(dateAvgTableFrom, dateAvgTableTo)
         
          try{
       
            const data = await apiClient.post(`https://fdcserver.escortskubota.com/admin/farmer/iotdataStatsByRange`,{
              farm_id: farmId,
              start_date: dateAvgTableFrom?.format('YYYY-MM-DD'),
              end_date: dateAvgTableTo?.format('YYYY-MM-DD')
            } )
            console.log(data)
            setRangeData(data?.data?.allData);
           
          }
          catch(err){
            console.log(err)
          }
        
    
      };


      const handleClick = (buttonLabel: string) => {
        console.log("buttonLabel", buttonLabel);
    
        setActiveButton(buttonLabel === activeButton ? null : buttonLabel);

        const category = GraphGroups.find((group) => group.category === buttonLabel)?.category || null;
        console.log("category", category);
        const keys = GraphGroups
          .filter((group) => group.category === buttonLabel)
          .map((group) => group.key);
      
        console.log("keys", keys);
        setSelectedCategory(keys)

      };
      
  
  useEffect(() => {

    console.log(farmId)
    const farmData = async() => {
   {
        try{
          // const details = await fetchFarmByID(farmId)
          // console.log(details)
          const res = await fetchcrop(farmId)
          console.log(res?.data?.result?.farm)
          setFarm(res?.data?.result?.farm)
          console.log(res?.data?.result?.crops[0])
          console.log(res?.data?.result?.crops.reverse())
          setCrop(res?.data?.result?.crops)
          setCropStage(res?.data?.result?.crops[res?.data?.result?.crops.length-1]?.currentStage|| 'Harvested')
          if(res?.data?.result?.crops[res?.data?.result?.crops.length-1]?.currentStage!=undefined && res?.data?.result?.crops[res?.data?.result?.crops.length-1]?.currentStage!='Harvested'){
            setDivColor(true)
          }
          const latitude = parseFloat(res?.data?.result?.farm?.land_coordinates[0][1]);
          const longitude = parseFloat(res?.data?.result?.farm?.land_coordinates[0][0]);  
          setLat(latitude)
          setLong(longitude)
          console.log(latitude, longitude)
          const location = await getLocationFromCoordinates(latitude, longitude);
          const locationArray = location.split(", ")
          setLocation(locationArray)
          setLoading(false)
          const allCrops = await fetchAllCrops();
          console.log(allCrops)
          setAllCrops(allCrops?.data?.result)
   
         }
         catch(err){
          console.log(err)
         }
      }
     }
     farmData()
    const fetchAllDefaultData = async () => {
      try {
        const promises = Object.keys(headers).map((parameter) =>
          oneWeekData(parameter, farmId, range[parameter])
    );
    await Promise.all(promises);
  
      } catch (err) {
        console.error("Error loading one-week data on mount", err);
      }
    };
  
    fetchAllDefaultData();
  }, [farmId]);

  useEffect(() => {
    if (farm?.land_coordinates?.length && farm.land_coordinates.length > 0) {
      const positions: LatLngTuple[] = farm.land_coordinates.map(([lng, lat]) => [
        parseFloat(lat.toString()),
        parseFloat(lng.toString()),
      ]);
  
      // Duplicate the first position at the last
      positions.push(positions[0]);
  
      console.log(positions);
      setPosition(positions);
  
      if (positions.length > 0) {
        const total = positions.length;
        const sumLat = positions.reduce((acc, pos) => acc + pos[0], 0);
        const sumLng = positions.reduce((acc, pos) => acc + pos[1], 0);
        const centroid: LatLngTuple = [sumLat / total, sumLng / total];
    
        setCenterPosition(centroid);
      }
    }
  }, [farm]);
  

        useEffect(() => {

            const selectedDate = date?.format('YYYY-MM-DD')
            console.log(farmName);
          const getHistogramNdvi = async () => {
            // if (!farms.length) return;
            try {
              const histogramNdvi = await apiClient.get(
                `https://tonwv78p3g.execute-api.us-west-2.amazonaws.com/test1/histogram?farmID=${farmId}&farmName=${farmName}&index=NDVI&date=${selectedDate}`
              );
              console.log(histogramNdvi);
              if(histogramNdvi.data.histogram){
                console.log(histogramNdvi.data.histogram)
                  setFrequencyNdvi(histogramNdvi.data.histogram)
                  setBinsNdvi(histogramNdvi.data.bins)
              }
            } catch (error) {
              console.error("Error fetching histogram NDVI:", error);
            }
            
          };
  
          const getHistogramNdmi = async () => {
            // if (!farms.length) return;
            try {
              const histogramNdmi = await apiClient.get(
                `https://tonwv78p3g.execute-api.us-west-2.amazonaws.com/test1/histogram?farmID=${farmId}&farmName=${farmName}&index=NDMI&date=${selectedDate}`
              );
              console.log(histogramNdmi);
              if(histogramNdmi.data.histogram){
                setFrequencyNdmi(histogramNdmi.data.histogram)
                setBinsNdmi(histogramNdmi.data.bins)
            }
            } catch (error) {
              console.error("Error fetching histogram NDMI:", error);
            }
          };
  
  
          getHistogramNdvi();
          getHistogramNdmi();
        }, [date]); 



  const renderDayWithBadge = (
    day: Dayjs,
    selectedDates: Dayjs[] | null,
    props: PickersDayProps<Dayjs>
  ) => {
    const isSpecialDate = (dateNdvi || []).some((targetDate) =>
      day.isSame(targetDate, "date")
    );

    return (
      <Badge
        badgeContent={isSpecialDate ? "" : null}
        color="success"
        overlap="circular"
        sx={{
          "& .MuiBadge-badge": {
            fontSize: "0.6rem", 
            height: "10px",
            minWidth: "10px", 
            padding: "0", 
            backgroundColor: "#4FC978",
          },
        }}
      >
        <PickersDay {...props} />
      </Badge>
    );
  };
  
  if (loading) {
    return <Loader/>; 
  }
  
  const downloadCSV = () => {
    if (!rangeData || rangeData.length === 0) return;
  
    let csvContent = 'Parameter';
  
    // Add date headers
    rangeData.forEach(data => {
      const label = data?.date ?? 'Range';
      csvContent += `,${label} Max,${label} Min,${label} Avg`;
      // // Add date-specific headers
      // csvContent += `,${data.date} Max,${data.date} Min,${data.date} Avg`;
    });
    csvContent += '\n';
  
    // Add metric data rows
    metricGroups.forEach(({ key, category, unit }) => {
      let row = `${key.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())} (${unit})`;
  
      rangeData.forEach((data) => {
        const max = (data as any)[`max_${key}`];
        const min = (data as any)[`min_${key}`];
        const avg = (data as any)[`avg_${key}`];
  
        row += `,${max ?? ''},${min ?? ''},${avg ?? ''}`;
      });
  
      csvContent += row + '\n';
    });
  
    // Add precipitation row
    let precipRow = 'Precipitation (mm)';
    rangeData.forEach((data) => {
      precipRow += `,${data.cumulative_precipitation ?? ''},,`; // pad for colSpan=3
    });
    csvContent += precipRow + '\n';
  
    // Trigger download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'range_data.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  

   return (
    <>
            <ThemeProvider theme={theme}>
              <CssBaseline /> {/* This ensures the default styles are reset */}
                <Box>
          <Box sx={{ width: '100%', maxWidth: '100%', maxHeight: '100%', overflowY: 'auto', backgroundColor: '#E8F3F3'}}>


          <Card sx={{ padding: 2 }}>
  <Box display="flex" justifyContent="space-between" flexDirection={{ xs: 'column', sm: 'row' }}>
    {/* Left Box: Farm Information */}
    <Box sx={{ width: { xs: '100%', sm: '49%' }, padding: 2, marginBottom: { xs: 2, sm: 0 } }}>
      <Box>
        <Typography sx={{ marginBottom: 1, fontFamily: 'Montserrat, Times, sans-serif', fontSize: '18px', fontWeight: 'bold' }}>
          Farm Information
        </Typography>
        <span
          style={{
            backgroundColor: '#FFDDDD',
            padding: '10px',
            borderRadius: '5px',
            color: '#EC2023',
            fontFamily: 'Montserrat, Times, sans-serif',
            fontSize: '16px',
          }}
        >
          <b>Farm ID : {farmId}</b>
        </span>
      </Box>

      <Box sx={{ display: 'flex', width: '100%' }}>
        <table style={{ padding: '16px', width: '100%', borderRadius: '10px' }}>
          <tbody>
            <tr>
              <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize: '15px' }}>Farm name :</td>
              <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize: '15px' }}>
                <b>{farm?.farm_name}</b>
              </td>
            </tr>
            <tr>
              <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize: '15px' }}>Farm area (Acre):</td>
              <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize: '15px' }}>
                <b>{farm?.area.toFixed(2)}</b>
              </td>
            </tr>
            <tr>
              <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize: '15px' }}>Location :</td>
              <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize: '15px' }}>
                <b>{location.slice(0, 2).join(', ')}</b>
              </td>
            </tr>
            <tr>
              <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize: '15px' }}>Coordinates :</td>
              <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize: '15px' }}>
                <b>{farm?.land_coordinates[0][1].toFixed(6)}, {farm?.land_coordinates[0][0].toFixed(6)}</b>
              </td>
            </tr>
          </tbody>
        </table>
      </Box>
    </Box>

    {/* Right Box: Map */}
    <Box sx={{ width: { xs: '100%', sm: '49%' }, display: 'flex', justifyContent: 'center', margin: 1 }}>
      <MapContainer
        center={centerPosition}
        zoom={20}
        style={{ height: '220px', width: '100%', marginTop: '20px' }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
        />
        {position?.length > 1 && <Polyline positions={position} color="blue" weight={3} />}
      </MapContainer>
    </Box>
  </Box>
</Card>


                  <Box  sx={{
                        marginTop: 2,
                        marginBottom: 2,
                        backgroundColor: '#E8F3F3',
                        display: 'flex',
                        flexDirection: { xs: 'column', sm: 'row' },
                        justifyContent: 'space-between', // adds space between children horizontally
                      }}>
                  <Box  sx={{
                        backgroundColor: 'White',
                        width: { xs: '100%', sm: '49%' }, // full width on xs, 48% on sm and above
                        padding: 2,
                        marginBottom: { xs: 2, sm: 0 },
                        borderRadius: 1,
                      }}>
                    <Typography sx={{ marginBottom: 1, fontFamily: 'Montserrat, Times, sans-serif', fontSize: '18px', fontWeight: 'bold' }}>
                      Current Crop Information
                    </Typography>
                    <hr />
                      <Box sx={{display: 'flex', justifyContent: 'center', width: '100%', margin:1 }}>
                              <table style={{ width: '100%', borderRadius:'10px' }}>
                                <tbody>
                                  <tr>
                                    <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}>Crop name :</td>
                                    <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}><b>{crop[0]?.crop_name}</b></td>
                                  </tr>
                                  <tr>
                                    <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}>Crop Stage :</td>
                                    <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}><b>{crop[0]?.currentStage}</b></td>
                                  </tr>
                                  <tr>
                                    <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}>Crop Type :</td>
                                    <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}><b>{crop[0]?.crop_type}</b></td>
                                  </tr>
                                  {crop[0]?.age_of_crop && <tr>
                                    <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}>Age Of Crop :</td>
                                    <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}><b>{crop[0]?.age_of_crop}</b></td>
                                  </tr>}
                                  <tr>
                                    <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}>Days Completed :</td>
                                    <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}><b>{crop[0]?.dayCompleted}</b></td>
                                  </tr>
                                  {crop[0]?.sowing_date && <tr>
                                    <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}>Sowing Date :</td>
                                    <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}><b>{crop[0]?.sowing_date}</b></td>
                                  </tr>}
                                  {crop[0]?.initial_crop_stage_date && <tr>
                                    <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}>Pruning Date :</td>
                                    <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}><b>{crop[0]?.initial_crop_stage_date}</b></td>
                                  </tr>}
                                 {crop[0]?.harvesting_date && <tr>
                                    <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}>Harvested Date :</td>
                                    <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}><b>{crop[0]?.harvesting_date}</b></td>
                                  </tr>}
                                </tbody>
                              </table>
                        </Box>                    
                  </Box>

                    <Box  sx={{
                            backgroundColor: 'White',
                            width: { xs: '100%', sm: '49%' },
                            padding: 2,
                            borderRadius: 1,
                          }}>
                      <Typography sx={{ marginBottom: 1, fontFamily: 'Montserrat, Times, sans-serif', fontSize: '18px', fontWeight: 'bold' }}>
                      Farm Alerts
                    </Typography>
                    <hr />
                  </Box>
                </Box>


                <Box sx={{ backgroundColor: 'white', padding: 2 }}>
    <Box sx={{ overflowX: 'auto' }}>
    <Typography sx={{ marginBottom: 1, fontFamily: 'Montserrat, Times, sans-serif', fontSize: '18px', fontWeight: 'bold' }}>
                      Crop History
                    </Typography>
                    <hr />
    <Table sx={{ width: '100%', marginTop: 2 }}>
                  <TableHead>
                    <TableRow>
                    <TableCell sx={{fontWeight:'700'}}>Crop ID</TableCell>

                      <TableCell sx={{fontWeight:'700'}}>Crop Name</TableCell>
                      <TableCell sx={{fontWeight:'700'}}>Crop Type</TableCell>
                      <TableCell sx={{fontWeight:'700'}}>Current Stage</TableCell>
                      <TableCell sx={{fontWeight:'700'}}>Sowing / Pruning Date</TableCell>
                      <TableCell sx={{fontWeight:'700'}}>Harvesting Date</TableCell>
                      <TableCell sx={{fontWeight:'700'}}>Age of Crop</TableCell>
                      <TableCell sx={{fontWeight:'700'}}>Days Completed</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                      { crop?.length ? (
                        crop?.map((c) => (
                          <TableRow key={c?.id || 'id'}>
                            <TableCell>{c?.id}</TableCell>
                            <TableCell>{c?.crop_name}</TableCell>
                            <TableCell>{c?.crop_type}</TableCell>
                            <TableCell>{c?.currentStage}</TableCell>
                            <TableCell>{c?.sowing_date ? c?.sowing_date :c?.initial_crop_stage_date}</TableCell>
                            <TableCell>{c?.harvesting_date}</TableCell>
                            <TableCell>{c?.age_of_crop || 'N/A'}</TableCell>
                            <TableCell>{c?.harvesting_date ? '' : c?.dayCompleted}</TableCell>
                          </TableRow>
                        ))
                      ) : (
                        <TableRow>
                          <TableCell colSpan={7} align="center">
                            No crop data available.
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                </Table>
    </Box>
                
              </Box>

    <Box sx={{ textAlign: 'center' }}>
    
      <Box sx={{ display: 'flex', justifyContent: 'space-between', marginTop: 2 }}>
      <Button
        // variant="contained"
        // color={activeDiv === 1 ? 'primary' : 'default'}
        onClick={() => setActiveDiv(1)}
        sx={{ marginLeft:  { xs: 0, sm: 20 },  width: { xs: '140px', sm: '25%' },fontSize: '22px', color: activeDiv === 1 ? '#00A9AC' : 'gray' ,fontWeight:800,borderBottom: activeDiv === 1 ? '2px solid #00A9AC' : '2px solid transparent',
        transition: 'border-bottom 0.3s ease', }}
      >
        Remote Sensing
      </Button>
      <Button
        // variant="contained"
      
        onClick={() => setActiveDiv(2)}
        sx={{ marginRight:  { xs: 0, sm: 20 }, width: { xs: '140px', sm: '25%' }, fontSize: '22px', color: activeDiv === 2 ? '#00A9AC' : 'gray' , fontWeight:800 , borderBottom: activeDiv === 2 ? '2px solid #00A9AC' : '2px solid transparent',
        transition: 'border-bottom 0.3s ease',} }
      >
        IoT
      </Button>
      </Box>

      
      <Box sx={{ marginTop: 2 }}>
        {activeDiv === 1 && (
          <Box sx={{  borderRadius: 1 }}>
            <Box sx={{ backgroundColor:'white', padding: 2, borderRadius: 1 }}>
            <Typography sx={{ marginBottom: 1, fontFamily: 'Montserrat, Times, sans-serif', fontSize: '18px', fontWeight: 'bold' , textAlign:'left'}}>
                     Histogram
                    </Typography>
                    <hr />

              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, marginTop:2 }}>
                <Grid sx={{ width: '120px' }}>
                  <Controller
                    name="histogram"
                    control={control}
                    defaultValue="ndvi" // default value here
                    render={({ field }) => (
                      <FormControl fullWidth>
                        <InputLabel htmlFor="histogram">Histogram</InputLabel>
                        <Select {...field} id="histogram" label="Histogram">
                          <MenuItem key="ndvi" value="ndvi">Vegetation</MenuItem>
                          <MenuItem key="ndmi" value="ndmi">Moisture</MenuItem>
                        </Select>
                      </FormControl>
                    )}
                  />
                </Grid>

                <Grid sx={{ flexGrow: 1, display: 'flex', marginLeft: 2 }}>
                  <LocalizationProvider dateAdapter={AdapterDayjs}>
                    <DatePicker
                      label="MM/DD/YYYY"
                      value={date}
                      onChange={(newDate) => setDate(newDate)}
                      slots={{
                        day: (props) => renderDayWithBadge(props.day, null, props),
                      }}
                    />
                  </LocalizationProvider>
                </Grid>
              </Box>


            {selectedHistogram === 'ndvi' ? (
              
              <Grid  sx={{marginTop:1}}>
                
              <div style={{  height: 'auto', }}>
                <BarChart
                  xAxis={[{ scaleType: 'band', data: ['-1.0','-0.9','-0.8','-0.7','-0.6','-0.5','-0.4','-0.3','-0.2','-0.1','0.0','0.1','0.2','0.3','0.4','0.5','0.6','0.7','0.8','0.9','1.0'], label: "NDVI" }]}
                  yAxis={[{ scaleType: 'linear', label:"Frequency"}]}
                  series={[
                    
                    { data: frequencyNdvi,
                      color: '#40BCBEB2',
                      
        
                    }
                  ]}
                  height={400}
                  
                  />
              </div>
            </Grid>
            ) : (
              <Grid sx={{marginTop:1}} >
                <div style={{  height: 'auto',}}>
                    <BarChart
                      xAxis={[{ scaleType: 'band', data: ['-1.0','-0.9','-0.8','-0.7','-0.6','-0.5','-0.4','-0.3','-0.2','-0.1','0.0','0.1','0.2','0.3','0.4','0.5','0.6','0.7','0.8','0.9','1.0'], label: "NDMI" }]}
                      yAxis={[{ scaleType: 'linear', label:"Frequency"}]}
                      series={[
                        { data: frequencyNdmi,
                          color: '#40BCBEB2',
                        }
                      ]}
                      height={400}
                      />
                  </div>
                </Grid>
            )}
            </Box>


            <Box sx={{ backgroundColor:'white', padding: 2, borderRadius: 1, marginTop: 2 }}>
            <Typography sx={{ marginBottom: 1, fontFamily: 'Montserrat, Times, sans-serif', fontSize: '18px', fontWeight: 'bold' , textAlign:'left'}}>
                     Average Reading
                    </Typography>
                    <hr />
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, marginTop:2 }}>
                <Grid sx={{ width: '120px' }}>
                  <Controller
                    name="average"
                    control={control}
                    defaultValue="ndvi" // default value here
                    render={({ field }) => (
                      <FormControl fullWidth>
                        <InputLabel htmlFor="average">Average</InputLabel>
                        <Select {...field} id="average" label="Average">
                          <MenuItem key="ndvi" value="ndvi">Vegetation</MenuItem>
                          <MenuItem key="ndmi" value="ndmi">Moisture</MenuItem>
                        </Select>
                      </FormControl>
                    )}
                  />
                </Grid>

              </Box>


            {selectedAverage === 'ndvi' ? (
              <Grid  sx={{marginTop:1}}>
              <div style={{ width: '100%', height: 'auto' }}>
                <LineChart
                  series={[
                    {
                      
                      data: avgNdvi || [], 
                      color: '#00A9AC',
                    },
                  ]}
                  xAxis={[
                    {
                      
                      scaleType: 'band',
                      data: dateNdvi || [], 
                      label: 'Date',
                      labelStyle:{
                        transform:'translateY(60px)'
                      },
                      tickLabelStyle:{
                        transform: 'rotate(-90deg) translate(-55px )', 
                      }
                    },
                  ]}
                  yAxis={[
                    {
                      
                      scaleType: 'linear',
                      label: 'Average',
                    },
                  ]}
                  margin={{bottom:100 }}
                  sx={
                  {
                          [`.${axisClasses.left} .${axisClasses.label}`]: {

                            transform: 'translateX(-9px)',
                          },
                        }
                    
                  }
                  height={390}
                />

            </div>
            </Grid>
            ) : (
              <Grid sx={{marginTop:1}} >
                <div style={{ width: '100%', height: 'auto' }}>
                    <LineChart
                      series={[
                        {
                          data: avgNdmi || [], 
                          color: '#00A9AC',
                        },
                      ]}
                      xAxis={[
                        {
                          
                          scaleType: 'band',
                          data: dateNdmi || [], 
                          label: 'Date',
                          labelStyle:{
                            transform:'translateY(60px)'
                          },
                          tickLabelStyle:{
                            transform: 'rotate(-90deg) translate(-55px)', 
                          }
                        },
                      ]}
                      yAxis={[
                        {
                          scaleType: 'linear',
                          label: 'Average',
                        },
                      ]}
                    margin={{bottom:100 }}
                    sx={
                    {
                            [`.${axisClasses.left} .${axisClasses.label}`]: {

                              transform: 'translateX(-9px)',
                            },
                          }
                      
                    }
                      height={390}
                    />
                  </div>
                </Grid>
            )}
            </Box>

            <Grid display="flex" justifyContent="space-between" flexDirection={{ xs: 'column', sm: 'row' }} >
                <Grid  sx={{marginTop:1,width: { xs: '100%', lg: '49%' },borderRadius: 1, backgroundColor: 'white'}}>
                  <Grid  sx={{display:'flex', justifyContent:"space-between" , padding:2, }}>
                      <Typography sx={{padding:1}} variant="h5">Vegetation maps</Typography>
                           
                  </Grid> 
                  <Grid >
                      {imageUrlNdvi ? (
                        <Card sx={{overflow:'scroll', height:'40vh'}}>
                          <img src={imageUrlNdvi} alt="Fetched Image" style={{ maxWidth: '100%' }} />\
                        </Card>
                       
                      ) : (
                        <p>No Image</p>
                      )}
                    </Grid>
                </Grid>

                <Grid sx={{marginTop:1,width: { xs: '100%', lg: '49%' },borderRadius: 1,  backgroundColor: 'white'}} >
                <Grid sx={{display:'flex', justifyContent:"space-between" , padding:2, }} >
                    <Typography sx={{padding:1}} variant="h5">Moisture maps</Typography>
            
                </Grid> 
                <Grid sx={{ width: '100%'}}>
                    { imageUrlNdmi ? (
                      <Card sx={{overflow:'scroll', height:'40vh'}}>
                        <img  src={imageUrlNdmi} alt="Fetched Image" style={{ maxWidth: '100%' }} />
                        </Card>
              
                    ) : (
                      <p>No Image</p>
                    )}
                    </Grid>
                </Grid>
            </Grid>


          </Box>

        )}

        {activeDiv === 2 && (
          <Box>
            <Typography sx={{ marginBottom: 1, fontFamily: 'Montserrat, Times, sans-serif', fontSize: '18px', fontWeight: 'bold' , textAlign:'left'}}>
                     IoT Data
                    </Typography>
                    <hr />
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, marginTop:2 }}>
            <Grid sx={{backgroundColor:'white' }}>
                  <LocalizationProvider dateAdapter={AdapterDayjs}>
                    <DatePicker
                      label="From"
                      value={dateAvgTableFrom}
                      onChange={(newDate) => setDateAvgTableFrom(newDate)}
                       format="DD/MM/YYYY"
                     
                    />
                  </LocalizationProvider>
                </Grid>

                <Grid sx={{backgroundColor:'white' }}>
                  <LocalizationProvider dateAdapter={AdapterDayjs}>
                    <DatePicker
                      label="To"
                      value={dateAvgTableTo}
                      onChange={(newDate) => setDateAvgTableTo(newDate)}
                       format="DD/MM/YYYY"
                     
                    />
                  </LocalizationProvider>
                </Grid>

                <Button sx={{backgroundColor:'#00A9AC', color:'white', height:'40px'}} onClick={handleAvgData} >
                          View
                </Button>

                <Button sx={{ backgroundColor: '#00A9AC', color: 'white', height: '40px' }} onClick={downloadCSV}>
                <img 
                  src="/assets/material-symbols_download-rounded.svg" 
                  alt="Download CSV" 
                  style={{ height: 20 }} 
                />
              </Button>

            </Box>

            <Box>
            {rangeData && rangeData.length > 0 ? (<TableContainer component={Paper} sx={{ marginTop: 2 , borderRadius : '10px'}}>
      <Table>
        <TableHead>
          <TableRow sx={{ backgroundColor: '#00A9AC' }}>
            <TableCell sx={{ border: '1px solid #ccc',borderRight:'1px solid black', textAlign: 'center' }} />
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
          <TableCell sx={{ border: '1px solid #ccc',borderRight:'1px solid black', textAlign: 'center',fontWeight: '700' }}>Parameter</TableCell>
            {rangeData.map(() => (
              <>
                <TableCell sx={{border: '1px solid #ccc', textAlign: 'center', fontWeight: '700' }}>Max</TableCell>
                <TableCell sx={{ border: '1px solid #ccc', textAlign: 'center',fontWeight: '700' }}>Min</TableCell>
                <TableCell sx={{ border: '1px solid #ccc',borderRight:'1px solid black', textAlign: 'center',fontWeight: '700' }}>Avg</TableCell>
              </>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {metricGroups.map(({ key, category, unit }, index) => {
            const showCategory = index === 0 || category !== metricGroups[index - 1].category;

            return (
              <TableRow key={key}>
                <TableCell sx={{border: '1px solid #ccc', textAlign: 'center',borderRight:'1px solid black', fontWeight: '700' , width: '250px'}}>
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
            );
          })}

          <TableRow>
            <TableCell sx={{border: '1px solid #ccc', textAlign: 'center', fontWeight: '700' }}>Precipitation (mm)</TableCell>
            
            {rangeData.map((data) => (
              <TableCell sx={{ border: '1px solid #ccc', borderRight:'1px solid black',textAlign: 'center' }} colSpan={3} key={data.date}>
                {parseFloat(data.cumulative_precipitation as string) || parseFloat(data.cumulative_precipitation as string) === 0
                          ? parseFloat(data.cumulative_precipitation as string).toFixed(1)
                          : data.cumulative_precipitation }
              </TableCell>
            ))}
          </TableRow>
        </TableBody>
      </Table>
    </TableContainer> ): (<p>No data to display</p>)}




            </Box>


            <Box>
            <Typography sx={{ marginBottom: 1, fontFamily: 'Montserrat, Times, sans-serif', fontSize: '18px', fontWeight: 'bold' , textAlign:'left', marginTop:2}}>
                     IoT Charts
                    </Typography>
                    <hr />
            <div style={{marginTop:2}}>
            {Object.entries(ButtonTypes).map(([key, label]) => (
              <Button 
                key={key} 
                variant="contained" 
                color="primary" 
                onClick={() => handleClick(label)}
                sx={{ margin: '20px', fontWeight:700, width: '170px', backgroundColor: activeButton === label ? '#00A9AC' : '#E8F3F3', color: activeButton === label ? 'white' : 'black', borderRadius: '10px', '&:hover': { backgroundColor: activeButton === label ? '#008C8C' : '#D0E6E6' }, border: '2px solid #00A9AC' }
                }
              >
                {label}
              </Button>
            ))}
          </div>
            </Box>

        <Box sx={{ backgroundColor: '#E8F3F3', padding: 2 }}>
                    {data
                ?.filter((el) => el.reading && el.reading.length > 0 && selectedCategory.includes(el.parameter))
                .map((el) => (
                  <Grid
                    key={el.parameter}
                    sx={{
                      padding: 2,
                      marginTop: 2,
                      width: '100%',
                      borderRadius: 1,
                      boxShadow: 5,
                      backgroundColor: 'white',
                    }}
                  >


            
              <Grid sx={{  width: '100%', borderRadius: '10px'}}>
              <Typography sx={{ display: 'flex', justifyContent: 'center' }} variant="h5">
                    {`${el.header}`}
                  </Typography>
              <Grid sx={{display:'flex', justifyContent:'end'}}>
              <Button
                  sx={{ marginRight: '10px' }}
                  onClick={() => oneDayData(el.parameter, el.limit)}
                  variant="outlined"
                >
                  1 Day
                </Button>
                <Button
                  onClick={() => oneWeekData(el.parameter, farmId, el.limit)}
                  variant="outlined"
                >
                  1 Week
                </Button>
              </Grid>
       

              <div style={{ margin: '5px', width: '100%', height: 'auto' }}>
                <LineChart
                  series={[
                    {
                      data: el.reading || [],
                      color: el.color,
                    },
                  ]}
                  xAxis={[
                    {
                      scaleType: 'band',
                      data: el.timestamp || [],
                      label: 'Timestamp',
                      labelStyle: {
                        transform: 'translateY(80px)',
                      },
                      tickLabelStyle: {
                        transform: 'rotate(-90deg) translate(-66px)',
                      },
                    },
                  ]}
                  yAxis={[
                    {
                      scaleType: 'linear',
                      label: el.label,
                    },
                  ]}
                  margin={{ bottom: 122 }}
                  sx={{
                    [`.${axisClasses.left} .${axisClasses.label}`]: {
                      transform: 'translateX(-9px)',
                    },
                  }}
                  height={390}
                />
              </div>
              
              </Grid>
          </Grid>
        ))}
          </Box>
             
          </Box>
          
        )}
      </Box>
    </Box>

          </Box>
        </Box>  
        </ThemeProvider>
        
    </>
  );
  
}

export default FarmDetails;

