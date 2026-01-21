
'use client';

import dynamic from "next/dynamic";
import * as React from 'react';
import { useState, useEffect } from 'react';
import { useForm, Controller, SubmitHandler, set } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import dayjs, { Dayjs } from 'dayjs';
import { axisClasses, ChartsReferenceLine, LineChart, PiecewiseColorLegend } from '@mui/x-charts';
import { string, z as zod } from 'zod'
import { Box, Grid } from '@mui/system';
import { CircularProgress, Collapse, FormControl, InputLabel, MenuItem, OutlinedInput, Paper, Select, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from '@mui/material';
import axios from 'axios';
import IconButton from '@mui/material/IconButton';
import { fetchAllCrops, fetchAllDevice, fetchcrop, fetchFarmByID, fetchFarmerByID } from '@/lib/apifetch/FarmerDirectoryRoutes';
import { Loader } from '@/components/loader/laoder';
import { BarChart } from '@mui/x-charts/BarChart';
import { DateCalendar, DatePicker, LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { Avatar, Badge} from '@mui/material';
import { PickersDay, PickersDayProps } from "@mui/x-date-pickers";
import { ExpandMore, ExpandLess, Api, ImportExport, CabinSharp } from '@mui/icons-material';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import { CssBaseline } from '@mui/material';
import {  ImageOverlay, LayersControl, TileLayer } from 'react-leaflet';
import {LatLngTuple } from 'leaflet';
import 'leaflet/dist/leaflet.css';  
import { start } from "repl";
import download from '../../../../public/assets/material-symbols_download-rounded.svg'
import ReactApexChart from "react-apexcharts";
import customParseFormat from "dayjs/plugin/customParseFormat";
import { ApexOptions } from "apexcharts";
import ApexCharts from "apexcharts";
import {  TextField } from "@mui/material";
import Plotly from 'plotly.js-dist-min';
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import apiClient from "@/lib/auth/apiClient"; 
import "./farm.css"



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


type SensorData = {
  parameter: string;
  label: string;
  unit: string;
  data: [number, number][];
};

interface farmProps {
    farmId: string;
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

interface classArea{
  date : string;
  class_area : number[];
}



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

};

const ButtonTypes: ButtonType = {
  weather: "Weather",

  soil_condition: "Soil Condition", 
  soil_nutrients: "Soil Nutrients",
  crop_condition: "Crop Condition",
  power_Supply: "Power Supply",
};

const headers:HeadersType={
  atmospheric_tempratrature_readings:"Atmospheric Temperature (°C)",
  atmospheric_pressure_redings:"Atmospheric Pressure (hPa)",
  atmospheric_humidity_readings:"Atmospheric Humidity (%RH)",
  soil_temprature_readings:"Soil Temperature (°C)",
  lux_readings:"Lux Readings (w/m²)",
  rain_guage_readings:"Precipitation (mm)",
  wind_speed_readings:"Wind Speed (km/h)",
  soil_moisture_reading_1:"Soil Moisture 1 (cb)",
  soil_moistre_readings_2:"Soil Moisture 2 (cb)",
  soil_humidity_readings:"Soil Humidity (%RH)",
  leaf_wetness_readings:"Leaf Wetness (%RH)",
  npk_readings:"NPK Readings (N, P, K)",
  solar_voltage_readings:"Solar Voltage (V)",
  battery_voltage_readings:"Battery Voltage (V)",
  
}

const label:LabelType={
  rain_guage_readings:"mm",
  battery_voltage_readings:"V",
  atmospheric_tempratrature_readings:"°C",
  atmospheric_pressure_redings:"hPa",
  atmospheric_humidity_readings:"%RH",
  soil_temprature_readings:"°C",
  lux_readings:"w/m²",
  wind_speed_readings:"km/h",
  soil_moisture_reading_1:"cb",
  soil_moistre_readings_2:"cb",
  soil_humidity_readings:"%RH",
  leaf_wetness_readings:"%RH",
  solar_voltage_readings:"V",
  npk_readings:"NPK Readings",

}

interface Task {
  name: string;
  months: string[]; // or number[], depending on actual usage
  weeks: string[];
  description: string;
  inputs: string[];
  equipments: string[];
}

interface FarmTaskPlan {
  id: number;
  tasks: Task[];
  task_hindi: string | null;
  task_marathi: string | null;
  stage: string;
  stage_hindi: string | null;
  stage_marathi: string | null;
  months: number[];
  weeks : number[];
  age: number;
}

interface NotificationDataPacket {
  priority: string;
  farm_id: string;
  farm_name: string;
  notification_type: string;
  week: string;
  time: string; // ISO timestamp
}

interface Notification {
  farm_id: number;
  notification_title: string;
  notification_body: string;
  data_packet: NotificationDataPacket;
  user_id: string;
  createdAt: string; // ISO timestamp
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
  atmospheric_pressure_redings:[0,1150],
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


// interface farms {
//     farm_name: string;
//     area: number;
//     land_coordinates: number[][];
//   }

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
    type: string | null;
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
    count : number;
  }

  interface FarmerDirectory{
    lang_preference: string;
    phone_number: string;
    user_age: number;
    user_created_at: string;
    user_district: string;
    user_gender: string;
    user_id: number;
    user_location: string;
    user_name: string;
    user_whatsapp: string;
    farms: farms[];
  }
  
  interface farms {
    age_of_crop: number;
    area: number;
    crop_created_at: string;
    crop_id: number;
    crop_name: string;
    crop_stage: string;
    crop_type: string;
    farm_created_at: string;
    farm_id: number;
    farm_name: string;
    growth_stage: string;
    harvesting_date: string;
    initial_crop_stage: string;
    initial_crop_stage_date: string;
    land_coordinates: number[][];
    pruning_date: string;
    pruning_type: string;
    soil_texture: string;
    soil_type: string;
    sowing_date: string;
    variety: string;
    yield: string;
    id: number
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

  type ChartData = {
    key: string;
    label: string;
    x: string[];
    y: number[];
  };

interface ApiResponse {
  [key: string]: Array<Object>; // Allows any key with array values
}
interface viewUrls {
  date: string;
  indices: Object;
}

const margin = { right: 24 };
const uData = [4000, 3000, 2000, 2780, 1890, 2390, 3490];
const pData = [2400, 1398, 9800, 3908, 4800, 3800, 4300];
const xLabels = [
  'Page A',
  'Page B',
  'Page C',
  'Page D',
  'Page E',
  'Page F',
  'Page G',
];


const schema = zod.object({
  histogram: zod.string().min(1, { message: 'histogram required' }),
  average: zod.string().min(1, { message: 'average required' }),
  farms: zod.string().min(1, { message: 'farm required' }),

});
export type Values = zod.infer<typeof schema>;

  const FarmDetails: React.FC<farmProps> = ({farmId, id}) => {
  const [farm,setFarm] = React.useState<farms>({} as farms);
  const [crop,setCrop] = React.useState<Crop[]>([]);

  const [data,setData] = React.useState<dataType[]>()
  const [reading, setReading]= useState<ApiResponse>({})
  const [loading, setLoading] = useState<boolean>(true); 
  const [Iot, setIot] = useState<boolean>(true); 
  const [dateNdmi, setDateNdmi] = useState<String[]>();
  const [avgNdmi, setAvgNdmi] = useState<number[]>([]);
  const [dateNdvi, setDateNdvi] = useState<string[]>();
  const [avgNdvi, setAvgNdvi] = useState<number[]>([]);
  const [dateNdwi, setDateNdwi] = useState<string[]>();
  const [avgNdwi, setAvgNdwi] = useState<number[]>([]);
  const [dateNdre, setDateNdre] = useState<string[]>();
  const [avgNdre, setAvgNdre] = useState<number[]>([]);
  const [dateGci, setDateGci] = useState<string[]>();
  const [avgGci, setAvgGci] = useState<number[]>([]);
  const [dateMsavi, setDateMsavi] = useState<string[]>();
  const [avgMsavi, setAvgMsavi] = useState<number[]>([]);
  const [imageUrlNdvi, setimageUrlNdvi] = useState<string | undefined>(undefined);
  const [imageUrlNdmi, setimageUrlNdmi] = useState<string | undefined>(undefined);
  const [cropStage, setCropStage] = useState<string | undefined>(undefined);
  const [allCrops, setAllCrops] = useState<{ [key: string]: CropData[] }>({});

  const [date, setDate] = useState<Dayjs | null>(dayjs());
  const [histogramDate, setHistogramDate] = useState<string>('');
  const [dateAvgTableFrom, setDateAvgTableFrom] = useState<Dayjs | null>(dayjs());
  const [dateAvgTableTo, setDateAvgTableTo] = useState<Dayjs | null>(dayjs());
  const [dateFrom, setDateFrom] = useState<Dayjs | null>(dayjs());
  const [dateTo, setDateTo] = useState<Dayjs | null>(dayjs());

  const [binsNdvi, setBinsNdvi] = useState<number[]>([]);
  const [frequencyNdvi, setFrequencyNdvi] = useState<number[]>([]);
  const [binsNdmi, setBinsNdmi] = useState<number[]>([]);
  const [frequencyNdmi, setFrequencyNdmi] = useState<number[]>([]);
  const [binsGci, setBinsGci] = useState<number[]>([]);
  const [frequencyGci, setFrequencyGci] = useState<number[]>([]);
  const [binsMsavi, setBinsMsavi] = useState<number[]>([]);
  const [frequencyMsavi, setFrequencyMsavi] = useState<number[]>([]);
  const [binsNdre, setBinsNdre] = useState<number[]>([]);
  const [frequencyNdre, setFrequencyNdre] = useState<number[]>([]);
  const [binsNdwi, setBinsNdwi] = useState<number[]>([]);
  const [frequencyNdwi, setFrequencyNdwi] = useState<number[]>([]);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [divColor, setDivColor] = useState<boolean>(false);
  const [xDomain, setXDomain] = useState<string[]>([]);
  const [farmer, setFarmer] = useState<FarmerDirectory>({} as FarmerDirectory);
  const [lat, setLat] = useState<number>(0);
  const [long, setLong] = useState<number>(0);
  const [location, setLocation] = useState<string[]>([]);  
  const [position, setPosition] = useState<LatLngTuple[]>([]);
  const [centerPosition, setCenterPosition] = useState<LatLngTuple>();
  const [activeDiv, setActiveDiv] = useState<number>(1);
  const [isClient, setIsClient] = useState(false);
  const [activeButton, setActiveButton] = useState<string | null>('Weather');
  const [activeButtonRange, setActiveButtonRange] = useState<number | null>();
  const [rangeData, setRangeData] = useState<RangeAvg[]>([])
  const [index,setIndex]=useState("NDVI")
  const [NDMI, setNDMI] = useState('')
  const [NDVI, setNDVI] = useState('')
  const [GCI, setGCI] = useState('')
  const [MSAVI, setMSAVI] = useState('')
  const [NDRE, setNDRE] = useState('')
  const [NDWI, setNDWI] = useState('')
  const [bounds, setBounds] = useState<LatLngTuple[]>([])
  const [fullChartData, setFullChartData] = useState<ChartData[]>([]);
  // const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [selectedCategory, setSelectedCategory] = useState<string[]>([
    "atmospheric_tempratrature_readings",
    "atmospheric_pressure_redings",
    "atmospheric_humidity_readings",
    "wind_speed_readings",
    "lux_readings",
    'rain_guage_readings'
  ]);

const [showMore, setShowMore] = useState(false);
const [showCustom, setShowCustom] = useState(false);
const [customStartDate, setCustomStartDate] = useState<Date | null>(null);
const [customendDate, setCustomEndDate] = useState<Date | null>(null);
const [cropName , setCropName] = useState<string>()
const [cropType , setCropType] = useState<string>()
const [CompletedDay , setCompletedDay] = useState<number>()
const [calendar, setCalendar] = useState<Task>()
const [noti, setNoti] = useState<Notification[]>()
const [isDownloadingNDMI, setIsDownloadingNDMI] = useState(false);
const [isDownloadingNDVI, setIsDownloadingNDVI] = useState(false);
const [GISImage, setGISImage] = useState<viewUrls[]>([]);
const [totalArea, setTotalArea] = useState<number|undefined>(0)
const [allDevice, setAllDevice] = useState<number[]>([])
const [active, setActive] = useState<number[]>([])
const [classNdvi1, setClassNdvi1] = useState<number>()
const [classNdvi2, setClassNdvi2] = useState<number>()
const [classNdvi3, setClassNdvi3] = useState<number>()
const [classNdvi4, setClassNdvi4] = useState<number>()
const [classNdvi5, setClassNdvi5] = useState<number>()
const [classNdmi1, setClassNdmi1] = useState<number>()
const [classNdmi2, setClassNdmi2] = useState<number>()
const [classNdmi3, setClassNdmi3] = useState<number>()
const [classNdmi4, setClassNdmi4] = useState<number>()
const [classNdmi5, setClassNdmi5] = useState<number>()
const [farmArea, setFarmArea] = useState<number>(0)
const [ndmiClassArea, setNdmiClassArea] = useState<classArea[]>([])
const [ndviClassArea, setNdviClassArea] = useState<classArea[]>([])
const [gciClassArea, setGciClassArea] = useState<classArea[]>([])
const [msaviClassArea, setMsaviClassArea] = useState<classArea[]>([])
const [ndreClassArea, setNdreClassArea] = useState<classArea[]>([])
const [ndwiClassArea, setNdwiClassArea] = useState<classArea[]>([])
const { control, watch } = useForm({
  defaultValues: {
    histogram: 'ndvi',
    average: 'ndvi',
    farms: farmId,
  },
});



const handleCustomClick = () => {
  setShowCustom(!showCustom);
};

let yourDate: string = new Date().toISOString().split('T')[0];

function formatDate(yourDate: string): string {
  // Convert the string back to a Date object
  let d: Date = new Date(yourDate);
  let month: string = '' + (d.getMonth() + 1);
  let day: string = '' + d.getDate();
  let year: number = d.getFullYear();

  if (month.length < 2)
    month = '0' + month;
  if (day.length < 2)
    day = '0' + day;

  return [year, month, day].join('-');
}

     useEffect(() => {
          const getFarmerDetails = async () => {
            const farm = watch('farms')
            try{
              const farmerData = await fetchFarmerByID(id);
                const fetchedFarmer = farmerData?.data?.res[0];
            
                console.log(fetchedFarmer);
                setFarmer(fetchedFarmer);
                const totalArea = fetchedFarmer?.farms?.reduce((sum:number, farm:any) => sum + (farm.area || 0), 0) || 0;
                console.log(totalArea);
                setTotalArea(totalArea);
                const IotData = await fetchAllDevice()
                            console.log(IotData.data.readings[0])
                            const fidArray = IotData.data.readings[0].map((item:any) => item.farm_id);
                            console.log(fidArray);
                            setAllDevice(fidArray)
                            console.log(farm)
                            console.log(typeof farm)
                            const intFarm = farm;
                            console.log(typeof intFarm)
                            setIot(fidArray.includes(parseInt(farm)))
                            const currentTime : Date = new Date();
                            const year = currentTime.getFullYear();
                            const month = String(currentTime.getMonth() + 1).padStart(2, '0');
                            const day = String(currentTime.getDate()).padStart(2, '0');
                            const todayDate = (`${year}/${month}/${day}`);  
                            const todayCurrentHr = currentTime.getHours()
                            const todayCurrentMin = currentTime.getMinutes()
                            const todayCurrentSec = currentTime.getSeconds()
                            console.log(typeof(todayCurrentHr))
                            const timeInMilliseconds = ((todayCurrentHr * 60 * 60) + (todayCurrentMin * 60) + todayCurrentSec) * 1000;
                            const statusMap = Object.fromEntries(
                              IotData.data.readings[0].map((item : any) => [item.farm_id, isWithinOneHour(item.atmospheric_temperature_readings?.slice(-1)[0]?.timestamp,todayDate, timeInMilliseconds)?"Active":"Not Present"])
                            );
                
                            const activeFarmIds = Object.entries(statusMap)
                              .filter(([farmId, status]) => status === "Active")
                              .map(([farmId, status]) => parseInt(farmId));
                
                            console.log(activeFarmIds);
                            setActive(activeFarmIds)
            }
            catch(err){
              console.log('Failed to load farmer data');
            }
          };
          getFarmerDetails();
        }, [id]);

        function isWithinOneHour(inputTimeStr : any, todayDate: string, todayCurrentTime:number){

      
          if(inputTimeStr==undefined || inputTimeStr==null)
          return false;
          
          const [datePart, timePart, modifier] = inputTimeStr.split(/[\s,]+/);
          let [hours, minutes, seconds] = timePart.split(':');  
          if (modifier.toUpperCase() === 'PM' && hours !== '12') {
              hours = String(parseInt(hours) + 12);
          }
    
          if (modifier.toUpperCase() === 'AM' && hours === '12') {
              hours = '00';
          }
          if(datePart!=todayDate) return false
          const timeInMilliseconds = ((parseInt(hours) * 60 * 60) + (parseInt(minutes) * 60) + parseInt(seconds)) * 1000;
          const timeDifference = todayCurrentTime - timeInMilliseconds;
          const hoursDifference = timeDifference / (1000 * 60 * 60);
          return Math.abs(hoursDifference) <= 1;
        }


// const fetchCoordinateDetails = async () => {
//   const res = await apiClient.get(`https://tonwv78p3g.execute-api.us-west-2.amazonaws.com/test1/metadata?farmID=${farmId}&farmName=${farmName}`)
//   setBounds(res?.data?.imageoverlaycoords)
//   const data = res?.data?.fieldboundary
//   const regex = /\d+\.\d+/g; // matches all numbers in the string
//   const numbers = data.match(regex).map(Number); // extracts and converts numbers to numbers
//   console.log(numbers)

//   const arrays:LatLngTuple[] = [];
//   for (let i = 0; i < numbers.length; i += 2) {
//       arrays.push([numbers[i + 1], numbers[i]]); // reverse the numbers within each subarray
//   }

//   console.log(arrays);
//   setBounds(arrays);
//   // setMapCenter(res?.data?.imageoverlaycoords[0])
//   // setMapCenter([res?.data?.imageoverlaycoords[0][1],res?.data?.imageoverlaycoords[0][0]])
//   console.log([res?.data?.imageoverlaycoords[0][1], res?.data?.imageoverlaycoords[0][0]])
//   console.log(res.data)
// }
// const fetchImageOverlay = async () => {
//     apiClient.get(`https://tonwv78p3g.execute-api.us-west-2.amazonaws.com/test1/getdata?farmID=${farmId}&farmName=${farmName}&index=${'NDMI'}&date=${'2025-06-07'}&zoom=${20}`, { responseType: 'blob' })  // 'blob' because both PNG and SVG can be treated as binary data
//     .then(response => {
//       // Assuming 'response' is the response object from axios
//       const contentType = response.headers['content-type'];
//       console.log(response);
//       if (contentType === 'image/png') {
//         // Process PNG image
//         const imageBlob = new Blob([response.data], { type: 'image/png' });
//         setNDMI(URL.createObjectURL(imageBlob))
//           console.log(URL.createObjectURL(imageBlob))
//         // Do something with the PNG URL, like set it to an image src
//       } else if (contentType === 'image/svg+xml') {
//         // Process SVG image
//         const svgBlob = new Blob([response.data], { type: 'image/svg+xml' });
//         setNDMI(URL.createObjectURL(svgBlob))
//         console.log(URL.createObjectURL(svgBlob))
//         // Do something with the SVG URL
//       } else {
//         // Handle other content types or throw an error
//         console.error('Unsupported content type:', contentType);
//       }
//     })
//     .catch(error => {
//       // Handle any errors here
//       console.error('Error fetching the image:', error);
//     });

//       apiClient.get(`https://tonwv78p3g.execute-api.us-west-2.amazonaws.com/test1/getdata?farmID=${farmId}&farmName=${farmName}&index=${'NDVI'}&date=${'2025-06-07'}&zoom=${20}`, { responseType: 'blob' })  // 'blob' because both PNG and SVG can be treated as binary data
//       .then(response => {
//         // Assuming 'response' is the response object from axios
//         const contentType = response.headers['content-type'];
        
//         if (contentType === 'image/png') {
//           // Process PNG image
//           const imageBlob = new Blob([response.data], { type: 'image/png' });
//           setNDVI(URL.createObjectURL(imageBlob))
//             console.log(URL.createObjectURL(imageBlob))
//           // Do something with the PNG URL, like set it to an image src
//         } else if (contentType === 'image/svg+xml') {
//           // Process SVG image
//           const svgBlob = new Blob([response.data], { type: 'image/svg+xml' });
//           setNDVI(URL.createObjectURL(svgBlob))
//           console.log(URL.createObjectURL(svgBlob))
//           // Do something with the SVG URL
//         } else {
//           // Handle other content types or throw an error
//           console.error('Unsupported content type:', contentType);
//         }
//       })
//       .catch(error => {
//         // Handle any errors here
//         console.error('Error fetching the image:', error);
//       });
// }

const fetchImageOverlay = async () => {
  const farm = watch('farms')
  try{
    const indicesImages:any = await axios.post(
      'https://lcywr0c9fe.execute-api.us-west-2.amazonaws.com/dev/visual/fetch-pngs',
      {
        farm_id: farm,
      },
      {
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
    if(indicesImages?.data){
      console.log(indicesImages?.data?.view_urls.at(-1)?.url);
      if(indicesImages?.data?.view_urls.at(-1)?.indices?.NDVI){
        setNDVI(indicesImages?.data?.view_urls.at(-1)?.indices?.NDVI)
      }
      else{
        setNDVI(indicesImages?.data?.view_urls.at(-1)?.indices?.CLOUD)
      }
      if(indicesImages?.data?.view_urls.at(-1)?.indices?.NDMI){
        setNDMI(indicesImages?.data?.view_urls.at(-1)?.indices?.NDMI)
      }
      else{
        setNDMI(indicesImages?.data?.view_urls.at(-1)?.indices?.CLOUD)
      }
      if(indicesImages?.data?.view_urls.at(-1)?.indices?.GCI){
        setGCI(indicesImages?.data?.view_urls.at(-1)?.indices?.GCI)
      }
      else{
        setGCI(indicesImages?.data?.view_urls.at(-1)?.indices?.CLOUD)
      }
      if(indicesImages?.data?.view_urls.at(-1)?.indices?.MSAVI){
        setMSAVI(indicesImages?.data?.view_urls.at(-1)?.indices?.MSAVI)
      }
      else{
        setMSAVI(indicesImages?.data?.view_urls.at(-1)?.indices?.CLOUD)
      }
      if(indicesImages?.data?.view_urls.at(-1)?.indices?.NDRE){
        setNDRE(indicesImages?.data?.view_urls.at(-1)?.indices?.NDRE)
      }
      else{
        setNDRE(indicesImages?.data?.view_urls.at(-1)?.indices?.CLOUD)
      }
      if(indicesImages?.data?.view_urls.at(-1)?.indices?.NDWI){
        setNDWI(indicesImages?.data?.view_urls.at(-1)?.indices?.NDWI)
      }
      else{
        setNDWI(indicesImages?.data?.view_urls.at(-1)?.indices?.CLOUD)
      }

    }
  
  }
  catch(err){
    console.error("Error fetching NDVI image:", err);
  }
}

useEffect(() => {
  const farm = watch('farms')
  if (farm) {
    // fetchCoordinateDetails()
      setNDMI('')
      setNDVI('')
      fetchImageOverlay()
      setIndex(""); // whenever the new location of farm is selected, the historam should dissappear and it should wait for the again selection of NDMI and NDVI values
  }
}, [watch('farms')]);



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
    { key: 'soil_temperature', category: 'Soil Condition', unit: '°C' },
  ];
  
  const GraphGroups: { key: string; category: string; unit: string }[] = [
    { key: 'atmospheric_tempratrature_readings', category: 'Weather', unit: '°C' },
    { key: 'atmospheric_humidity_readings', category: 'Weather', unit: '%RH' },
    { key: 'soil_moisture_reading_1', category: 'Soil Condition', unit: 'cb' },
    { key: 'soil_moistre_readings_2', category: 'Soil Condition', unit: 'cb' },
    { key: 'leaf_humi', category: 'Crop Condition', unit: '%RH' },
    { key: 'leaf_temp', category: 'Crop Condition', unit: '%RH' },
    { key: 'atmospheric_pressure_redings', category: 'Weather', unit: 'hPa' },
    { key: 'wind_speed_readings', category: 'Weather', unit: 'km/h' },
    { key: 'lux_readings', category: 'Weather', unit: 'km/h' },
    { key: 'solar_voltage_readings', category: 'Power Supply', unit: 'V' },
    { key: 'battery_voltage_readings', category: 'Power Supply', unit: 'V' },
    { key: 'N_readings', category: 'Soil Nutrients', unit: 'mg/kg' },
    { key: 'P_readings', category: 'Soil Nutrients', unit: 'mg/kg' },
    { key: 'K_readings', category: 'Soil Nutrients', unit: 'mg/kg' },
    { key: 'soil_humidity_readings', category: 'Soil Condition', unit: '%RH' },
    { key: 'soil_temprature_readings', category: 'Soil Condition', unit: '°C' },
    { key: 'rain_guage_readings', category: 'Weather', unit: 'mm' },
    
    
  ];

  const metricCategoryMap = Object.fromEntries(
    metricGroups.map(({ key, category }) => [key, category])
  );

  const initialVisibleRows = 4;

const visibleMetricGroups = showMore
  ? metricGroups
  : metricGroups.slice(0, initialVisibleRows);


  useEffect(() => {
    // Runs only on client, after hydration
    setIsClient(true);
  }, []);

  const toggleExpand = (parameter: string) => {
    setExpanded((prev) => ({ ...prev, [parameter]: !prev[parameter] }));
  };

  const div4Ref = React.useRef<HTMLDivElement | null>(null);

  const scrollToDiv4 = () => {
    if (div4Ref.current) {
      div4Ref.current.scrollIntoView();
    }
  };


  let a = new Date();
  let b = new Date();
  b.setDate(a.getDate() - 1);



const startDate = dayjs().subtract(3, 'month').format('YYYY/MM/DD');
  const endDate = dayjs().format('YYYY/MM/DD');

  

  const [charts, setCharts] = useState<
    { parameter: string; label: string; unit: string; data: [number, number][] }[]
  >([]);
  const [selectedTimeline, setSelectedTimeline] = useState<string>("one_day");
  const [zoomRange,  setZoomRange] = useState<[number, number] | null>([b.valueOf()+18000000, a.valueOf()+19800000]);

const [chartData, setChartData] = useState<ChartData[]>([])

    useEffect(() => {
      const farm = watch('farms')
      setLoading(true)
      const fetchAll = async () => {
        const results: ChartData[] = [];
        let y: number[] = [];
  
        for (const key in headers) {
          try {
            const resp = await apiClient.get(
              `https://fdcserver.escortskubota.com/admin/farmer/readings/?start_date=${startDate}&end_date=${endDate}&farm_id=${farm}&parameter=${key}`
            );
  
            const result = resp.data.result;
  
            const x: string[] = result.map((d: any) => {
              const utcDate = new Date(d.obj.timestamp);
              const istOffset = 5.5 * 60 * 60 * 1000; // 5 hours 30 minutes in ms
              const istDate = new Date(utcDate.getTime() + istOffset);
              return istDate.toISOString(); // or use istDate.toLocaleString('en-IN') for readable format
            });
            
            if(key==='leaf_wetness_readings') {
              const subKeys = ["leaf_humi", "leaf_temp"];
                const subLabels : any = {
                  leaf_humi: "Leaf Wetness (%RH)",
                  leaf_temp: "Canopy Temperature (°C)",
                 
                };
                for(const subKey of subKeys) {
                  y = result.map((d: any) =>
                    parseFloat(d.obj.reading[subKey])
                  );
                  results.push({ key: `${subKey}`, label: subLabels[subKey], x, y });
                }
            }
            else if(key === 'npk_readings') {
              const subKeys = ["N", "P", "K"];
              const subLabels: any = {
                N: "Nitrogen (mg/kg)",
                P: "Phosphorus (mg/kg)",
                K: "Potassium (mg/kg)",
              };
              for (const subKey of subKeys) {
                y = result.map((d: any) =>
                  parseFloat(d.obj.reading[subKey])
                );
                results.push({ key: `${subKey}_readings`, label: subLabels[subKey], x, y });
              }
            }
            else{
               y = result.map((d: any) =>
                parseFloat(d.obj.reading)
              );
              results.push({ key, label: headers[key], x, y });
            }
  
          } catch (err) {
            console.error(`Failed to fetch data for ${key}`, err);
          }
        }
  
        setChartData(results);
        console.log(results)
        setFullChartData(results); // Store full dataset
      setLoading(false);

      };
  
      fetchAll();
    }, [watch('farms')]);

    const customDate = async () => {
      const farm = watch('farms')
      setLoading(true);
      const start =  dateFrom?.format('YYYY/MM/DD')
      const end =  dateTo?.format('YYYY/MM/DD')
      const results: ChartData[] = [];
      let y: number[] = [];

      for (const key in headers) {
        try {
          const resp = await apiClient.get(
            `https://fdcserver.escortskubota.com/admin/farmer/readings/?start_date=${start}&end_date=${end}&farm_id=${farm}&parameter=${key}`
          );

          const result = resp.data.result;

          const x: string[] = result.map((d: any) => {
            const utcDate = new Date(d.obj.timestamp);
            const istOffset = 5.5 * 60 * 60 * 1000; // 5 hours 30 minutes in ms
            const istDate = new Date(utcDate.getTime() + istOffset);
            return istDate.toISOString(); // or use istDate.toLocaleString('en-IN') for readable format
          });
          
          if(key==='leaf_wetness_readings') {
            const subKeys = ["leaf_humi", "leaf_temp"];
              const subLabels : any = {
                leaf_humi: "Leaf Wetness (%RH)",
                leaf_temp: "Canopy Temperature (°C)",
               
              };
              for(const subKey of subKeys) {
                y = result.map((d: any) =>
                  parseFloat(d.obj.reading[subKey])
                );
                results.push({ key: `${subKey}`, label: subLabels[subKey], x, y });
              }
          }
          else if(key === 'npk_readings') {
            const subKeys = ["N", "P", "K"];
            const subLabels: any = {
              N: "Nitrogen (mg/kg)",
              P: "Phosphorus (mg/kg)",
              K: "Potassium (mg/kg)",
            };
            for (const subKey of subKeys) {
              y = result.map((d: any) =>
                parseFloat(d.obj.reading[subKey])
              );
              results.push({ key: `${subKey}_readings`, label: subLabels[subKey], x, y });
            }
          }
          else{
             y = result.map((d: any) =>
              parseFloat(d.obj.reading)
            );
            results.push({ key, label: headers[key], x, y });
          }

        } catch (err) {
          console.error(`Failed to fetch data for ${key}`, err);
        }
        finally{
          setTimeout(() => {
                  scrollToDiv4();
                }, 100);
          setTimeout(() => {
            
            setLoading(false)
          }, 3000);
        }
      }

      setChartData(results);
      console.log(results)
      setFullChartData(results); // Store full dataset

    };


      useEffect(() => {
        const timeout = setTimeout(() => {
          chartData.forEach(({ key, label, x, y }) => {
            if (!selectedCategory.includes(key)) return;
      
            const divId = `chart-${key}-plot`;
            const el = document.getElementById(divId);
      
            if (el) {

              const yAxisLayout = {
                autorange: true,
                fixedrange: true,
              };
              
              Plotly.newPlot(
                divId,
                [{
                  x,
                  y,
                  type: 'scatter',
                  mode: 'lines+markers',
                  marker: { color: '#00A877', size: 6 },
                  hovertemplate: `<span>Time:</span> %{x}<br><span>Value:</span> %{y}<extra></extra>
                `
                }],
                {
                  title: { text: label, font: { size: 16 , weight:700} },
                  dragmode: 'pan',
                  xaxis: { title: { text: 'Timestamp' }, type: 'date', fixedrange: false },
                  yaxis: yAxisLayout,
                  // margin: { t: 40 },
                  margin: { t: 38, b: 53, r: 35, l: 30 },
                },
                {
                  responsive: true,
                  displaylogo: false,
                  modeBarButtonsToRemove: [
                    'zoomIn2d', 'autoScale2d', 'lasso2d', 'select2d', 'toImage'
                  ],
                }
              );
            } else {
              console.warn(`Element ${divId} not found`);
            }
          });
        }, 0);
      
        return () => clearTimeout(timeout);
      }, [chartData, selectedCategory]);

      const handleZoomRange = (days: number) => {
        setActiveButtonRange(days)
        const now = new Date();
      
        // Adjust to IST (UTC+5:30)
        const istOffsetMs = 5.5 * 60 * 60 * 1000;
        const end = new Date(now.getTime() + istOffsetMs);
        const start = new Date(end.getTime() - days * 24 * 60 * 60 * 1000);
      
        fullChartData.forEach(({ key }) => {
          const divId = `chart-${key}-plot`;
          const div = document.getElementById(divId);
      
          if (div) {
            Plotly.relayout(divId, {
              'xaxis.range': [start.toISOString(), end.toISOString()],
            }).catch(err => {
              console.error(`Plotly relayout failed for ${divId}`, err);
            });
          } else {
            console.warn(`Chart container '${divId}' not found.`);
          }
        });
      };
      

  const handleDownload1 = () => {
    const farm = watch('farms')
    const from = dateFrom?.format('DD/MM/YYYY');
        const to = dateTo?.format('DD/MM/YYYY');
    if (!chartData || chartData.length === 0) {
      alert('No data available');
      return;
    }

    const timestamps = chartData[0].x;
    const headers = ['Timestamp', ...chartData.map(d => d.label)];

    const rows = timestamps.map((timestamp, idx) => {
      const row = [timestamp];
      for (const sensor of chartData) {
        row.push(sensor.y[idx] !== undefined ? sensor.y[idx].toString() : '');
      }
      return row;
    });

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `${farm}_${from}_${to}.csv`);
    link.click();
  };
      
    

  // useEffect(() => {
  //   const fetchAll = async () => {
  //     const promises = Object.keys(headers).flatMap((key) => {
  //       return (async () => {
  //         try {
  //           let farm_id = farmId
  //           let response
  //           if(farm_id == 539 && (key == "leaf_wetness_readings" ||  key == "soil_humidity_readings")){
  //             farm_id = 538
  //              response = await axios.get<{ result: ReadingData[] }>(
  //               `https://fdcserver.escortskubota.com/admin/farmer/readings/?start_date=${startDate}&end_date=${endDate}&farm_id=${farm_id}&parameter=${key}`
  //             );
  //           }
  //           else{
  //              response = await axios.get<{ result: ReadingData[] }>(
  //               `https://fdcserver.escortskubota.com/admin/farmer/readings/?start_date=${startDate}&end_date=${endDate}&farm_id=${farm_id}&parameter=${key}`
  //             );
  //           }
            
    
  //           const filtered = response.data.result.filter((item) => {
  //             const reading = item.obj.reading;
  //             if (typeof reading === "object") return true;
  //             return reading <= range[key][1] && reading >= range[key][0];
  //           });
    
  //           const timestamps = filtered.map((item) => {
  //             const input = item.obj.timestamp || "";
  //             const parsed = dayjs(input, "YYYY/MM/DD, hh:mm:ss A");
  //             return isNaN(parsed.valueOf()) ? 0 : parsed.valueOf() + 19800000;
  //           });
    
            
  //           if (key === "npk_readings") {
  //             const subKeys = ["N", "P", "K"];
  //             const subLabels : any = {
  //               N: "Nitrogen",
  //               P: "Phosphorus",
  //               K: "Potassium",
  //             };

  //             const label : any = {
  //               N: "mg/kg",
  //               P: "mg/kg",
  //               K: "mg/kg",
  //             };
    
  //             return subKeys.map((subKey) => {
  //               const readings = filtered.map((item) => {
  //                 const reading = item.obj.reading;
  //                 return typeof reading === "object" ? reading[subKey] ?? 0 : reading;
  //               });
    
  //               const zipped: [number, number][] = timestamps.map((ts, i) => [ts, Number(readings[i])]);
    
  //               return {
  //                 parameter: `${subKey}_readings`,
  //                 label : subLabels[subKey],
  //                 unit: label[subKey],
  //                 data: zipped,
  //               };
  //             });
  //           }
  //           else if (key === "leaf_wetness_readings") {
  //             const subKeys = ["leaf_humi", "leaf_temp"];
  //             const subLabels : any = {
  //               leaf_humi: "Leaf Wetness",
  //               leaf_temp: "Canopy Temperature",
               
  //             };

  //             const label : any = {
  //               leaf_humi: "%RH",
  //               leaf_temp: "°C",
  //             };
    
  //             return subKeys.map((subKey) => {
  //               const readings = filtered.map((item) => {
  //                 const reading = item.obj.reading;
  //                 return typeof reading === "object" ? reading[subKey] ?? 0 : reading;
  //               });
    
  //               const zipped: [number, number][] = timestamps.map((ts, i) => [ts, Number(readings[i])]);
    
  //               return {
  //                 parameter: `${subKey}`,
  //                 label : subLabels[subKey],
  //                 unit: label[subKey],
  //                 data: zipped,
  //               };
  //             });
  //           } else {
  //             const readings = filtered.map((item) => {
  //               const reading = item.obj.reading;
  //               return typeof reading === "object" ? reading["leaf_humi"] ?? 0 : reading;
  //             });
    
  //             const zipped: [number, number][] = timestamps.map((ts, i) => [ts, Number(readings[i])]);

              
  //             return {
  //               parameter: key,
  //               label: headers[key],
  //               unit: label[key],
  //               data: zipped,
  //             };
  //           }
  //         } catch (err) {
  //           console.error(`Failed fetching ${key}:`, err);
  //           return null;
  //         }
  //       })();
  //     });
      
  //     const results = await Promise.all(promises);
      
    
  //     const flattenedResults = results.flat().filter(Boolean) as typeof charts;
  //     console.log(flattenedResults)
  //     setCharts(flattenedResults);
  //   };
    
    
  //   fetchAll();
  // }, []);

  // const updateData = (timeline: string) => {
  //   setSelectedTimeline(timeline); // update timeline state
  //   console.log(timeline)

  //   switch (timeline) {
  //     case "one_day":
  //        let a = new Date();
  //        let b = new Date();
  //       b.setDate(a.getDate() - 1);
  //       setZoomRange([b.valueOf()+18000000, a.valueOf()+19800000]);

  //       break;    
  //     case "one_week":
  //       let c = new Date();
  //       let d = new Date();
  //       d.setDate(c.getDate() - 7);
  //       setZoomRange([d.valueOf(), c.valueOf()+19800000]);
  //       break;

  //       case "one_month":
  //       let e = new Date();
  //       let f = new Date();
  //       f.setDate(e.getDate() - 30);
  //       setZoomRange([f.valueOf(), e.valueOf()+19800000]);
  //       break;

  //     default:
  //       break;
  //   }
  // };



  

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
    const farm = watch('farms')
         console.log(dateAvgTableFrom, dateAvgTableTo)
         
          try{
       
            const data = await apiClient.post(`https://fdcserver.escortskubota.com/admin/farmer/iotdataStatsByRange`,{
              farm_id: farm,
              start_date: dateAvgTableFrom?.format('YYYY/MM/DD'),
              end_date: dateAvgTableTo?.format('YYYY/MM/DD')
            } )
            console.log(data)
            setRangeData(data?.data?.final);
           
          }
          catch(err){
            console.log(err)
          }
        
    
      };

    //   const handleCustomData = async() => { 
    //     setLoading(true)
    //     console.log(dateFrom, dateTo)
    //     const start =  dateFrom?.format('YYYY/MM/DD')
    //     const end =  dateTo?.format('YYYY/MM/DD')
    //     const promises = Object.keys(headers).map(async (key) => {
    //       try {
    //         let farm_id = farmId
    //         let response
    //         if(farm_id == 539 && (key == "leaf_wetness_readings" ||  key == "soil_humidity_readings")){
    //           farm_id = 538
    //            response = await axios.get<{ result: ReadingData[] }>(
    //             `https://fdcserver.escortskubota.com/admin/farmer/readings/?start_date=${start}&end_date=${end}&farm_id=${farm_id}&parameter=${key}`
    //           );
    //         }
    //         else{
    //            response = await axios.get<{ result: ReadingData[] }>(
    //             `https://fdcserver.escortskubota.com/admin/farmer/readings/?start_date=${start}&end_date=${end}&farm_id=${farm_id}&parameter=${key}`
    //           );
    //         }
      
    //         const filtered = response.data.result.filter((item) => {
    //           const reading = item.obj.reading;
    //           if (typeof reading === "object") return true;
    //           return reading <= range[key][1] && reading >= range[key][0];
    //         });
      
      
    //         const timestamps = filtered.map((item) => {
    //           const input = item.obj.timestamp || "";
    //           const parsed = dayjs(input, "YYYY/MM/DD, hh:mm:ss A");
    //           return isNaN(parsed.valueOf()) ? 0 : parsed.valueOf() + 19800000;
    //         });

    //         if (key === "npk_readings") {
    //           const subKeys = ["N", "P", "K"];
    //           const subLabels : any = {
    //             N: "Nitrogen",
    //             P: "Phosphorus",
    //             K: "Potassium",
    //           };

    //           const label : any = {
    //             N: "mg/kg",
    //             P: "mg/kg",
    //             K: "mg/kg",
    //           };
    
    //           return subKeys.map((subKey) => {
    //             const readings = filtered.map((item) => {
    //               const reading = item.obj.reading;
    //               return typeof reading === "object" ? reading[subKey] ?? 0 : reading;
    //             });
    
    //             const zipped: [number, number][] = timestamps.map((ts, i) => [ts, Number(readings[i])]);
    
    //             return {
    //               parameter: `${subKey}_readings`,
    //               label : subLabels[subKey],
    //               unit: label[subKey],
    //               data: zipped,
    //             };
    //           });
    //         }
    //         else if (key === "leaf_wetness_readings") {
    //           const subKeys = ["leaf_humi", "leaf_temp"];
    //           const subLabels : any = {
    //             leaf_humi: "Leaf Wetness",
    //             leaf_temp: "Canopy Temperature",
               
    //           };

    //           const label : any = {
    //             leaf_humi: "%RH",
    //             leaf_temp: "°C",
    //           };
    
    //           return subKeys.map((subKey) => {
    //             const readings = filtered.map((item) => {
    //               const reading = item.obj.reading;
    //               return typeof reading === "object" ? reading[subKey] ?? 0 : reading;
    //             });
    
    //             const zipped: [number, number][] = timestamps.map((ts, i) => [ts, Number(readings[i])]);
    
    //             return {
    //               parameter: `${subKey}`,
    //               label : subLabels[subKey],
    //               unit: label[subKey],
    //               data: zipped,
    //             };
    //           });
    //         }
    //          else {
    //           const readings = filtered.map((item) => {
    //             const reading = item.obj.reading;
    //             return typeof reading === "object" ? reading["leaf_humi"] ?? 0 : reading;
    //           });
      
    //         const zipped: [number, number][] = timestamps.map((ts, i) => [ts, Number(readings[i])]);
    //         const start1 =  dateFrom?.format('YYYY/MM/DD, 00:00:00')
    //         const end1 =  dateTo?.format('YYYY/MM/DD, 23:59:59')
    //         const start2 = dateFrom?.startOf('day').valueOf();       // 00:00:00
    //         const end2 = dateTo?.endOf('day').valueOf(); 
    //         console.log(start2)
    //         console.log(end2) 
            
    //         if (start2 !== undefined && end2 !== undefined) {
    //           setZoomRange([start2+19800000, end2+19800000]);
    //         }
    //         return {
    //           parameter: key,
    //           label: headers[key],
    //           unit: label[key],
    //           data: zipped,
    //         };
    //       }
    //       } catch (err) {
    //         console.error(`Failed fetching ${key}:`, err);
    //         setLoading(false)
    //         return null;
    //       }
    //     });
        
    //     const results = await Promise.all(promises);
    //     const flattenedResults = results.flat().filter(Boolean) as typeof charts;
    //     console.log(flattenedResults)
    //     setCharts(flattenedResults);
    //     setTimeout(() => {
    //       scrollToDiv4();
    //     }, 100);
    //     setLoading(false)
       
   
    //  };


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
        setTimeout(() => {
          scrollToDiv4();
        }, 100);
      };
      
  
  useEffect(() => {
    const farm = watch('farms')
    let data : any
    let area : number
    const farmData = async() => {
   {
        try{
          const res = await fetchcrop(farm)
          console.log(res?.data?.result?.farm)
          console.log(typeof res?.data?.result?.farm?.id)
          setFarm(res?.data?.result?.farm)
          setFarmArea(res?.data?.result?.farm?.area)
          area = res?.data?.result?.farm?.area
          console.log(area)
          console.log(res?.data?.result?.crops[0])
          console.log(res?.data?.result?.crops.reverse())
          setCrop(res?.data?.result?.crops)
          console.log(res?.data?.result?.crops)
          setCropStage(res?.data?.result?.crops[res?.data?.result?.crops.length-1]?.currentStage|| 'Harvested')
          if(res?.data?.result?.crops[res?.data?.result?.crops.length-1]?.currentStage!=undefined && res?.data?.result?.crops[res?.data?.result?.crops.length-1]?.currentStage!='Harvested'){
            setDivColor(true)
          }
          const latitude = parseFloat(res?.data?.result?.farm?.land_coordinates[0][1]);
          const longitude = parseFloat(res?.data?.result?.farm?.land_coordinates[0][0]);  
          setLat(latitude)
          setLong(longitude)
          const coordinates = res?.data?.result?.farm?.land_coordinates || [];
          let swappedCoordinates = coordinates.map((coord:any) => [coord[1], coord[0]]);
          swappedCoordinates.push(swappedCoordinates[0]);
          console.log(swappedCoordinates)
          setBounds(swappedCoordinates);
          console.log(latitude, longitude)
          const location = await getLocationFromCoordinates(latitude, longitude);
          const locationArray = location.split(", ")
          setLocation(locationArray)
          setLoading(false)
          const allCrops = await fetchAllCrops();
          console.log(allCrops)
          setAllCrops(allCrops?.data?.result)
          if(res?.data?.result?.crops[0]?.crop_type=="ST"){
            if(res?.data?.result?.crops[0]?.type && res?.data?.result?.crops[0]?.planting_type){
              console.log("in type and planting")
               data = await apiClient.get(`https://fdcserver.escortskubota.com/cropcalendar/st/${res?.data?.result?.crops[0]?.crop_name}/${res?.data?.result?.crops[0]?.type}/${res?.data?.result?.crops[0]?.planting_type}`)
            }
            else{
              console.log("in no type and planting")
               data = await apiClient.get(`https://fdcserver.escortskubota.com/cropcalendar/st/${res?.data?.result?.crops[0]?.crop_name}`)
            }
          }
          else if(res?.data?.result?.crops[0]?.crop_type=="LT"){
            console.log(res?.data?.result?.crops[0])
            if(res?.data?.result?.crops[0]?.crop_name == 'Grape'){
              if(res?.data?.result?.crops[0]?.fruit_pruning_date){
                console.log("in")
                 data =await apiClient.get(`https://fdcserver.escortskubota.com/cropcalendar/lt/3/Grape%20(Forward)`)
              }
              else{
                console.log("in2")
                const crop_name = 'Grape (Back)'
                 data = await apiClient.get(`https://fdcserver.escortskubota.com/cropcalendar/lt/3/Grape%20(Back)`)
              }
              
            }
            else{
              console.log("in3")

               data = await apiClient.get(`https://fdcserver.escortskubota.com/cropcalendar/lt/${res?.data?.result?.crops[0]?.age_of_crop}/${res?.data?.result?.crops[0]?.crop_name}`)
            }
            


          }
          console.log(data?.data?.result)
          const matchedStage = data?.data?.result.find((item:FarmTaskPlan) => item?.stage === res?.data?.result?.crops[0]?.currentStage);
          console.log("1", matchedStage)
          console.log(res?.data?.result?.crops[0]?.dayCompleted)
          const dayCompleted = res?.data?.result?.crops[0]?.dayCompleted/7
          console.log(dayCompleted)
          let whole1 = Math.ceil(dayCompleted);
          console.log(whole1)
          let result : any
          if(res?.data?.result?.crops[0]?.crop_type == 'LT'){
            console.log("in lt")
            result = matchedStage?.tasks.find((item:Task) => item?.months.includes(whole1.toString()));
          }
          else{
            result = matchedStage?.tasks.find((item:Task) => item?.weeks.includes(whole1.toString()));
          }
          console.log(result)
          setCalendar(result)
          const authToken = localStorage.getItem('authToken');
         const notify = await apiClient
                  .get(`https://fdcserver.escortskubota.com/admin/notificationsAdmin/irrigation-notification/${farm}`, {
                    headers: {
                     'Authorization':`bearer ${authToken}`
                    },
                  })
                  console.log(notify?.data?.notifications)

                  const today = new Date().toISOString().split("T")[0];

          const todaysNotifications = notify?.data?.notifications.filter((notification:any) => {
            const istDateObj = new Date(
              new Date(notification.createdAt).toLocaleString("en-US", { timeZone: "Asia/Kolkata" })
            );
            
            // Step 2: Extract YYYY-MM-DD safely
            const yyyy = istDateObj.getFullYear();
            const mm = String(istDateObj.getMonth() + 1).padStart(2, '0');
            const dd = String(istDateObj.getDate()).padStart(2, '0');
            
            const formattedDate = `${yyyy}-${mm}-${dd}`;
            console.log(formattedDate)
            console.log(today)
            return formattedDate === today;
          });
          console.log(todaysNotifications)
          setNoti(todaysNotifications);
          getNDMIClassArea()
          getNDVIClassArea()
          getGCICLassArea()
          getMSAVICLassArea()
          getNDWIClassArea()
          getNDREClassArea()
         }
         catch(err){
          console.log(err)
         }
      }
     }

     const getNDMIClassArea = async() => {
      try{
        const data = await apiClient.post(
          'https://lcywr0c9fe.execute-api.us-west-2.amazonaws.com/dev/stats/farm_classwise_area',
          {
            farm_id: farm,
            key: 'NDMI',
            farmArea : area
          },
          {
            headers: {
              'Content-Type': 'application/json',
            },
          }
        );
        const arrayNDMI = data?.data?.data?.reverse()
        console.log(arrayNDMI)
        setNdmiClassArea(arrayNDMI.slice(0, 6))
      }
      catch(err){
        console.log(err)
      }
    }


    const getNDVIClassArea = async() => {
      console.log("in in")
      try{
        console.log("in in 1")
        console.log(farm)
        console.log(area)
        const data = await apiClient.post(
          'https://lcywr0c9fe.execute-api.us-west-2.amazonaws.com/dev/stats/farm_classwise_area',
          {
            farm_id: farm,
            key: 'NDVI',
            farmArea : area
          },
          {
            headers: {
              'Content-Type': 'application/json',
            },
          }
        );
        console.log("in in")
        const arrayNDVI = data?.data?.data?.reverse()
        console.log(arrayNDVI)
        setNdviClassArea(arrayNDVI.slice(0, 6))
      }
      catch(err){
        console.log(err)
      }
    }

    const getGCICLassArea = async() => {
      try{
        const data = await apiClient.post(
          'https://lcywr0c9fe.execute-api.us-west-2.amazonaws.com/dev/stats/farm_classwise_area',
          {
            farm_id: farm,
            key: 'GCI',
            farmArea : area
          },
          {
            headers: {
              'Content-Type': 'application/json',
            },
          }
        );
        const arrayGCI = data?.data?.data?.reverse()
        console.log(arrayGCI)
        setGciClassArea(arrayGCI.slice(0, 6))
      }
      catch(err){
        console.log(err)
      }
    }

    const getMSAVICLassArea = async() => {
      try{
        const data = await apiClient.post(
          'https://lcywr0c9fe.execute-api.us-west-2.amazonaws.com/dev/stats/farm_classwise_area',
          {
            farm_id: farm,
            key: 'MSAVI',
            farmArea : area
          },
          {
            headers: {
              'Content-Type': 'application/json',
            },
          }
        );
        const arrayMSAVI = data?.data?.data?.reverse()
        console.log(arrayMSAVI)
        setMsaviClassArea(arrayMSAVI.slice(0, 6))
      }
      catch(err){
        console.log(err)
      }
    }

    const getNDWIClassArea = async() => {
      try{
        const data = await apiClient.post(
          'https://lcywr0c9fe.execute-api.us-west-2.amazonaws.com/dev/stats/farm_classwise_area',
          {
            farm_id: farm,
            key: 'NDWI',
            farmArea : area
          },
          {
            headers : {
              'Content-Type': 'application/json',
            },
          }
        );
        const arrayNDWI = data?.data?.data?.reverse()
        console.log(arrayNDWI)
        setNdwiClassArea(arrayNDWI.slice(0, 6))
      }
      catch(err){
        console.log(err)
      }
    } 

    const getNDREClassArea = async() => {
      try{
        const data = await apiClient.post(
          'https://lcywr0c9fe.execute-api.us-west-2.amazonaws.com/dev/stats/farm_classwise_area',
          {
            farm_id: farm,
            key: 'NDRE',
            farmArea : area
          },
          {
            headers: {
              'Content-Type': 'application/json',
            },
          }
        );
        const arrayNDRE = data?.data?.data?.reverse()
        console.log(arrayNDRE)
        setNdreClassArea(arrayNDRE.slice(0, 6))
      }
      catch(err){
        console.log(err)
      }
    } 

    
    farmData()
    
  }, [watch('farms')]);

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
  const farm_id = watch('farms')
  setGISImage([]);
  setAvgNdmi([]);
  setAvgNdvi([]);
  setDateNdmi([]);
  setDateNdvi([]);
  setRangeData([]);

    setData(initialData);
    const getNdvi = async() =>{
      try{
        const respNDMI:any = await axios.post(
          'https://lcywr0c9fe.execute-api.us-west-2.amazonaws.com/dev/visual/fetch-pngs',
          {
            farm_id: farm_id,
          },
          {
            headers: {
              'Content-Type': 'application/json',
            },
          }
        );
        if(respNDMI?.data){
          console.log(respNDMI);
          const arr = respNDMI?.data?.view_urls.reverse()
          const firstFive = arr.slice(0, 6);
          console.log(firstFive)
          setGISImage(firstFive)
        }
      }
      catch(err){
        console.error("Error fetching data:", err);
      }
    }
  
    

    const getAvgNdvi = async() => {
      try{
        const avgNdvi:any = await axios.post(
          'https://lcywr0c9fe.execute-api.us-west-2.amazonaws.com/dev/stats/time-series',
          {
            farm_id: farm_id,
            key: 'NDVI',
          },
          {
            headers: {
              'Content-Type': 'application/json',
            },
          }
        );
        console.log(avgNdvi?.data);
        if (avgNdvi?.data?.mean) {
          const keys:string[] = Object.keys(avgNdvi.data.mean);
          const values:number[] = Object.values(avgNdvi.data.mean);
          const formattedKeys = keys.map((key) => {
            const [year, month, day] = key.split('-');  // Split the date string into year, month, and day
            return `${day}/${month}/${year}`;  // Return the formatted date
          });
          
          console.log(formattedKeys);  // Logs the formatted dates
          
          setDateNdvi(formattedKeys);  // Set the formatted dates
          setAvgNdvi(values);
        } else {
          console.log("No mean data available");
        }
      }
      catch(err){
        console.log(err)
      }
    }



    const getAvgNdmi = async() => {
      try{
        const avgNdmi:any = await axios.post(
          'https://lcywr0c9fe.execute-api.us-west-2.amazonaws.com/dev/stats/time-series',
          {
            farm_id: farm_id,
            key: 'NDMI',
          },
          {
            headers: {
              'Content-Type': 'application/json',
            },
          }
        );
        console.log(avgNdmi.data);
        if (avgNdmi?.data?.mean) {
          const keys:String[] = Object.keys(avgNdmi.data.mean);
          const values:number[] = Object.values(avgNdmi.data.mean);
          console.log(keys, values);
          setDateNdmi(keys);
          setAvgNdmi(values);
        } else {
          console.log("No mean data available");
        }
      }
      catch(err){
        console.log(err)
      }
    }

    const getAvgGci = async() => {
      try{
        const avgGci:any = await axios.post(
          'https://lcywr0c9fe.execute-api.us-west-2.amazonaws.com/dev/stats/time-series',
          {
            farm_id: farm_id,
            key: 'GCI',
          },
          {
            headers: {
              'Content-Type': 'application/json',
            },
          }
        );
        console.log(avgGci?.data);
        if (avgGci?.data?.mean) {
          const keys:string[] = Object.keys(avgGci.data.mean);
          const values:number[] = Object.values(avgGci.data.mean);
          console.log(keys);
          setDateGci(keys);
          setAvgGci(values);
        } else {
          console.log("No mean data available");
        }
      }
      catch(err){
        console.log(err)
      }
    }

    const getAvgNdre = async() => {
      try{
        const avgNdre:any = await axios.post(
          'https://lcywr0c9fe.execute-api.us-west-2.amazonaws.com/dev/stats/time-series',
          {
            farm_id: farm_id,
            key: 'NDRE',
          },
          {
            headers: {
              'Content-Type': 'application/json',
            },
          }
        );
        console.log(avgNdre?.data);
        if (avgNdre?.data?.mean) {
          const keys:string[] = Object.keys(avgNdre.data.mean);
          const values:number[] = Object.values(avgNdre.data.mean);
          console.log(keys, values);
          setDateNdre(keys);
          setAvgNdre(values);
        } else {
          console.log("No mean data available");
        }
      }
      catch(err){
        console.log(err)
      }
    }

    const getAvgMsavi = async() => {
      try{
        const avgMsavi:any = await axios.post(
          'https://lcywr0c9fe.execute-api.us-west-2.amazonaws.com/dev/stats/time-series',
          {
            farm_id: farm_id,
            key: 'MSAVI',
          },
          {
            headers: {
              'Content-Type': 'application/json',
            },
          }
        );
        console.log(avgMsavi?.data);
        if (avgMsavi?.data?.mean) {
          const keys:string[] = Object.keys(avgMsavi.data.mean);
          const values:number[] = Object.values(avgMsavi.data.mean);
          console.log(keys);
          setDateMsavi(keys);
          setAvgMsavi(values);
        } else {
          console.log("No mean data available");
        }
      }
      catch(err){
        console.log(err)
      }
    }

    const getAvgNdwi = async() => {
      try{
        const avgNdwi:any = await axios.post(
          'https://lcywr0c9fe.execute-api.us-west-2.amazonaws.com/dev/stats/time-series',
          {
            farm_id: farm_id,
            key: 'NDWI',
          },
          {
            headers: {
              'Content-Type': 'application/json',
            },
          }
        );
        console.log(avgNdwi?.data);
        if (avgNdwi?.data?.mean) {
          const keys:string[] = Object.keys(avgNdwi.data.mean);
          const values:number[] = Object.values(avgNdwi.data.mean);
          console.log(keys);
          setDateNdwi(keys);
          setAvgNdwi(values);
        } else {
          console.log("No mean data available");
        }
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
            farm_id: farm_id,
          }
        );
    
        console.log(data?.data?.final)
        setRangeData(data?.data?.final);
      } catch (err) {
        console.log(err);  
      }
    };


    getNdvi()
    getAvgNdvi()
    getAvgNdmi()
    rangeAvgData()
    getAvgGci()
    getAvgNdre()
    getAvgMsavi()
    getAvgNdwi()

  }, [watch('farms')]);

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
    const farm = watch('farms')
    let histogramDate:any;
    let keys: string[] = []
    const selectedDate : string | undefined = date?.format('YYYY-MM-DD')
    const helper = async () => {

      try{
       
        const avgNdvi:any = await axios.post(
          'https://lcywr0c9fe.execute-api.us-west-2.amazonaws.com/dev/stats/time-series',
          {
            farm_id: farm,
            key: 'NDVI',
          },
          {
            headers: {
              'Content-Type': 'application/json',
            },
          }
        );
        console.log(avgNdvi?.data);
        if (avgNdvi?.data?.mean) {
           keys = Object.keys(avgNdvi?.data?.mean);
          const values:number[] = Object.values(avgNdvi?.data?.mean);
        } else {
          console.log("No mean data available");
        }
      }
      catch(err){
        console.log(err)
      }
      // if (!farms.length) return;
      console.log("Keys:", keys);
      if (selectedDate) {
        // Check if the selected date exists in the array
        const isDatePresent = keys?.includes(selectedDate);
      
        if (isDatePresent) {
          histogramDate = selectedDate;
          setHistogramDate(histogramDate)
        } else {
          // Find the closest date before the selected date
          const closestBefore = keys.filter(date => date < selectedDate).sort().pop();
          histogramDate = closestBefore || undefined;
          setHistogramDate(histogramDate)
        }
      } else {
        console.log('selectedDate is undefined.');
      }
      console.log("Histogram Date:", histogramDate);
    }

    helper()

  }, [watch('farms'), date])
  

  useEffect(() => {
        const farmID = watch('farms')
        setFrequencyNdvi([])
        setBinsNdvi([])
        setFrequencyNdmi([])
        setBinsNdmi([])
        setFrequencyGci([])
        setBinsGci([])
        setFrequencyMsavi([])
        setBinsMsavi([])
        setFrequencyNdre([])
        setBinsNdre([])
        setFrequencyNdwi([]);
        setBinsNdwi([])
        console.log(date?.format('YYYY-MM-DD'));                                                     
        let keys: string[] = []

          const getHistogramNdvi = async () => {
            try {
              const histogramNdvi:any = await axios.post(
                'https://lcywr0c9fe.execute-api.us-west-2.amazonaws.com/dev/stats/histogram-data',
                {
                  farm_id: farmID,
                  key: 'NDVI',
                },
                {
                  headers: {
                    'Content-Type': 'application/json',
                  },
                }
              );
              console.log(histogramNdvi);
              if (histogramDate && histogramDate in histogramNdvi?.data) {
                let bins: any[] = [];
                let frequencies: any[] = [];
              
                for (let i = 0; i < histogramNdvi?.data[histogramDate]?.bins?.length; i++) {
                  if (
                    histogramNdvi?.data[histogramDate]?.bins[i] !== null &&
                    histogramNdvi?.data[histogramDate]?.frequencies[i] !== null
                  ) {
                    let bin = histogramNdvi?.data[histogramDate]?.bins[i];
                    let frequency = histogramNdvi?.data[histogramDate]?.frequencies[i];

                    const binIndex = bins?.indexOf(bin);
              
                    if (binIndex !== -1) {
                      if (frequency === undefined || Number?.isNaN(frequency)) {
                        frequency = 0;
                      }                      
                      frequencies[binIndex] += frequency;
                    } else {
                      bins?.push(bin);
                      frequencies?.push(frequency);
                    }
                  }
                }
                console.log(histogramNdvi?.data[histogramDate])
                console.log("Bins:", bins);
                console.log("Frequencies:", frequencies);
                setFrequencyNdvi(frequencies)
                setBinsNdvi(bins)
              }
              
            } catch (error) {
              console.error("Error fetching histogram NDVI:", error);
            }
            
          };
  
          const getHistogramNdmi = async () => {
            // if (!farms.length) return;
            try {
              const histogramNdmi:any = await axios.post(
                'https://lcywr0c9fe.execute-api.us-west-2.amazonaws.com/dev/stats/histogram-data',
                {
                  farm_id: farmID,
                  key: 'NDMI',
                },
                {
                  headers: {
                    'Content-Type': 'application/json',
                  },
                }
              );
              console.log(histogramNdmi?.data );
              console.log(typeof histogramDate)
              if (histogramDate && histogramDate in histogramNdmi?.data) {
                let bins: any[] = [];
                let frequencies: any[] = [];
                console.log("I am under water")
                for (let i = 0; i < histogramNdmi?.data[histogramDate]?.bins?.length; i++) {
                  if (
                    histogramNdmi?.data[histogramDate]?.bins[i] !== null &&
                    histogramNdmi?.data[histogramDate]?.frequencies[i] !== null
                  ) {
                    let bin = histogramNdmi?.data[histogramDate]?.bins[i];
                    let frequency = histogramNdmi?.data[histogramDate]?.frequencies[i];
                    const binIndex = bins?.indexOf(bin);
              
                    if (binIndex !== -1) {
                      if (frequency === undefined || Number.isNaN(frequency)) {
                        frequency = 0;
                      }                      
                      frequencies[binIndex] += frequency;
                    } else {
                      bins?.push(bin);
                      frequencies?.push(frequency);
                    }
                  }
                }
                console.log(histogramNdmi?.data[histogramDate])
                console.log("Bins:", bins);
                console.log("Frequencies:", frequencies);
                setFrequencyNdmi(frequencies)
                setBinsNdmi(bins)
              }
            } catch (error) {
              console.error("Error fetching histogram NDMI:", error);
            }
          };

          const getHistogramGci = async () => {
            // if (!farms.length) return;
            try {
              const histogramGci:any = await axios.post(
                'https://lcywr0c9fe.execute-api.us-west-2.amazonaws.com/dev/stats/histogram-data',
                {
                  farm_id: farmID,
                  key: 'GCI',
                },
                {
                  headers: {
                    'Content-Type': 'application/json',
                  },
                }
              );
              console.log(histogramGci?.data);
              if (histogramDate && histogramDate in histogramGci?.data) {
                let bins: any[] = [];
                let frequencies: any[] = [];
              
                for (let i = 0; i < histogramGci?.data[histogramDate]?.bins?.length; i++) {
                  if (
                    histogramGci?.data[histogramDate]?.bins[i] !== null &&
                    histogramGci?.data[histogramDate]?.frequencies[i] !== null
                  ) {
                    let bin = histogramGci?.data[histogramDate]?.bins[i];
                    let frequency = histogramGci?.data[histogramDate]?.frequencies[i];

                    const binIndex = bins?.indexOf(bin);
              
                    if (binIndex !== -1) {
                      if (frequency === undefined || Number.isNaN(frequency)) {
                        frequency = 0;
                      }                      
                      frequencies[binIndex] += frequency;
                    } else {
                      bins?.push(bin);
                      frequencies?.push(frequency);
                    }
                  }
                }
                console.log(histogramGci?.data[histogramDate])
                console.log("Bins:", bins);
                console.log("Frequencies:", frequencies);
                setFrequencyGci(frequencies)
                setBinsGci(bins)
              }
            } catch (error) {
              console.error("Error fetching histogram NDMI:", error);
            }
          };

          const getHistogramMsavi = async () => {
            // if (!farms.length) return;
            try {
              const histogramMsavi:any = await axios.post(
                'https://lcywr0c9fe.execute-api.us-west-2.amazonaws.com/dev/stats/histogram-data',
                {
                  farm_id: farmID,
                  key: 'MSAVI',
                },
                {
                  headers: {
                    'Content-Type': 'application/json',
                  },
                }
              );
              console.log(histogramMsavi?.data);
              if (histogramDate && histogramDate in histogramMsavi?.data) {
                let bins: any[] = [];
                let frequencies: any[] = [];
              
                for (let i = 0; i < histogramMsavi?.data[histogramDate]?.bins?.length; i++) {
                  if (
                    histogramMsavi?.data[histogramDate]?.bins[i] !== null &&
                    histogramMsavi?.data[histogramDate]?.frequencies[i] !== null
                  ) {
                    let bin = histogramMsavi?.data[histogramDate]?.bins[i];
                    let frequency = histogramMsavi?.data[histogramDate]?.frequencies[i];

                    const binIndex = bins?.indexOf(bin);
              
                    if (binIndex !== -1) {
                      if (frequency === undefined || Number.isNaN(frequency)) {
                        frequency = 0;
                      }                      
                      frequencies[binIndex] += frequency;
                    } else {
                      bins?.push(bin);
                      frequencies?.push(frequency);
                    }
                  }
                }
                console.log(histogramMsavi?.data[histogramDate])
                console.log("Bins:", bins);
                console.log("Frequencies:", frequencies);
                setFrequencyMsavi(frequencies)
                setBinsMsavi(bins)
              }
            } catch (error) {
              console.error("Error fetching histogram NDMI:", error);
            }
          };

          const getHistogramNdre = async () => {
            // if (!farms.length) return;
            try {
              const histogramNdre:any = await axios.post(
                'https://lcywr0c9fe.execute-api.us-west-2.amazonaws.com/dev/stats/histogram-data',
                {
                  farm_id: farmID,
                  key: 'NDRE',
                },
                {
                  headers: {
                    'Content-Type': 'application/json',
                  },
                }
              );
              console.log(histogramNdre?.data);
              if (histogramDate && histogramDate in histogramNdre?.data) {
                let bins: any[] = [];
                let frequencies: any[] = [];
              
                for (let i = 0; i < histogramNdre?.data[histogramDate]?.bins?.length; i++) {
                  if (
                    histogramNdre?.data[histogramDate]?.bins[i] !== null &&
                    histogramNdre?.data[histogramDate]?.frequencies[i] !== null
                  ) {
                    let bin = histogramNdre?.data[histogramDate]?.bins[i];
                    let frequency = histogramNdre?.data[histogramDate]?.frequencies[i];

                    const binIndex = bins?.indexOf(bin);
              
                    if (binIndex !== -1) {
                      if (frequency === undefined || Number.isNaN(frequency)) {
                        frequency = 0;
                      }                      
                      frequencies[binIndex] += frequency;
                    } else {
                      bins?.push(bin);
                      frequencies?.push(frequency);
                    }
                  }
                }
                console.log(histogramNdre?.data[histogramDate])
                console.log("Bins:", bins);
                console.log("Frequencies:", frequencies);
                setFrequencyNdre(frequencies)
                setBinsNdre(bins)
              }
            } catch (error) {
              console.error("Error fetching histogram NDMI:", error);
            }
          };

          const getHistogramNdwi = async () => {
            // if (!farms.length) return;
            try {
              const histogramNdwi:any = await axios.post(
                'https://lcywr0c9fe.execute-api.us-west-2.amazonaws.com/dev/stats/histogram-data',
                {
                  farm_id: farmID,
                  key: 'NDWI',
                },
                {
                  headers: {
                    'Content-Type': 'application/json',
                  },
                }
              );
              console.log(histogramNdwi?.data);
              if (histogramDate && histogramDate in histogramNdwi?.data) {
                let bins: any[] = [];
                let frequencies: any[] = [];
              
                for (let i = 0; i < histogramNdwi?.data[histogramDate]?.bins?.length; i++) {
                  if (
                    histogramNdwi?.data[histogramDate]?.bins[i] !== null &&
                    histogramNdwi?.data[histogramDate]?.frequencies[i] !== null
                  ) {
                    let bin = histogramNdwi?.data[histogramDate]?.bins[i];
                    let frequency = histogramNdwi?.data[histogramDate]?.frequencies[i];

                    const binIndex = bins?.indexOf(bin);
              
                    if (binIndex !== -1) {
                      if (frequency === undefined || Number.isNaN(frequency)) {
                        frequency = 0;
                      }                      
                      frequencies[binIndex] += frequency;
                    } else {
                      bins?.push(bin);
                      frequencies?.push(frequency);
                    }
                  }
                }
                console.log(histogramNdwi?.data[histogramDate])
                console.log("Bins:", bins);
                console.log("Frequencies:", frequencies);
                setFrequencyNdwi(frequencies)
                setBinsNdwi(bins)
              }
            } catch (error) {
              console.error("Error fetching histogram NDMI:", error);
            }
          };


        const getClassAreaNdvi = async () => {
          try{
            const classAreaNdvi : any = await axios.post('https://lcywr0c9fe.execute-api.us-west-2.amazonaws.com/dev/stats/farm_classwise_area',
              {
                farm_id: farmID,
                key:'NDVI',
                farmArea: farm?.area?.toFixed(2)
              },
              {
                headers: {
                  'Content-Type': 'application/json',
                },
              }
            )
            const data = classAreaNdvi?.data?.data
            console.log(data)
            
            const entry = data.find((item:any) => item.date === histogramDate);
            if(entry!= undefined){
              console.log(entry)
              setClassNdvi1(entry?.class_area[0])
              setClassNdvi2(entry?.class_area[1])
              setClassNdvi3(entry?.class_area[2])
              setClassNdvi4(entry?.class_area[3])
              setClassNdvi5(entry?.class_area[4])
            }
          }
          catch(err) {console.log(err)}
        }

        const getClassAreaNdmi = async () => {
          try{
            const classAreaNdvi : any = await axios.post('https://lcywr0c9fe.execute-api.us-west-2.amazonaws.com/dev/stats/farm_classwise_area',
              {
                farm_id: farmID,
                key:'NDMI',
                farmArea: farm?.area?.toFixed(2)
              },
              {
                headers: {
                  'Content-Type': 'application/json',
                },
              }
            )
            const data = classAreaNdvi?.data?.data
            console.log(data)
            
            const entry = data.find((item:any) => item.date === histogramDate);
            if(entry!= undefined){
              console.log(entry)
              setClassNdmi1(entry?.class_area[0])
              setClassNdmi2(entry?.class_area[1])
              setClassNdmi3(entry?.class_area[2])
              setClassNdmi4(entry?.class_area[3])
              setClassNdmi5(entry?.class_area[4])
            }
          }
          catch(err) {console.log(err)}
        }
        
        
        getHistogramNdvi();
        getHistogramNdmi();
        getHistogramGci();
        getHistogramMsavi();
        getHistogramNdre();
        getHistogramNdwi();
        getClassAreaNdvi();
        getClassAreaNdmi();
        }, [histogramDate]); 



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
  
  // const downloadNDVI = async() => {
  //   setIsDownloadingNDVI(true);
  //   console.log("Download Clicked");
  //       const link = document.createElement("a");
  //       link.href = `https://tonwv78p3g.execute-api.us-west-2.amazonaws.com/test1/download/${farmId}/NDVI`;
  //       link.download = "document.pdf"; // specify the filename
  //       document.body.appendChild(link);
  //       link.click();
  //       document.body.removeChild(link);
  //       setTimeout(() => {
  //         setIsDownloadingNDVI(false);
  //       }, 10000);
    
  // }

  // const downloadNDMI = async() => {
  //       setIsDownloadingNDMI(true);
  //       console.log("Download Clicked");
  //       const link = document.createElement("a");
  //       link.href = `https://tonwv78p3g.execute-api.us-west-2.amazonaws.com/test1/download/${farmId}/NDMI`;
  //       link.download = "document.pdf"; // specify the filename
  //       document.body.appendChild(link);
  //       link.click();
  //       document.body.removeChild(link);
  //       setTimeout(() => {
  //         setIsDownloadingNDMI(false);
  //       }, 10000);
  // }

  const downloadCSV = () => {
    const farm = watch('farms')
    const dateFrom = dateAvgTableFrom?.format('YYYY/MM/DD');
    const dateTo = dateAvgTableTo?.format('YYYY/MM/DD');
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
    link.setAttribute('download', `${farm}_${dateFrom}_${dateTo}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const formatTimestamp = (timestamp: number): string => {
    const date = new Date(timestamp);
    const pad = (n: number) => n.toString().padStart(2, '0');
  
    const day = pad(date.getUTCDate());
    const month = pad(date.getUTCMonth() + 1); // Months are 0-indexed
    const year = date.getUTCFullYear();
  
    const hours = pad(date.getUTCHours());
    const minutes = pad(date.getUTCMinutes());
    const seconds = pad(date.getUTCSeconds());
  
    return `${day}/${month}/${year} (${hours}:${minutes}:${seconds})`;
  };
  

  const handleDownload = () => {
    // Step 1: Collect all unique timestamps
    // const getFilteredSensorData = (data: SensorData[], zoomRange: [number, number] | null): SensorData[] => {
    //   if (!zoomRange) return data;
    
    //   const [start, end] = zoomRange;
    
    //   return charts.map(sensor => ({
    //     ...sensor,
    //     data: sensor.data.filter(([timestamp]) => timestamp >= start && timestamp <= end),
    //   }));
    // };
    const farm = watch('farms')
    const filteredData = charts
    
    const timestampMap: Record<number, Record<string, number>> = {};

    filteredData.forEach(sensor => {
      sensor.data.forEach(([timestamp, value]) => {
        if (!timestampMap[timestamp]) {
          timestampMap[timestamp] = {};
        }
        timestampMap[timestamp][sensor.label] = value;
      });
    });

    const labels = filteredData.map(s => s.label);
    const header = ['Timestamp', ...labels];
    const rows: string[][] = [];

    for (const timestampStr of Object.keys(timestampMap).sort()) {
      const timestamp = Number(timestampStr);
      const formattedTimestamp = formatTimestamp(timestamp);
      const row: string[] = [formattedTimestamp];

      for (const label of labels) {
        const value = timestampMap[timestamp]?.[label] ?? '';
        row.push(value.toString());
      }

      rows.push(row);
    }
    console.log(rows)

    const csvContent = [header, ...rows]
      .map(row => row.join(','))
      .join('\n');

      // console.log(csvContent);

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    let [start , end] :any = zoomRange
    const date = new Date(start);

    const pad = (n: number) => n.toString().padStart(2, '0');
  
    const day = pad(date.getUTCDate());
    const month = pad(date.getUTCMonth() + 1); // Months are 0-indexed
    const year = date.getUTCFullYear();

    const startDate = `${day}-${month}-${year}`;
    const endDateObj = new Date(end);
    const endDay = pad(endDateObj.getUTCDate());
    const endMonth = pad(endDateObj.getUTCMonth() + 1); // Months are 0-indexed
    const endYear = endDateObj.getUTCFullYear();
    const endDate = `${endDay}-${endMonth}-${endYear}`;
    a.download = `${startDate}_${endDate}_${farm}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };



   return (
    <>
            <ThemeProvider theme={theme}>
              <CssBaseline /> {/* This ensures the default styles are reset */}
                                <Card sx={{ padding: 1 }}>
              
                                        <Box sx={{display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}>
                                            <Box>
                                            <Typography sx={{marginBottom:1, fontFamily: 'Montserrat, Times, sans-serif', fontSize:'18px', fontWeight:'bold'}}>Farmer Information </Typography>
                                            <span style={{backgroundColor: '#FFDDDD', padding:'10px', borderRadius:'5px', color:'#EC2023', fontFamily: 'Montserrat, Times, sans-serif', fontSize:'16px', marginBottom:1 }}><b>Farmer ID : {id}</b></span>
                                            </Box>
                                        <Box>
                                            <Grid sx={{marginTop:2, marginBottom:2}}
                                            size={{ sm: 6, xs: 12 }}>
                                           <Controller
                                              name="farms"
                                              control={control}
                                              render={({ field }) => (
                                                <FormControl sx={{ minWidth: 350,filter:'blur(4px)' }} variant="outlined">
                                                  <InputLabel htmlFor="select-your-farm">Select your farm</InputLabel>
                                                  <Select
                                                    {...field}
                                                    id="select-your-farm"
                                                    label="Select your farm"
                                                  >
                                                    {farmer?.farms?.length > 0 ? (
                                                      farmer?.farms?.map((el) => (
                                                        <MenuItem key={el.farm_id} value={el.farm_id}>
                                                          {`${el.farm_id} - ${el.farm_name}`}
                                                        </MenuItem>
                                                      ))
                                                    ) : (
                                                      <MenuItem disabled>No farms Available</MenuItem>
                                                    )}
                                                  </Select>
                                                </FormControl>
                                              )}
                                            />

                                            </Grid>
                                            </Box>
                                            </Box>  
                                        <Box
                                          display="flex"
                                          justifyContent="space-between"
                                          flexDirection={{ xs: 'column', sm: 'row' }}
                                          sx={{borderTop: '0.8px solid #C9C2C2'}}
                                        >
                                          <Box sx={{display: 'flex', justifyContent: 'center', width: '100%', margin:1 }}>
                                            <table style={{padding:'16px', backgroundColor: '#E8F3F3', width: '90%', borderRadius:'10px' }}>
                                              <tbody>
                                                <tr>
                                                  <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}>Farmer name :</td>
                                                  <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px',filter:'blur(4px)' }}><b>{farmer?.user_name}</b></td>
                                                </tr>
                                                
                                                <tr>
                                                  <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}>Phone No. :</td>
                                                  <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px',filter:'blur(4px)' }}><b>{farmer?.phone_number}</b></td>
                                                </tr>
                                                <tr>
                                                  <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}>Location :</td>
                                                  <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px',filter:'blur(4px)' }}><b>{farmer?.user_location}</b></td>
                                                </tr>
                                                
                                              </tbody>
                                            </table>
                                          </Box>
              
                                          <Box sx={{display: 'flex', justifyContent: 'center', width: '100%' , margin:1}}>
                                            <table style={{padding:'16px', backgroundColor: '#E8F3F3', width: '90%',borderRadius:'10px'}}>
                                              <tbody>
                                             
                                                <tr>
                                                  <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}>Registration Date :</td>
                                                  <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}><b>{dayjs(farmer?.user_created_at).format('DD-MM-YYYY')}</b></td>
                                                </tr>
                                                <tr>
                                                  <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}>No. of farms :</td>
                                                  <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}><b>{farmer?.farms.length}</b></td>
                                                </tr>
                                                <tr>
                                                  <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}>Total Area (Acre) :</td>
                                                  <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}><b>{totalArea?.toFixed(2)}</b></td>
                                                </tr>
                                              
                                              </tbody>
                                            </table>
                                          </Box>

                                          <Box sx={{display: 'flex', justifyContent: 'center', width: '100%' , margin:1}}>
                                            <table style={{padding:'16px', backgroundColor: '#E8F3F3', width: '90%',borderRadius:'10px'}}>
                                              <tbody>
                  
                                                <tr>
                                                  <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}>Farmer Age :</td>
                                                  <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}><b>{farmer?.user_age}</b></td>
                                                </tr>
                                            
                                                <tr>
                                                  <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}>Gender :</td>
                                                  <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}><b>{farmer?.user_gender}</b></td>
                                                </tr>
                                                <tr>
                                                  <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}>Language :</td>
                                                  <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}><b>{farmer?.lang_preference?.trim() || 'English'}</b></td>
                                                </tr>
                                              </tbody>
                                            </table>
                                          </Box>
                                        </Box>
              
                                </Card>
                <Box>
          <Box sx={{ width: '100%', maxWidth: '100%', maxHeight: '100%', overflowY: 'auto', backgroundColor: '#E8F3F3'}}>


          {/* <Card sx={{ padding: 2 }}>
  <Box display="flex" justifyContent="space-between" flexDirection={{ xs: 'column', sm: 'row' }}> */}
    {/* Left Box: Farm Information */}
    {/* <Box sx={{ width: { xs: '100%', sm: '49%' },  marginBottom: { xs: 2, sm: 0 } ,marginRight:'70px'}}>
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
                    <hr style={{marginTop:'20px'}} />
       
      </Box>

      <Box sx={{ display: 'flex', width: '93%' }}>
        <table style={{  width: '100%', borderRadius: '10px' }}>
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
      <div style={{ display: "flex", flexWrap: "wrap", width: "500px" }}>
      <p></p>
    </div>
    </Box> */}

    {/* Right Box: Map */}
    {/* <Box sx={{ width: { xs: '100%', sm: '49%' }, display: 'flex', flexDirection:'column',justifyContent: 'center'}}>
      <MapContainer
        center={centerPosition}
        zoom={20}
        style={{ height: '420px', width: '100%', marginTop: '20px' }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
        />
        {position?.length > 1 && <Polyline positions={position} color="blue" weight={3} />}
        {position?.length > 1?<LayersControl >
                        <LayersControl.Overlay name="NDMI">
                            <ImageOverlay
                            eventHandlers={{
                                add: (e) => {
                                    if(index==="" || index==="NDMI")
                                    setIndex("NDMI")
                                    else
                                    setIndex("both")
                                }
                                ,
                                remove: (e) => {
                                  if(index==="both")
                                  setIndex("NDVI")
                                  else
                                  setIndex("")
                                }
                              }}
                                url={NDMI}
                                bounds={bounds}
                                zIndex={10}
                            />
                        </LayersControl.Overlay>
                        <LayersControl.Overlay name="NDVI">
                            <ImageOverlay
                            eventHandlers={{
                                add: (e) => {
                                    if(index==="" || index==="NDVI")
                                    setIndex("NDVI")
                                    else
                                    setIndex("both")
                                }
                                ,
                                remove: (e) => {
                                    if(index==="both")
                                    setIndex("NDMI")
                                    else
                                    setIndex("")
                                }
                              }}
                                url={NDVI}
                                bounds={bounds}
                                zIndex={10}
                            />
                        </LayersControl.Overlay>
                    </LayersControl>:""}
      </MapContainer>
      {index === "NDVI" && (
        <div
        style={{
          display: 'flex',
          justifyContent: 'center', 
          alignItems: 'center',
          marginTop: 10,
        }}
      >
        <img
          src="/assets/Frame 19321.png"
          alt="Download CSV"
          style={{
            width: "100%", 
            maxWidth: "500px", 
          }}
        />
      </div>)}
      {index === "NDMI" && (<div
        style={{
          display: 'flex',
          justifyContent: 'center', 
          alignItems: 'center',
          marginTop: 10,
        }}
      >
        <img
          src="/assets/Frame 19322.png"
          alt="Download CSV"
          style={{
            width: "100%", 
            maxWidth: "500px", 
          }}
        />
      </div>)}
       
      
    </Box>
   
  </Box>
</Card> */}


                  <Box  sx={{
                        marginTop: 2,
                        marginBottom: 2,
                        backgroundColor: '#E8F3F3',
                        display: 'flex',
                        flexDirection: { xs: 'column', sm: 'row' },
                        justifyContent: 'space-between', // adds space between children horizontally
                      }}>
                  <Box  sx={{
                        backgroundColor: '#E8F3F3',
                        width: { xs: '100%', sm: '49%' }, // full width on xs, 48% on sm and above
                        marginBottom: { xs: 2, sm: 0 },
                        borderRadius: 1,
                      }}>
      <Box sx={{ backgroundColor: 'white',marginBottom:'20px', borderRadius: '10px', padding: '18px' }}>
      <Box>
        <Box sx={{display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}>
        <Typography sx={{  fontFamily: 'Montserrat, Times, sans-serif', fontSize: '18px', fontWeight: 'bold' }}>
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
          <b>Farm ID : {watch('farms')}</b>
        </span>
        </Box>
              <hr  />
       
      </Box>

      <Box sx={{display: 'flex', justifyContent: 'center', width: '100%' }}>
        <table style={{  width: '100%', borderRadius: '10px' }}>
          <tbody>
            <tr>
              <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize: '15px', width: '180px' }}
              >Farm name :</td>
              <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize: '15px',filter:'blur(4px)' }}>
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
              <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize: '15px',filter:'blur(4px)' }}>
                <b>{location.slice(0, 2).join(', ')}</b>
              </td>
            </tr>
            <tr>
              <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize: '15px' }}>Coordinates :</td>
              <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize: '15px',filter:'blur(4px)' }}>
                <b>{farm?.land_coordinates[0][1].toFixed(6)}, {farm?.land_coordinates[0][0].toFixed(6)}</b>
              </td>
            </tr>
            <tr>
                          <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}>Weather station :</td>
                          <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}><b>{allDevice.includes(farm?.id) ? "Yes" : "No"}</b></td>
                        </tr>
                        <tr>
                          <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}>Weather status :</td>
                          <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px', color:active.includes(farm?.id)? 'red': 'black' }}><b>{active.includes(farm?.id) ? "Active" : "Inactive"}</b></td>
                        </tr>
          </tbody>
        </table>
      </Box>
    </Box>
                    <Box sx={{ backgroundColor: 'white', borderRadius: '10px', padding: '20px', marginBottom: '18px' }}>
                    <Typography sx={{ marginBottom: 1, fontFamily: 'Montserrat, Times, sans-serif', fontSize: '18px', fontWeight: 'bold' }}>
                      Current Crop Information
                    </Typography>
                    <hr />
                      <Box sx={{display: 'flex', justifyContent: 'center', width: '100%' }}>
                              <table style={{ width: '100%', borderRadius:'10px' }}>
                                <tbody>
                                  <tr>
                                    <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' , width: '180px'}}>Crop name :</td>
                                    <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}><b>{crop?.at(0)?.crop_name}</b></td>
                                  </tr>
                                  <tr>
                                    <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}>Crop Stage :</td>
                                    <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize: '15px' }}>
                                        <b>
                                          {`week ${Math.ceil((crop?.at(0)?.dayCompleted ?? 0) / 7)} - ${crop?.at(0)?.currentStage ?? ''}`}
                                        </b>
                                      </td>

                                  </tr>
                                  <tr>
                                    <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}>Crop Type :</td>
                                    <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}><b>{crop?.at(0)?.crop_type}</b></td>
                                  </tr>
                                  {crop?.at(0)?.age_of_crop && <tr>
                                    <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}>Age Of Crop :</td>
                                    <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}><b>{crop?.at(0)?.age_of_crop}</b></td>
                                  </tr>}
                                  <tr>
                                    <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}>Days Completed :</td>
                                    <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}><b>{crop?.at(0)?.dayCompleted}</b></td>
                                  </tr>
                                  {crop?.at(0)?.sowing_date && crop?.at(0)?.planting_type == "Sowing" && <tr>
                                    <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}>Sowing Date :</td>
                                    <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}><b>{dayjs(crop?.at(0)?.sowing_date).isValid() ? dayjs(crop?.at(0)?.sowing_date).format('DD/MM/YYYY'): 'NO DATE'}</b></td>
                                  </tr>}
                                  {crop?.at(0)?.sowing_date && crop?.at(0)?.planting_type == "Transplanting" && <tr>
                                    <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}>Transplanting Date :</td>
                                    <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}><b>{dayjs(crop?.at(0)?.sowing_date).isValid() ? dayjs(crop?.at(0)?.sowing_date).format('DD/MM/YYYY'): 'NO DATE'}</b></td>
                                  </tr>}
                                  {crop?.at(0)?.sowing_date && crop?.at(0)?.planting_type == null && <tr>
                                    <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}>Sowing Date :</td>
                                    <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}><b>{dayjs(crop?.at(0)?.sowing_date).isValid() ? dayjs(crop?.at(0)?.sowing_date).format('DD/MM/YYYY'): 'NO DATE'}</b></td>
                                  </tr>}
                                  {crop?.at(0)?.initial_crop_stage_date && crop?.at(0)?.crop_type == "LT" && <tr>
                                    <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}>Foundation Pruning Date Date :</td>
                                    <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}><b>{dayjs(crop?.at(0)?.initial_crop_stage_date).isValid() ? dayjs(crop?.at(0)?.initial_crop_stage_date).format('DD/MM/YYYY'): 'NO DATE'}</b></td>
                                  </tr>}
                                  {crop?.at(0)?.fruit_pruning_date && <tr>
                                    <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}>Fruit Pruning Date :</td>
                                    <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}><b>{dayjs(crop?.at(0)?.fruit_pruning_date).isValid() ? dayjs(crop?.at(0)?.fruit_pruning_date).format('DD/MM/YYYY'): 'NO DATE'}</b></td>
                                  </tr>}
                                  {crop?.at(0)?.planting_type && <tr>
                                    <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}>Planting Type :</td>
                                    <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}><b>{`${crop?.at(0)?.type}, ${crop?.at(0)?.planting_type}`}</b></td>
                                  </tr>}

                                  {crop?.at(0)?.crop_type == 'LT' && <tr>
                                    <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}>Planting Type :</td>
                                    <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}><b>{crop?.at(0)?.fruit_pruning_date ? "Fruit Pruning" : "Foundation Pruning"}</b></td>
                                  </tr>}

                                  
                                 {crop?.at(0)?.harvesting_date && <tr>
                                    <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}>Harvested Date :</td>
                                    <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}><b>{dayjs(crop?.at(0)?.harvesting_date).isValid() ? dayjs(crop?.at(0)?.harvesting_date).format('DD/MM/YYYY'): 'NO DATE'}</b></td>
                                    
                                  </tr>}
                                </tbody>
                              </table>
                        </Box>  
                      </Box>   
                      <Box  sx={{ backgroundColor: 'white', borderRadius: '10px', padding: '20px' }}>
                      <Typography sx={{ marginBottom: 1, fontFamily: 'Montserrat, Times, sans-serif', fontSize: '18px', fontWeight: 'bold' }}>
                      Farm Alerts
                    </Typography>
                    <hr />
                    {calendar && (
                      <>
                        
                        <p style={{margin:0, padding:0}}><b>Tasks : </b><b style={{color:'red'}}>{calendar.name} </b></p>
                        <ul style={{margin:0, padding:0, marginLeft: '18px'}}>
                          <li><p style={{margin:0, padding:0}}>{calendar.description}</p></li>
                        </ul>
                      </>
                    )}
                  {noti && noti.length > 0 && (
                  <>
                    {noti.map((notification, index) => (
                      <p key={index} style={{ margin: 0, padding: 0 }}>
                        <b>Alert : </b>
                       
                        <b style={{ color: 'red' }}>{notification.notification_body}</b>
                      </p>
                    ))}
                  </>
                )}
                        </Box>               
                  </Box>

                    {/* Right Box: Map */}
    <Box sx={{ width: { xs: '100%', sm: '49%' }, display: 'flex', flexDirection:'column', backgroundColor:'white', borderRadius: '10px', padding: '20px' }}>
      <MapContainer
        center={centerPosition}
        zoom={20}
        style={{ height: '510px', width: '100%' }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
        />
        {position?.length > 1 && <Polyline positions={position} color="blue" weight={3} />}
        {position?.length > 1?<LayersControl >
                        <LayersControl.Overlay name="NDMI" >
                            <ImageOverlay
                            eventHandlers={{
                                add: (e) => {
                                    if(index==="" || index==="NDMI")
                                    setIndex("NDMI")
                                    else
                                    setIndex("both")
                                }
                                ,
                                remove: (e) => {
                                  if(index==="both")
                                  setIndex("NDVI")
                                  else
                                  setIndex("")
                                }
                              }}
                                url={NDMI}
                                bounds={bounds}
                                zIndex={10}
                            />
                        </LayersControl.Overlay>
                        <LayersControl.Overlay name="NDVI" checked>
                            <ImageOverlay
                            eventHandlers={{
                                add: (e) => {
                                    if(index==="" || index==="NDVI")
                                    setIndex("NDVI")
                                    else
                                    setIndex("both")
                                }
                                ,
                                remove: (e) => {
                                    if(index==="both")
                                    setIndex("NDMI")
                                    else
                                    setIndex("")
                                }
                              }}
                                url={NDVI}
                                bounds={bounds}
                                zIndex={10}
                            />
                        </LayersControl.Overlay>
                        <LayersControl.Overlay name="NDRE">
                            <ImageOverlay
                            eventHandlers={{
                                add: (e) => {
                                    if(index==="" || index==="NDRE")
                                    setIndex("NDRE")
                                    else
                                    setIndex("both")
                                }
                                ,
                                remove: (e) => {
                                    if(index==="both")
                                    setIndex("NDRE")
                                    else
                                    setIndex("")
                                }
                              }}
                                url={NDRE}
                                bounds={bounds}
                                zIndex={10}
                            />
                        </LayersControl.Overlay>
                        <LayersControl.Overlay name="GCI">
                            <ImageOverlay
                            eventHandlers={{
                                add: (e) => {
                                    if(index==="" || index==="GCI")
                                    setIndex("GCI")
                                    else
                                    setIndex("both")
                                }
                                ,
                                remove: (e) => {
                                    if(index==="both")
                                    setIndex("GCI")
                                    else
                                    setIndex("")
                                }
                              }}
                                url={GCI}
                                bounds={bounds}
                                zIndex={10}
                            />
                        </LayersControl.Overlay>
                        <LayersControl.Overlay name="MSAVI">
                            <ImageOverlay
                            eventHandlers={{
                                add: (e) => {
                                    if(index==="" || index==="MSAVI")
                                    setIndex("MSAVI")
                                    else
                                    setIndex("both")
                                }
                                ,
                                remove: (e) => {
                                    if(index==="both")
                                    setIndex("MSAVI")
                                    else
                                    setIndex("")
                                }
                              }}
                                url={MSAVI}
                                bounds={bounds}
                                zIndex={10}
                            />
                        </LayersControl.Overlay>
                        <LayersControl.Overlay name="NDWI">
                            <ImageOverlay
                            eventHandlers={{
                                add: (e) => {
                                    if(index==="" || index==="NDWI")
                                    setIndex("NDWI")
                                    else
                                    setIndex("both")
                                }
                                ,
                                remove: (e) => {
                                    if(index==="both")
                                    setIndex("NDWI")
                                    else
                                    setIndex("")
                                }
                              }}
                                url={NDWI}
                                bounds={bounds}
                                zIndex={10}
                            />
                        </LayersControl.Overlay>



                    </LayersControl>:""}
                    </MapContainer>
                    {index === "NDVI" && (
                      <div
                      style={{
                        display: 'flex',
                        justifyContent: 'center', 
                        alignItems: 'center',
                        marginTop: 10,
                      }}
                    >
                      <img
                        src="/assets/Frame 19321.png"
                        alt="Download CSV"
                        style={{
                          width: "100%", 
                          maxWidth: "500px", 
                        }}
                      />
                    </div>)}
                    {index === "NDMI" && (<div
                      style={{
                        display: 'flex',
                        justifyContent: 'center', 
                        alignItems: 'center',
                        marginTop: 10,
                      }}
                    >
                      <img
                        src="/assets/Frame 19322.png"
                        alt="Download CSV"
                        style={{
                          width: "100%", 
                          maxWidth: "500px", 
                        }}
                      />
                    </div>)}
                    
                    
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
                      <TableCell sx={{fontWeight:'700'}}>Planting Date</TableCell>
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
                            <TableCell>{c?.harvesting_date ? 'Harvested' : c?.currentStage}</TableCell>
                            <TableCell>
                              {c?.sowing_date
                                ? dayjs(c?.sowing_date).format('DD/MM/YYYY')
                                : dayjs(c?.initial_crop_stage_date).format('DD/MM/YYYY')}
                            </TableCell>

                            <TableCell>
                            {c?.harvesting_date && dayjs(c?.harvesting_date).isValid()
                              ? dayjs(c?.harvesting_date).format('DD/MM/YYYY')
                              : ''}
                          </TableCell>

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
        transition: 'border-bottom 0.3s ease',textTransform:'none' }}
      >
        Remote Sensing
      </Button>
      <Button
        // variant="contained"
      
        onClick={() => setActiveDiv(2)}
        sx={{ marginRight:  { xs: 0, sm: 20 }, width: { xs: '140px', sm: '25%' }, fontSize: '22px', color: activeDiv === 2 ? '#00A9AC' : 'gray' , fontWeight:800 , borderBottom: activeDiv === 2 ? '2px solid #00A9AC' : '2px solid transparent',
        transition: 'border-bottom 0.3s ease',textTransform:'none'} }
      >
        IoT
      </Button>
      </Box>

      
      <Box sx={{ marginTop: 2 }}>
        {activeDiv === 1 && (
          <Box sx={{  borderRadius: 1 }}>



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
                        <Select sx={{ minWidth: 190 }} {...field} id="average" label="Average">
                          <MenuItem key="ndvi" value="ndvi">Green Cover - NDVI</MenuItem>
                          <MenuItem key="ndmi" value="ndmi">Plant Water - NDMI</MenuItem>
                          <MenuItem key="ndre" value="ndre">Crop Stress - NDRE</MenuItem>
                          <MenuItem key="gci" value="gci">Chlorophyll - GCI</MenuItem>
                          <MenuItem key="msavi" value="msavi">Vegetation - MSAVI</MenuItem>
                          <MenuItem key="ndwi" value="ndwi">Water Body - NDWI</MenuItem>
                        </Select>
                      </FormControl>
                    )}
                  />
                </Grid>

              </Box>


            {selectedAverage === 'ndvi' && 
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
                        },
                      ]}
                      yAxis={[
                        {
                          scaleType: 'linear',
                          label: 'Average',
                        },
                      ]}
                      margin={{ left: 60 }}
                      height={330}
                      sx={{
                        '& .MuiChartsAxis-left .MuiChartsAxis-label': {
                          transform: 'translateX(-20px)', // ⬅️ Add bottom margin to Y-axis label
                         
                        },
                      }}
                    />
                  </div>
            </Grid>}

              {selectedAverage === 'ndmi' && <Grid sx={{marginTop:1}} >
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
                          // labelStyle:{
                          //   transform:'translateY(60px)'
                          // },
                          // tickLabelStyle:{
                          //   transform: 'rotate(-90deg) translate(-55px)', 
                          // }
                        },
                      ]}
                      yAxis={[
                        {
                          scaleType: 'linear',
                          label: 'Average',
                        },
                      ]}
                      margin={{ left: 60 }}
                      height={330}
                      sx={{
                        '& .MuiChartsAxis-left .MuiChartsAxis-label': {
                          transform: 'translateX(-20px)', // ⬅️ Add bottom margin to Y-axis label
                         
                        },
                      }}
                    />
                  </div>
                </Grid>}
                              {selectedAverage === 'ndre' && <Grid sx={{marginTop:1}} >
                <div style={{ width: '100%', height: 'auto' }}>
                    <LineChart
                      series={[
                        {
                          data: avgNdre || [], 
                          color: '#00A9AC',
                        },
                      ]}
                      xAxis={[
                        {
                          
                          scaleType: 'band',
                          data: dateNdre || [], 
                          label: 'Date',
                          // labelStyle:{
                          //   transform:'translateY(60px)'
                          // },
                          // tickLabelStyle:{
                          //   transform: 'rotate(-90deg) translate(-55px)', 
                          // }
                        },
                      ]}
                      yAxis={[
                        {
                          scaleType: 'linear',
                          label: 'Average',
                        },
                      ]}
                      margin={{ left: 60 }}
                      height={330}
                      sx={{
                        '& .MuiChartsAxis-left .MuiChartsAxis-label': {
                          transform: 'translateX(-20px)', // ⬅️ Add bottom margin to Y-axis label
                         
                        },
                      }}
                    />
                  </div>
                </Grid>}
                              {selectedAverage === 'ndwi' && <Grid sx={{marginTop:1}} >
                <div style={{ width: '100%', height: 'auto' }}>
                    <LineChart
                      series={[
                        {
                          data: avgNdwi || [], 
                          color: '#00A9AC',
                        },
                      ]}
                      xAxis={[
                        {
                          
                          scaleType: 'band',
                          data: dateNdwi || [], 
                          label: 'Date',
                          // labelStyle:{
                          //   transform:'translateY(60px)'
                          // },
                          // tickLabelStyle:{
                          //   transform: 'rotate(-90deg) translate(-55px)', 
                          // }
                        },
                      ]}
                      yAxis={[
                        {
                          scaleType: 'linear',
                          label: 'Average',
                        },
                      ]}
                      margin={{ left: 60 }}
                      height={330}
                      sx={{
                        '& .MuiChartsAxis-left .MuiChartsAxis-label': {
                          transform: 'translateX(-20px)', // ⬅️ Add bottom margin to Y-axis label
                         
                        },
                      }}
                    />
                  </div>
                </Grid>}
                              {selectedAverage === 'gci' && <Grid sx={{marginTop:1}} >
                <div style={{ width: '100%', height: 'auto' }}>
                    <LineChart
                      series={[
                        {
                          data: avgGci || [], 
                          color: '#00A9AC',
                        },
                      ]}
                      xAxis={[
                        {
                          
                          scaleType: 'band',
                          data: dateGci || [], 
                          label: 'Date',
                          // labelStyle:{
                          //   transform:'translateY(60px)'
                          // },
                          // tickLabelStyle:{
                          //   transform: 'rotate(-90deg) translate(-55px)', 
                          // }
                        },
                      ]}
                      yAxis={[
                        {
                          scaleType: 'linear',
                          label: 'Average',
                        },
                      ]}
                      margin={{ left: 60 }}
                      height={330}
                      sx={{
                        '& .MuiChartsAxis-left .MuiChartsAxis-label': {
                          transform: 'translateX(-20px)', // ⬅️ Add bottom margin to Y-axis label
                         
                        },
                      }}
                    />
                  </div>
                </Grid>}
                              {selectedAverage === 'msavi' && <Grid sx={{marginTop:1}} >
                <div style={{ width: '100%', height: 'auto' }}>
                    <LineChart
                      series={[
                        {
                          data: avgMsavi || [], 
                          color: '#00A9AC',
                        },
                      ]}
                      xAxis={[
                        {
                          
                          scaleType: 'band',
                          data: dateMsavi || [], 
                          label: 'Date',
                          // labelStyle:{
                          //   transform:'translateY(60px)'
                          // },
                          // tickLabelStyle:{
                          //   transform: 'rotate(-90deg) translate(-55px)', 
                          // }
                        },
                      ]}
                      yAxis={[
                        {
                          scaleType: 'linear',
                          label: 'Average',
                        },
                      ]}
                      margin={{ left: 60 }}
                      height={330}
                      sx={{
                        '& .MuiChartsAxis-left .MuiChartsAxis-label': {
                          transform: 'translateX(-20px)', // ⬅️ Add bottom margin to Y-axis label
                         
                        },
                      }}
                    />
                  </div>
                </Grid>}
            </Box>
            <Box  sx={{ backgroundColor: 'white', borderRadius: '10px', padding: '20px', marginTop : 1 }}>
                      <Typography sx={{ marginBottom: 1, fontFamily: 'Montserrat, Times, sans-serif', fontSize: '21px', fontWeight: 'bold' }}>
                      Temporal Farm Indices
                    </Typography>
                      </Box>

            <Grid display="flex" justifyContent="space-between" flexDirection={{ xs: 'column', sm: 'row' }} >
                <Grid  sx={{marginTop:1,width: { xs: '100%', lg: '49%' },borderRadius: 1, backgroundColor: 'white'}}>
                  <Grid  sx={{display:'flex', justifyContent:"space-between" , padding:2, }}>
                      <Typography sx={{padding:1}} variant="h5">Green Cover - NDVI </Typography>
                      {/* <Button sx={{ backgroundColor: '#00A9AC', color: 'white', height: '40px' }} onClick={downloadNDVI}>
                      {isDownloadingNDVI ? (
                          <>
                            <CircularProgress size={20} sx={{ color: 'white', mr: 1 }} />
                          
                          </>
                        ) : (
                          <img
                            src="/assets/material-symbols_download-rounded.svg"
                            alt="Download CSV"
                            style={{ height: 20 }}
                          />
                        )}
                        </Button> */}
                         
                  </Grid> 
                  <Grid >
                  <div className="image-grid">
                                  {GISImage.map((view:any, index) => (
                                    <div key={index} className="image-item">
                                      {view.indices.CLOUD ? <img src={view.indices.CLOUD} alt={`Image for ${view.date}`} /> : <img src={view.indices.NDVI} alt={`Image for ${view.date}`} />}
                                      
                                      <span>{dayjs(view.date).format('DD/MM/YYYY')}</span>

                                      {ndviClassArea
                                  .filter((item: classArea) => item.date === view.date)
                                  .map((item: classArea, idx: number) => (
                                    <Grid
                                      key={idx}
                                      className="class-area-info"
                                      display="flex"
                                      flexDirection={{ xs: 'column', sm: 'row' }}
                                      sx={{ width: '100%'}}
                                    >
                                      <div style={{width:'100%'}} >
                                        <ul style={{ margin: 0, padding: 0, listStyleType: 'none', marginLeft:"10px", }}>
                                          {['Bare Soil', 'Poor Health', 'Moderate Health', 'Healthy', 'Very Healthy'].map((label, i) => {
                                            // This assumes that your `class_area` array contains 5 values corresponding to the areas
                                            const area = item.class_area[i];
                                            return (
                                              <li key={i} style={{ display: 'flex',marginRight:"60px", justifyContent: 'space-between' ,fontSize: '12px'}}>
                                                <span>{`${label} :`}</span>
                                                <span>{`${area ? area.toFixed(2) : '0'} acre`}</span>
                                              </li>
                                            );
                                          })}
                                        </ul>
                                      </div>
                                    </Grid>
                                  ))}

                          </div>
                        ))}
                      </div>
                    </Grid>
                </Grid>

                <Grid  sx={{marginTop:1,width: { xs: '100%', lg: '49%' },borderRadius: 1, backgroundColor: 'white'}}>
                  <Grid  sx={{display:'flex', justifyContent:"space-between" , padding:2, }}>
                      <Typography sx={{padding:1}} variant="h5">Vegetation - MSAVI </Typography>
                      {/* <Button sx={{ backgroundColor: '#00A9AC', color: 'white', height: '40px' }} onClick={downloadNDVI}>
                      {isDownloadingNDVI ? (
                          <>
                            <CircularProgress size={20} sx={{ color: 'white', mr: 1 }} />
                          
                          </>
                        ) : (
                          <img
                            src="/assets/material-symbols_download-rounded.svg"
                            alt="Download CSV"
                            style={{ height: 20 }}
                          />
                        )}
                        </Button> */}
                         
                  </Grid> 
                  <Grid >

                      <div className="image-grid">
                                  {GISImage.map((view:any, index) => (
                                    <div key={index} className="image-item">
                                      {view.indices.CLOUD ? <img src={view.indices.CLOUD} alt={`Image for ${view.date}`} /> : <img src={view.indices.MSAVI} alt={`Image for ${view.date}`} />}
                                      
                                      <span>{dayjs(view.date).format('DD/MM/YYYY')}</span>

                                      {msaviClassArea
                                  .filter((item: classArea) => item.date === view.date)
                                  .map((item: classArea, idx: number) => (
                                    <Grid
                                      key={idx}
                                      className="class-area-info"
                                      display="flex"
                                      flexDirection={{ xs: 'column', sm: 'row' }}
                                      sx={{ width: '100%'}}
                                    >
                                      <div style={{width:'100%'}} >
                                        <ul style={{ margin: 0, padding: 0, listStyleType: 'none', marginLeft:"10px", }}>
                                          {['Bare Soil', 'Poor Health', 'Moderate Health', 'Healthy', 'Very Healthy'].map((label, i) => {
                                            // This assumes that your `class_area` array contains 5 values corresponding to the areas
                                            const area = item.class_area[i];
                                            return (
                                              <li key={i} style={{ display: 'flex',marginRight:"60px", justifyContent: 'space-between' ,fontSize: '12px'}}>
                                                <span>{`${label} :`}</span>
                                                <span>{`${area ? area.toFixed(2) : '0'} acre`}</span>
                                              </li>
                                            );
                                          })}
                                        </ul>
                                      </div>
                                    </Grid>
                                  ))}

                          </div>
                        ))}
                      </div>
                      
                    </Grid>
                </Grid>

               
            </Grid>

            <Grid display="flex" justifyContent="space-between" flexDirection={{ xs: 'column', sm: 'row' }} >
                <Grid  sx={{marginTop:1,width: { xs: '100%', lg: '49%' },borderRadius: 1, backgroundColor: 'white'}}>
                  <Grid  sx={{display:'flex', justifyContent:"space-between" , padding:2, }}>
                      <Typography sx={{padding:1}} variant="h5">Crop Stress - NDRE </Typography>
                      {/* <Button sx={{ backgroundColor: '#00A9AC', color: 'white', height: '40px' }} onClick={downloadNDVI}>
                      {isDownloadingNDVI ? (
                          <>
                            <CircularProgress size={20} sx={{ color: 'white', mr: 1 }} />
                          
                          </>
                        ) : (
                          <img
                            src="/assets/material-symbols_download-rounded.svg"
                            alt="Download CSV"
                            style={{ height: 20 }}
                          />
                        )}
                        </Button> */}
                         
                  </Grid> 
                  <Grid >
  
                      <div className="image-grid">
                                  {GISImage.map((view:any, index) => (
                                    <div key={index} className="image-item">
                                      {view.indices.CLOUD ? <img src={view.indices.CLOUD} alt={`Image for ${view.date}`} /> : <img src={view.indices.NDRE} alt={`Image for ${view.date}`} />}
                                      
                                      <span>{dayjs(view.date).format('DD/MM/YYYY')}</span>

                                      {ndreClassArea
                                  .filter((item: classArea) => item.date === view.date)
                                  .map((item: classArea, idx: number) => (
                                    <Grid
                                      key={idx}
                                      className="class-area-info"
                                      display="flex"
                                      flexDirection={{ xs: 'column', sm: 'row' }}
                                      sx={{ width: '100%'}}
                                    >
                                      <div style={{width:'100%'}} >
                                        <ul style={{ margin: 0, padding: 0, listStyleType: 'none', marginLeft:"10px", }}>
                                          {['Stressed Crop', 'Early Stage', 'Normal Crop', 'Healthy Crop', 'Very Healthy'].map((label, i) => {
                                            // This assumes that your `class_area` array contains 5 values corresponding to the areas
                                            const area = item.class_area[i];
                                            return (
                                               <li key={i} style={{ display: 'flex',marginRight:"60px", justifyContent: 'space-between' ,fontSize: '12px'}}>
                                                <span>{`${label} :`}</span>
                                                <span>{`${area ? area.toFixed(2) : '0'} acre`}</span>
                                              </li>
                                            );
                                          })}
                                        </ul>
                                      </div>
                                    </Grid>
                                  ))}

                          </div>
                        ))}
                      </div>
                    </Grid>
                </Grid>

                <Grid sx={{marginTop:1,width: { xs: '100%', lg: '49%' },borderRadius: 1,  backgroundColor: 'white'}} >
                <Grid sx={{display:'flex', justifyContent:"space-between" , padding:2, }} >
                    <Typography sx={{padding:1}} variant="h5">Chlorophyll - GCI </Typography>
                    {/* <Button sx={{ backgroundColor: '#00A9AC', color: 'white', height: '40px' }} onClick={downloadNDMI}>
                    {isDownloadingNDMI ? (
                        <>
                          <CircularProgress size={20} sx={{ color: 'white', mr: 1 }} />
                          
                        </>
                      ) : (
                        <img
                          src="/assets/material-symbols_download-rounded.svg"
                          alt="Download CSV"
                          style={{ height: 20 }}
                        />
                      )}
                        </Button> */}
            
                </Grid> 
                <Grid sx={{ width: '100%'}}>
                <div className="image-grid">
                                  {GISImage.map((view:any, index) => (
                                    <div key={index} className="image-item">
                                      {view.indices.CLOUD ? <img src={view.indices.CLOUD} alt={`Image for ${view.date}`} /> : <img src={view.indices.GCI} alt={`Image for ${view.date}`} />}
                                      
                                      <span>{dayjs(view.date).format('DD/MM/YYYY')}</span>

                                      {gciClassArea
                                  .filter((item: classArea) => item.date === view.date)
                                  .map((item: classArea, idx: number) => (
                                    <Grid
                                      key={idx}
                                      className="class-area-info"
                                      display="flex"
                                      flexDirection={{ xs: 'column', sm: 'row' }}
                                      sx={{ width: '100%'}}
                                    >
                                      <div style={{width:'100%'}} >
                                        <ul style={{ margin: 0, padding: 0, listStyleType: 'none', marginLeft:"10px", }}>
                                          {['Very Low', 'Low', 'Moderate', 'High', 'Very High'].map((label, i) => {
                                            // This assumes that your `class_area` array contains 5 values corresponding to the areas
                                            const area = item.class_area[i];
                                            return (
                                               <li key={i} style={{ display: 'flex',marginRight:"60px", justifyContent: 'space-between' ,fontSize: '12px'}}>
                                                <span>{`${label} :`}</span>
                                                <span>{`${area ? area.toFixed(2) : '0'} acre`}</span>
                                              </li>
                                            );
                                          })}
                                        </ul>
                                      </div>
                                    </Grid>
                                  ))}

                          </div>
                        ))}
                      </div>
                    </Grid>
                </Grid>
            </Grid>

            <Grid display="flex" justifyContent="space-between" flexDirection={{ xs: 'column', sm: 'row' }} >

            <Grid sx={{marginTop:1,width: { xs: '100%', lg: '49%' },borderRadius: 1,  backgroundColor: 'white'}} >
                <Grid sx={{display:'flex', justifyContent:"space-between" , padding:2, }} >
                    <Typography sx={{padding:1}} variant="h5">Plant Water - NDMI </Typography>
                    {/* <Button sx={{ backgroundColor: '#00A9AC', color: 'white', height: '40px' }} onClick={downloadNDMI}>
                    {isDownloadingNDMI ? (
                        <>
                          <CircularProgress size={20} sx={{ color: 'white', mr: 1 }} />
                          
                        </>
                      ) : (
                        <img
                          src="/assets/material-symbols_download-rounded.svg"
                          alt="Download CSV"
                          style={{ height: 20 }}
                        />
                      )}
                        </Button> */}
            
                </Grid> 
                <Grid sx={{ width: '100%'}}>
                <div className="image-grid">
                                  {GISImage.map((view:any, index) => (
                                    <div key={index} className="image-item">
                                      {view.indices.CLOUD ? <img src={view.indices.CLOUD} alt={`Image for ${view.date}`} /> : <img src={view.indices.NDMI} alt={`Image for ${view.date}`} />}
                                      
                                      <span>{dayjs(view.date).format('DD/MM/YYYY')}</span>

                                      {ndmiClassArea
                                  .filter((item: classArea) => item.date === view.date)
                                  .map((item: classArea, idx: number) => (
                                    <Grid
                                      key={idx}
                                      className="class-area-info"
                                      display="flex"
                                      flexDirection={{ xs: 'column', sm: 'row' }}
                                      sx={{ width: '100%'}}
                                    >
                                      <div style={{width:'100%'}} >
                                        <ul style={{ margin: 0, padding: 0, listStyleType: 'none', marginLeft:"10px", }}>
                                          {['Dry','Low','Moderate','Good', 'High'].map((label, i) => {
                                            // This assumes that your `class_area` array contains 5 values corresponding to the areas
                                            const area = item.class_area[i];
                                            return (
                                               <li key={i} style={{ display: 'flex',marginRight:"60px", justifyContent: 'space-between' ,fontSize: '12px'}}>
                                                <span>{`${label} :`}</span>
                                                <span>{`${area ? area.toFixed(2) : '0'} acre`}</span>
                                              </li>
                                            );
                                          })}
                                        </ul>
                                      </div>
                                    </Grid>
                                  ))}

                          </div>
                        ))}
                      </div>
                    </Grid>
                </Grid>
                

                <Grid sx={{marginTop:1,width: { xs: '100%', lg: '49%' },borderRadius: 1,  backgroundColor: 'white'}} >
                <Grid sx={{display:'flex', justifyContent:"space-between" , padding:2, }} >
                    <Typography sx={{padding:1}} variant="h5">Water Body - NDWI </Typography>
                    {/* <Button sx={{ backgroundColor: '#00A9AC', color: 'white', height: '40px' }} onClick={downloadNDMI}>
                    {isDownloadingNDMI ? (
                        <>
                          <CircularProgress size={20} sx={{ color: 'white', mr: 1 }} />
                          
                        </>
                      ) : (
                        <img
                          src="/assets/material-symbols_download-rounded.svg"
                          alt="Download CSV"
                          style={{ height: 20 }}
                        />
                      )}
                        </Button> */}
            
                </Grid> 
                <Grid sx={{ width: '100%'}}>
                <div className="image-grid">
                                  {GISImage.map((view:any, index) => (
                                    <div key={index} className="image-item">
                                      {view.indices.CLOUD ? <img src={view.indices.CLOUD} alt={`Image for ${view.date}`} /> : <img src={view.indices.NDWI} alt={`Image for ${view.date}`} />}
                                      
                                      <span>{dayjs(view.date).format('DD/MM/YYYY')}</span>

                                      {ndwiClassArea
                                  .filter((item: classArea) => item.date === view.date)
                                  .map((item: classArea, idx: number) => (
                                    <Grid
                                      key={idx}
                                      className="class-area-info"
                                      display="flex"
                                      flexDirection={{ xs: 'column', sm: 'row' }}
                                      sx={{ width: '100%'}}
                                    >
                                      <div style={{width:'100%'}} >
                                        <ul style={{ margin: 0, padding: 0, listStyleType: 'none', marginLeft:"10px", }}>
                                          {['Dry','Low','Moderate','Good', 'High'].map((label, i) => {
                                            // This assumes that your `class_area` array contains 5 values corresponding to the areas
                                            const area = item.class_area[i];
                                            return (
                                               <li key={i} style={{ display: 'flex',marginRight:"60px", justifyContent: 'space-between' ,fontSize: '12px'}}>
                                                <span>{`${label} :`}</span>
                                                <span>{`${area ? area.toFixed(2) : '0'} acre`}</span>
                                              </li>
                                            );
                                          })}
                                        </ul>
                                      </div>
                                    </Grid>
                                  ))}

                          </div>
                        ))}
                      </div>
                    </Grid>
                </Grid>
            </Grid>

                        <Box sx={{ backgroundColor:'white', padding: 2, borderRadius: 1 }}>
            <Typography sx={{ marginBottom: 1, fontFamily: 'Montserrat, Times, sans-serif', fontSize: '18px', fontWeight: 'bold' , textAlign:'left'}}>
                     Histogram
                    </Typography>
                    <hr />

              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, marginTop:2, flexWrap: 'wrap', flexDirection: 'row' }}>
                <Grid sx={{ width: '190px' }}>
                  <Controller
                    name="histogram"
                    control={control}
                    defaultValue="ndvi" // default value here
                    render={({ field }) => (  
                      <FormControl fullWidth>
                        <InputLabel htmlFor="histogram">Histogram</InputLabel>
                        <Select sx={{ minWidth: 190 }} {...field} id="histogram" label="Histogram">
                        <MenuItem key="ndvi" value="ndvi">Green Cover - NDVI</MenuItem>
                          <MenuItem key="ndmi" value="ndmi">Plant Water - NDMI</MenuItem>
                          <MenuItem key="ndre" value="ndre">Crop Stress - NDRE</MenuItem>
                          <MenuItem key="gci" value="gci">Chlorophyll - GCI</MenuItem>
                          <MenuItem key="msavi" value="msavi">Vegetation - MSAVI</MenuItem>
                          <MenuItem key="ndwi" value="ndwi">Water Body - NDWI</MenuItem>
                        </Select>
                      </FormControl>
                    )}
                  />
                </Grid>

                <Grid sx={{ flexGrow: 1, display: 'flex', marginLeft: 2 }}>
                  <LocalizationProvider dateAdapter={AdapterDayjs}>
                    <DatePicker
                      label="DD/MM/YYYY"
                      value={date}
                      onChange={(newDate) => setDate(newDate)}
                      format="DD/MM/YYYY"
                      slots={{
                        day: (props) => renderDayWithBadge(props.day, null, props),
                      }}
                    />
                  </LocalizationProvider>
                </Grid>
                {/* {selectedHistogram === 'ndmi' && classNdmi1 && 
                <Grid sx={{ flexGrow: 1, display: 'flex', marginLeft: 2 , gap: 2, alignItems:'end', justifyContent: 'flex-end',}}>
                 <Typography>Dry : {classNdmi1} acre</Typography>
                 <Typography>Low : {classNdmi2} acre</Typography>
                 <Typography>Moderate : {classNdmi3} acre </Typography>
                 <Typography>Good : {classNdmi4} acre </Typography>
                 <Typography>High : {classNdmi5} acre </Typography>
                </Grid>}

                {selectedHistogram === 'ndvi' && classNdvi1 && 
                <Grid sx={{ flexGrow: 1, display: 'flex', marginLeft: 2,  gap: 2 ,alignItems:'end', justifyContent: 'flex-end'}}>
                 <Typography>Bare Soil : {classNdvi1} acre</Typography>
                 <Typography>Poor Health : {classNdvi2} acre </Typography>
                 <Typography>Moderate Health : {classNdvi3} acre </Typography>
                 <Typography>Healthy : {classNdvi4} acre </Typography>
                 <Typography>Very Healthy : {classNdvi5} acre </Typography>
                </Grid>} */}
              </Box>


            {selectedHistogram === 'ndvi' && 
              
              <Grid  sx={{marginTop:1}}>
                
              <div style={{  height: 'auto', }}>
              {Array.isArray(binsNdvi) && Array.isArray(frequencyNdvi) ? (
                <BarChart
                  xAxis={[{ scaleType: 'band', data: binsNdvi, label: "NDVI" }]}
                  yAxis={[{ scaleType: 'linear', label: "Frequency" }]}
                  series={[
                    { data: frequencyNdvi, color: '#40BCBEB2' }
                  ]}
                  height={400}
                  margin={{ left: 60 }} // ✅ Ensure there's enough space for the moved label
                  sx={{
                    '& .MuiChartsAxis-left .MuiChartsAxis-label': {
                      transform: 'translateX(-20px)', // ✅ Move label left by 20px
                    },
                  }}
                />
              ) : (
                <></>
              )}
              </div>
            </Grid>}
            {selectedHistogram === 'ndmi' && 
              
              <Grid  sx={{marginTop:1}}>
                
              <div style={{  height: 'auto', }}>
              {Array.isArray(binsNdmi) && Array.isArray(frequencyNdmi) ? (
                <BarChart
                  xAxis={[{ scaleType: 'band', data: binsNdmi, label: "NDMI" }]}
                  yAxis={[{ scaleType: 'linear', label: "Frequency" }]}
                  series={[
                    { data: frequencyNdmi, color: '#40BCBEB2' }
                  ]}
                  height={400}
                  margin={{ left: 60 }} // ✅ Ensure there's enough space for the moved label
                  sx={{
                    '& .MuiChartsAxis-left .MuiChartsAxis-label': {
                      transform: 'translateX(-20px)', // ✅ Move label left by 20px
                    },
                  }}
                />
              ) : (
                <></>
              )}
              </div>
            </Grid>}
            {selectedHistogram === 'ndre' && 
              
              <Grid  sx={{marginTop:1}}>
                
              <div style={{  height: 'auto', }}>
              {Array.isArray(binsNdre) && Array.isArray(frequencyNdre) ? (
                <BarChart
                  xAxis={[{ scaleType: 'band', data: binsNdre, label: "NDRE" }]}
                  yAxis={[{ scaleType: 'linear', label: "Frequency" }]}
                  series={[
                    { data: frequencyNdre, color: '#40BCBEB2' }
                  ]}
                  height={400}
                  margin={{ left: 60 }} // ✅ Ensure there's enough space for the moved label
                  sx={{
                    '& .MuiChartsAxis-left .MuiChartsAxis-label': {
                      transform: 'translateX(-20px)', // ✅ Move label left by 20px
                    },
                  }}
                />
              ) : (
                <></>
              )}
              </div>
            </Grid>}
            {selectedHistogram === 'gci' && 
              
              <Grid  sx={{marginTop:1}}>
                
              <div style={{  height: 'auto', }}>
              {Array.isArray(binsGci) && Array.isArray(frequencyGci) ? (
                <BarChart
                  xAxis={[{ scaleType: 'band', data: binsGci, label: "GCI" }]}
                  yAxis={[{ scaleType: 'linear', label: "Frequency" }]}
                  series={[
                    { data: frequencyGci, color: '#40BCBEB2' }
                  ]}
                  height={400}
                  margin={{ left: 60 }} // ✅ Ensure there's enough space for the moved label
                  sx={{
                    '& .MuiChartsAxis-left .MuiChartsAxis-label': {
                      transform: 'translateX(-20px)', // ✅ Move label left by 20px
                    },
                  }}
                />
              ) : (
                <></>
              )}
              </div>
            </Grid>}
            {selectedHistogram === 'msavi' && 
              
              <Grid  sx={{marginTop:1}}>
                
              <div style={{  height: 'auto', }}>
              {Array.isArray(binsMsavi) && Array.isArray(frequencyMsavi) ? (
                <BarChart
                  xAxis={[{ scaleType: 'band', data: binsMsavi, label: "MSAVI" }]}
                  yAxis={[{ scaleType: 'linear', label: "Frequency" }]}
                  series={[
                    { data: frequencyMsavi, color: '#40BCBEB2' }
                  ]}
                  height={400}
                  margin={{ left: 60 }} // ✅ Ensure there's enough space for the moved label
                  sx={{
                    '& .MuiChartsAxis-left .MuiChartsAxis-label': {
                      transform: 'translateX(-20px)', // ✅ Move label left by 20px
                    },
                  }}
                />
              ) : (
                <></>
              )}
              </div>
            </Grid>}
            {selectedHistogram === 'ndwi' && 
              
              <Grid  sx={{marginTop:1}}>
                
              <div style={{  height: 'auto', }}>
              {Array.isArray(binsNdwi) && Array.isArray(frequencyNdwi) ? (
                <BarChart
                  xAxis={[{ scaleType: 'band', data: binsNdwi, label: "NDWI" }]}
                  yAxis={[{ scaleType: 'linear', label: "Frequency" }]}
                  series={[
                    { data: frequencyNdwi, color: '#40BCBEB2' }
                  ]}
                  height={400}
                  margin={{ left: 60 }} // ✅ Ensure there's enough space for the moved label
                  sx={{
                    '& .MuiChartsAxis-left .MuiChartsAxis-label': {
                      transform: 'translateX(-20px)', // ✅ Move label left by 20px
                    },
                  }}
                />
              ) : (
                <></>
              )}
              </div>
            </Grid>}

            
            </Box>


          </Box>

        )}

        {activeDiv === 2 && Iot && (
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
                ? `${dayjs(data.date).format('DD/MM/YYYY')} - Count ${data.count || 0}`
                : 'Range Data'}
            </TableCell>
            ))}
          </TableRow>
          <TableRow sx={{ backgroundColor: '#F4EDED' }}>
          <TableCell sx={{ border: '1px solid #ccc',borderRight:'1px solid black',fontWeight: '700' }}>Parameter</TableCell>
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
            {visibleMetricGroups.map(({ key, category, unit }, index) => {

            return (
              <TableRow key={key}>
                <TableCell sx={{border: '1px solid #ccc',borderRight:'1px solid black', fontWeight: '700' , width: '250px'}}>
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
            <TableCell sx={{border: '1px solid #ccc', borderRight:'1px solid black',  fontWeight: '700' }}>Precipitation (mm)</TableCell>
            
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
            </TableContainer> 
            
          ): (<p>No data to display</p>)}

                      {/* Toggle Button */}
                      {metricGroups.length > initialVisibleRows && (

                           
                              <Button
                              sx={{border:'none',color:'#00A9AC', fontFamily:'Montserrat,arial', fontSize:'14px', fontWeight:'600',textTransform: 'none'}}
                                variant="outlined"
                                size="small"
                                onClick={() => setShowMore(!showMore)}
                              >
                                {showMore ? 'View Less' : 'View More'}
                              </Button>
  
                        )}


            </Box>


              <Box ref={div4Ref} component="div">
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
                      

                          
                            <div
                              className="toolbar"
                              style={{ marginBottom: 20, display: "flex", gap: 10 }}
                            >
                        
                            <Box sx={{display:'flex'}}>
                            <Button
                            onClick={() => handleZoomRange(1)}
                            style={{
                              marginRight: '10px',
                              backgroundColor: activeButtonRange==1? '#00A9AC' : 'white',

                              color:activeButtonRange==1? '#fff': 'black',
                              padding: '8px 12px',
                              borderRadius: "10px",
                                fontWeight: "bold",
                                border: "2px solid #00A9AC",
                            }}
                          >
                            1 Day
                          </Button>
                          <Button
                            onClick={() => handleZoomRange(7)}
                            style={{
                              backgroundColor: activeButtonRange==7? '#00A9AC' : 'white',
                              color: activeButtonRange==7?'#fff':'black',
                              padding: '8px 12px',
                              borderRadius: "10px",
                                fontWeight: "bold",
                                border: "2px solid #00A9AC",
                            }}
                          >
                            1 Week
                          </Button>
                            <Button
                              variant="contained"
                              onClick={handleCustomClick}
                              sx={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 1.5, // reduced gap
                                marginLeft: 1.5,
                                fontSize: '0.9rem',
                                backgroundColor: showCustom ? "#00A9AC" : "#E8F3F3",
                                color: showCustom ? "white" : "black",
                                borderRadius: "10px",
                                fontWeight: "bold",
                                border: "2px solid #00A9AC",
                                
                              }}
                              >
                              Custom
                            </Button>
                            {showCustom &&<Box sx={{ display: 'flex', alignItems: 'center', gap: 2, marginLeft:2}}>
                              <Grid sx={{backgroundColor:'white' }}>
                                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                                      <DatePicker
                                        label="From"
                                        value={dateFrom}
                                        onChange={(newDate) => setDateFrom(newDate)}
                                        format="DD/MM/YYYY"
                                        slotProps={{
                                          textField: {
                                            size: 'small',
                                            sx: { fontSize: '0.8rem', width: 140 } // reduced width
                                          }
                                        }}
                                        />
                                    </LocalizationProvider>
                                  </Grid>

                                  <Grid sx={{backgroundColor:'white' }}>
                                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                                      <DatePicker
                                        label="To"
                                        value={dateTo}
                                        onChange={(newDate) => setDateTo(newDate)}
                                        format="DD/MM/YYYY"
                                        slotProps={{
                                          textField: {
                                            size: 'small',
                                            sx: { fontSize: '0.8rem', width: 140 } // reduced width
                                          }
                                        }}
                                        />
                                    </LocalizationProvider>
                                  </Grid>

                                  <Button sx={{backgroundColor:'#00A9AC', color:'white', height:'40px'}} onClick={customDate} >
                                            Search
                                  </Button>

                                  <Button sx={{ backgroundColor: '#00A9AC', color: 'white', height: '40px', marginLeft:'10px' }} onClick={handleDownload1}>
                                  <img 
                                    src="/assets/material-symbols_download-rounded.svg" 
                                    alt="Download CSV" 
                                    style={{ height: 20 }} 
                                  />
                                </Button>

              

                              </Box>}
                              
              
                            </Box>
                                        </div>
                            
                            <div style={{ padding: '20px' }}>
                          {fullChartData
                          .filter(({ key }) => selectedCategory.includes(key))
                          .map(({ key, label }) => (
                            console.log(key),
                            <div key={key} style={{ marginBottom: '20px' }}>
                              {/* <h3>{label}</h3> */}
                              <div id={`chart-${key}-plot`} style={{ width: '100%', height: '400px' }} />
                            </div>
                          ))}
                        </div>
                          
            </Box>
             
          </Box>
          
        )}
        {activeDiv === 2 && !Iot && <p 
          style={{
            textAlign: 'center', 
            fontSize: '18px', 
            fontWeight: 'bold', 
            color: '#B0B0B0', // Grey color for no data
            marginTop: '20px'
          }}
        >
          No IoT Data Found
        </p>}

      </Box>
      </Box>

          </Box>
        </Box>  
        </ThemeProvider>
        
    </>
  );
  
}

export default FarmDetails;

