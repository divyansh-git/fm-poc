
'use client';

import * as React from 'react';
import { useState, useEffect } from 'react';
import { useForm, Controller, SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Alert from '@mui/material/Alert';
import CardActions from '@mui/material/CardActions';
import CardContent from '@mui/material/CardContent';
import CardHeader from '@mui/material/CardHeader';
import Divider from '@mui/material/Divider';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import OutlinedInput from '@mui/material/OutlinedInput';
import dayjs, { Dayjs } from 'dayjs';
import Select from '@mui/material/Select';
import { axisClasses, ChartsReferenceLine, LineChart, PiecewiseColorLegend } from '@mui/x-charts';
import TextField from '@mui/material/TextField';
import FormHelperText from '@mui/material/FormHelperText';
import { z as zod } from 'zod'
import { Box, Grid } from '@mui/system';
import { Collapse, Table, TableBody, TableCell, TableHead, TableRow, Typography } from '@mui/material';
import axios from 'axios';
import CloseIcon from '@mui/icons-material/Close';
import IconButton from '@mui/material/IconButton';
import { fetchAllCrops, fetchcropCalender, fetchFarmByID } from '@/lib/apifetch/FarmerDirectoryRoutes';
import { Loader } from '@/components/loader/laoder';
import { BarChart } from '@mui/x-charts/BarChart';
import { DateCalendar, DatePicker, LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { Avatar, Badge} from '@mui/material';
import { PickersDay, PickersDayProps } from "@mui/x-date-pickers";
import { ExpandMore, ExpandLess } from '@mui/icons-material';
import { tree } from 'next/dist/build/templates/app-page';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import { CssBaseline } from '@mui/material';
import FarmMap from './farmMaps';
import { MapContainer, TileLayer, Marker, Popup, Polygon } from 'react-leaflet';
import {LatLngTuple } from 'leaflet';
import 'leaflet/dist/leaflet.css';
import dynamic from "next/dynamic";

const Map = dynamic(() => import("react-leaflet").then((mod) => mod.MapContainer), { ssr: false });
const TileLayerComp = dynamic(() => import("react-leaflet").then((mod) => mod.TileLayer), { ssr: false });
const MarkerComp = dynamic(() => import("react-leaflet").then((mod) => mod.Marker), { ssr: false });
const PopupComp = dynamic(() => import("react-leaflet").then((mod) => mod.Popup), { ssr: false });
const PolylineComp = dynamic(() => import("react-leaflet").then((mod) => mod.Polyline), { ssr: false });

const theme = createTheme({
  typography: {
    fontFamily: 'Montserrat, Times, sans-serif', // Global font family
  },
});




const schema = zod.object({
    TractorId: zod.coerce.string(),
    TractorName: zod.coerce.string(),
    TractorNumber: zod.coerce.string(),
});
export type Values = zod.infer<typeof schema>;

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
  solar_voltage_readings:"Solar Voltage"
}

const label:LabelType={
  rain_guage_readings:"mm",
  battery_voltage_readings:"Voltage",
  atmospheric_tempratrature_readings:"°Celsius",
  atmospheric_pressure_redings:"hPa",
  atmospheric_humidity_readings:"%RH",
  soil_temprature_readings:"°Celsius",
  lux_readings:"w/m²",
  wind_speed_readings:"km/hr",
  soil_moisture_reading_1:"cb",
  soil_moistre_readings_2:"cb",
  soil_humidity_readings:"%RH",
  leaf_wetness_readings:"%RH",
  solar_voltage_readings:"Voltage"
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
}


const range:RangeType={
  rain_guage_readings:[0,2],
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
}

interface farmer {
  farms:farms[]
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
  }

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

  const FarmDetails: React.FC<addTractorProps> = ({farmId, farmName, id}) => {
  const [isPending, setIsPending] = useState<boolean>();
  const [farm,setFarm] = React.useState<farms>()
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




  const toggleExpand = (key: string) => {
    setExpanded((prev) => ({ ...prev, [key]: !prev[key] }));
  };


  const { control, handleSubmit,setValue, formState: { errors } } = useForm<Values>({
    defaultValues: {
      TractorId:'',
      TractorName:'',
      TractorNumber:''

    }, resolver: zodResolver(schema)
  });


  const oneDayData = async (Parameter: string, Range: number[]) => {
    if (!farmId) return;
  
    const endDate = dayjs().format('YYYY/MM/DD');
    const startDate = dayjs().subtract(1, 'day').format('YYYY/MM/DD');
  
    try {
      const oneDayResult = await axios.get<{ result: ReadingData[] }>(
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
  
    const oneWeekData = await axios.get<{ result: ReadingData[] }>(
        `https://fdcserver.escortskubota.com/admin/farmer/readings/?start_date=${startDate}&end_date=${endDate}&farm_id=${farm_id}&parameter=${Parameter}`
    );
    console.log("zzz")
        const filteredOneWeekData = oneWeekData.data.result.filter((item) => {
          if (typeof item.obj.reading === 'object') {
            const leafHumi = item.obj.reading["leaf_humi"];
            
            return (leafHumi <= range[Parameter][1] && leafHumi >= range[Parameter][0]);
        }
        else{
          return (item.obj.reading <=range[Parameter][1] && range[Parameter][0] <= item.obj.reading)
        }
      });
        console.log(filteredOneWeekData)
  
        const Readings = filteredOneWeekData.map((item) => {
          if (typeof item.obj.reading === 'object'){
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
        const ndvi =  await axios.get(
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
        const ndmi =  await axios.get(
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
        const avgNdvi = await axios.get(`https://tonwv78p3g.execute-api.us-west-2.amazonaws.com/test1/fmcc?farmID=${farmId}&farmName=${farmName}&index=NDVI`)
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
        const avgNdmi = await axios.get(`https://tonwv78p3g.execute-api.us-west-2.amazonaws.com/test1/fmcc?farmID=${farmId}&farmName=${farmName}&index=NDMI`)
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

    getNdmi()
    getNdvi()
    getAvgNdvi()
    getAvgNdmi()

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

  
  useEffect(() => {

    console.log(farmId)
    const farmData = async() => {
   {
        try{
          const details = await fetchFarmByID(farmId)
          console.log(details?.data?.farmDetails[0])
          setFarm(details?.data?.farmDetails[0])
          const res = await fetchcropCalender(farmId)
          // console.log(res?.data?.result?.crops[res?.data?.result?.crops.length-1]?.currentStage)
          setCropStage(res?.data?.result?.crops[res?.data?.result?.crops.length-1]?.currentStage|| 'Harvested')
          if(res?.data?.result?.crops[res?.data?.result?.crops.length-1]?.currentStage!=undefined && res?.data?.result?.crops[res?.data?.result?.crops.length-1]?.currentStage!='Harvested'){
            setDivColor(true)
          }
          const latitude = parseFloat(details?.data?.farmDetails[0]?.land_coordinates[0][1]);
          const longitude = parseFloat(details?.data?.farmDetails[0]?.land_coordinates[0][0]);  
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
    setPosition(positions);

    if (positions.length > 0) {
      setCenterPosition(positions[0]);
    }
  }
}, [farm]);

  useEffect(() => {
    // Only set center position when positions array is updated
    console.log(position)
    console.log("Yes sir i am running")
      if (position?.length > 0) {
        console.log("Yes sir i am running inside loop")
        const latestPosition: LatLngTuple = [position[0][0],position[0][1]]; // Get the latest position from the array
        console.log(latestPosition)
        setCenterPosition(latestPosition); // Only update center position if it changes
      }
  }, [position]);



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
  

   return (
    <>
            <ThemeProvider theme={theme}>
              <CssBaseline /> {/* This ensures the default styles are reset */}
                <Box sx={{ padding: 2 }}>
          <Card sx={{ width: '100%', maxWidth: '100%', maxHeight: '100%', overflowY: 'auto', padding: 2 }}>


                              <Card sx={{ padding: 2 }}>

                          <Box sx={{ padding: 2 }}>
                              <Typography sx={{marginBottom:1, fontFamily: 'Montserrat, Times, sans-serif', fontSize:'18px', fontWeight:'bold'}}>Farm Information </Typography>
                              <span style={{backgroundColor: '#FFDDDD', padding:'10px', borderRadius:'5px', color:'#EC2023', fontFamily: 'Montserrat, Times, sans-serif', fontSize:'16px' }}><b>Farm ID : {farmId}</b></span>
                              </Box>  
                          <Box
                            display="flex"
                            justifyContent="space-between"
                            flexDirection={{ xs: 'column', sm: 'row' }}
                            sx={{borderTop: '0.8px solid #C9C2C2'}}
                          >
                            <Box sx={{display: 'flex', justifyContent: 'center', width: '100%', margin:1 }}>
                              <table style={{padding:'16px', backgroundColor: '#E8F3F3', width: '60%', borderRadius:'10px' }}>
                                <tbody>
                                  <tr>
                                    <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}>Farm name :</td>
                                    <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}><b>{farm?.farm_name}</b></td>
                                  </tr>
                                  <tr>
                                    <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}>Farm area :</td>
                                    <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}><b>{farm?.area.toFixed(2)}</b></td>
                                  </tr>
                                  <tr>
                                    <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}>Location :</td>
                                    <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}><b>{location.slice(0, 2).join(', ')}</b></td>
                                  </tr>
                                  {/* <tr>
                                    <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}>Location :</td>
                                    <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}><b>{farmer?.user_location}</b></td>
                                  </tr>
                                  <tr>
                                    <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}>Language :</td>
                                    <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}><b>{farmer?.lang_preference?.trim() || 'English'}</b></td>
                                  </tr> */}
                                </tbody>
                              </table>
                            </Box>

                            <Box sx={{display: 'flex', justifyContent: 'center', width: '100%' , margin:1}}>
                            
                          <Map
                          center={centerPosition} zoom={15} style={{ height: "500px", width: "100%", marginTop:"20px" }}>
                            <TileLayer
                                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                                              url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
                                          />

                                {position?.length > 1 && (
                                    <PolylineComp positions={position} color="blue" weight={3} />
                                )}
                            </Map>

                            </Box>
                          </Box>

                  </Card>

              <Card sx={{ padding: 2 , backgroundColor: divColor ? '#d0f0c0' :'#e4e5f1' }}>

                    <Box sx={{padding:2}}>
                        <Typography><b>Farm ID : {farmId}</b></Typography>
                        </Box>  
                    <Box  display="flex" justifyContent="space-between" flexDirection={{ xs: 'column', sm: 'row' }} sx={{borderRadius: 1, boxShadow: 1, backgroundColor: '#f5f5f5', padding:2}}>
                        
                        
                    <Box sx={{ width: '100%'}}>

                            <Box >
                                <Typography><b>Farm name : </b>{farm?.farm_name}</Typography>
                                <Typography><b>Farm area : </b>{farm?.area.toFixed(2)}</Typography>
                                <Typography><b>Current crop : </b>{farm?.crop_name}</Typography>
                                <Typography><b>Crop variety : </b>{farm?.variety}</Typography>
                                {farm?.sowing_date != null && (
                                <Typography><b>Sowing Date : </b>{dayjs(farm?.sowing_date).format('DD-MM-YYYY')}</Typography>
                            )}
                            </Box>
                    
                    </Box>
                    <Box sx={{ width: '100%' }}>

                    <Box >
                   <Typography>
                      <b>Crop stage: </b>{cropStage !== undefined ? cropStage : "Harvested"}
                    </Typography>

                    <Typography>
                      <b>Days completed: </b>{farm?.sowing_date != null ? dayjs().diff(dayjs(farm.sowing_date), "day") : dayjs().diff(dayjs(farm?.initial_crop_stage_date), "day")} 
                    </Typography>


                                {/* {farm?.sowing_date != null && (
                                <Typography><b>Days completed : </b>{dayjs().diff(dayjs(farm.sowing_date), "day")} days</Typography>
                                )}
                                {farm?.initial_crop_stage_date != null && (
                                <Typography><b>Days completed : </b>{dayjs().diff(dayjs(farm.initial_crop_stage_date), "day")} days</Typography>
                                )} */}
                        
                        {farm?.initial_crop_stage_date != null && (
                            <>
                                <Typography><b>Initial crop stage : </b>{dayjs(farm?.initial_crop_stage_date).format('DD-MM-YYYY')}</Typography>
                                <Typography><b>Initial crop stage Date : </b>{farm?.initial_crop_stage}</Typography>
                                

                            </>
                        )}

                    {/* <Typography><b>Weather station : </b>{farm.farm_id != null && allDevice.includes(farm.farm_id) ? "Yes" : "No"}</Typography>
                    <Typography><b>Weather status : </b>{farm.farm_id != null && active.includes(farm.farm_id) ? "Active" : "Inactive"}</Typography> */}
                            {farm?.harvesting_date != null && (
                                <Typography><b>Harvested Date : </b>{farm?.harvesting_date}</Typography>
                            )}
                        
                    </Box>
                    </Box>
                    </Box>


          </Card>
          
          <Card>
          <Grid display="flex" justifyContent="space-between" flexDirection={{ xs: 'column', sm: 'row' }} >
                    <Grid  sx={{marginTop:1,width: { xs: '100%', lg: '49%' },borderRadius: 1, boxShadow: 5, backgroundColor: 'white'}}>
                      <Grid  sx={{display:'flex', justifyContent:"space-between" , padding:2, }}>
                          <Typography sx={{padding:1}} variant="h5">Vegetation maps</Typography>
                          <Button variant="contained" color='primary' onClick={()=>SetShowNdvi(true)}>View</Button>              
                      </Grid> 
                       <Grid >
                          { showNdvi===true ? ( imageUrlNdvi ? (
                             <Card sx={{overflow:'scroll', height:'40vh'}}>
                               <img src={imageUrlNdvi} alt="Fetched Image" style={{ maxWidth: '100%' }} />\
                             </Card>
                             ) : 
                              (<Box display={'flex'} justifyContent={'center'}>
                                <p><b>Fetching Vegetation maps... </b></p>
                              </Box>)
                          ) : (
                            <></>
                          )}
                        </Grid>
                    </Grid>

                    <Grid sx={{marginTop:1,width: { xs: '100%', lg: '49%' },borderRadius: 1, boxShadow: 5, backgroundColor: 'white'}} >
                    <Grid sx={{display:'flex', justifyContent:"space-between" , padding:2, }} >
                        <Typography sx={{padding:1}} variant="h5">Moisture maps</Typography>
                        <Button variant="contained" color='primary' onClick={()=>SetShowNdmi(true)}>View</Button>              
                    </Grid> 
                    <Grid sx={{ width: '100%'}}>
                        { showNdmi===true ? ( imageUrlNdmi ? (
                          <Card sx={{overflow:'scroll', height:'40vh'}}>
                            <img  src={imageUrlNdmi} alt="Fetched Image" style={{ maxWidth: '100%' }} />
                            </Card>
                        ) : 
                        (<Box display={'flex'} justifyContent={'center'}>
                          <p><b>Fetching Moisture maps...</b> </p>
                        </Box>)
                        ) : (
                            <></>
                        )}
                        </Grid>
                    </Grid>
                 </Grid>

                               {/* average NDMI & NDVI*/}

              <Grid marginTop={2} display="flex" justifyContent="space-between" flexDirection={{ xs: 'column', sm: 'row' }} >
                    <Grid  sx={{marginTop:1,width: { xs: '100%', lg: '49%' },borderRadius: 1, boxShadow: 5, backgroundColor: 'white'}}>
                      <Grid  sx={{display:'flex', justifyContent:"space-between" , padding:2, }}>
                          <Typography sx={{padding:1}} variant="h5">Vegetation (Avg.)</Typography>
                      </Grid> 
                      <div style={{ width: '105%', height: 'auto' }}>
                            <LineChart
                              series={[
                                {
                                  
                                  data: avgNdvi || [], 
                                  color: '#003152',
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
                    

                    <Grid sx={{marginTop:1, width: { xs: '100%', lg: '49%' },borderRadius: 1, boxShadow: 5, backgroundColor: 'white'}} >
                    <Grid sx={{display:'flex', justifyContent:"space-between" , padding:2, }} >
                        <Typography sx={{padding:1}} variant="h5">Moisture (Avg.)</Typography>      
                    </Grid> 
                    <div style={{ width: '105%', height: 'auto' }}>
                          <LineChart
                            series={[
                              {
                                data: avgNdmi || [], 
                                color: '#003152',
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
              </Grid>
                
                 {/*Histogram*/}
              <Grid sx={{display:'flex', justifyContent:'right', margin:2} }>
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

              <Grid  display="flex" justifyContent="space-between" flexDirection={{ xs: 'column', sm: 'row' }} >
                    <Grid  sx={{marginTop:1,width: { xs: '100%', lg: '49%' },borderRadius: 1, boxShadow: 5, backgroundColor: 'white'}}>
                      <Grid  sx={{display:'flex', justifyContent:"space-between" , padding:2, }}>
                          <Typography sx={{padding:1}} variant="h5">Vegetation</Typography>
                      </Grid> 
                      <div style={{ width: '105%', height: 'auto', }}>
                        <BarChart
                          xAxis={[{ scaleType: 'band', data: ['-1.0','-0.9','-0.8','-0.7','-0.6','-0.5','-0.4','-0.3','-0.2','-0.1','0.0','0.1','0.2','0.3','0.4','0.5','0.6','0.7','0.8','0.9','1.0'], label: "NDVI" }]}
                          yAxis={[{ scaleType: 'linear', label:"Frequency"}]}
                          series={[
                            
                            { data: frequencyNdvi,
                              color: '#003152',
                              
            
                            }
                          ]}
                          height={400}
                          
                          />
                      </div>
                    </Grid>

                    <Grid sx={{marginTop:1, width: { xs: '100%', lg: '49%' },borderRadius: 1, boxShadow: 5, backgroundColor: 'white'}} >
                    <Grid sx={{display:'flex', justifyContent:"space-between" , padding:2, }} >
                        <Typography sx={{padding:1}} variant="h5">Moisture</Typography>      
                    </Grid> 
                    <div style={{ width: '105%', height: 'auto',}}>
                        <BarChart
                          xAxis={[{ scaleType: 'band', data: ['-1.0','-0.9','-0.8','-0.7','-0.6','-0.5','-0.4','-0.3','-0.2','-0.1','0.0','0.1','0.2','0.3','0.4','0.5','0.6','0.7','0.8','0.9','1.0'], label: "NDMI" }]}
                          yAxis={[{ scaleType: 'linear', label:"Frequency"}]}
                          series={[
                            { data: frequencyNdmi,
                              color: '#003152',
                            }
                          ]}
                          height={400}
                          />
                      </div>
                    </Grid>
              </Grid>
          </Card>

          <Card sx={{mt:1}}>
          {/* {data?.map((el) => (
              <Grid
                key={el.parameter}
                sx={{
                  padding: 2,
                  marginTop: 1,
                  width: '100%',
                  borderRadius: 1,
                  boxShadow: 5,
                  backgroundColor: 'white',
                }}
              >
                <Typography sx={{ display: 'flex', justifyContent: 'center' }} variant="h5">
                  {el.header}
                </Typography>
  
                <Grid sx={{ display: 'flex', justifyContent: 'end' }}>
                  <Button sx={{ marginRight: '10px' }} onClick={() => oneDayData(el.parameter, el.limit)} variant="outlined">
                    1 Day
                  </Button>
  
                  <Button onClick={() => oneWeekData(el.parameter, farmId, el.limit)} variant="outlined">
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
            ))} */}
{data
        ?.filter((el) => el.reading && el.reading.length > 0)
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
            <Grid container alignItems="center" justifyContent="space-between">
              <Typography variant="h6">{el.header}</Typography>
              <IconButton onClick={() => toggleExpand(el.parameter)}>
                {expanded[el.parameter] ? <ExpandLess /> : <ExpandMore />}
              </IconButton>
            </Grid>

            <Collapse in={expanded[el.parameter]} timeout="auto" unmountOnExit>
              <Grid sx={{ display: 'flex', justifyContent: 'end', marginTop: 1 }}>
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
            </Collapse>
          </Grid>
        ))}


          </Card>

          <Box sx={{ display: 'flex', justifyContent: 'center', marginTop: 2, width: '100%' }}>

            <TableRow>
  <TableCell colSpan={12} sx={{ paddingY: 2 }}>
    <Typography variant="h6" gutterBottom align="center">
      Crop Details
    </Typography>
    <Table
      size="small"
      sx={{
        width: '100%',
        border: '1px solid #ccc',
        borderCollapse: 'collapse',
      }}
    >
      <TableHead>
        <TableRow>
          {[
            'Crop ID',
            'Crop Name',
            'Crop Type',
            'Crop Stage',
            'Sowing Date',
            'Initial Crop Stage Date',
            'Harvesting Date',
            'Yield',
          ].map((header, index) => (
            <TableCell
              key={index}
              sx={{
                border: '1px solid #ccc',
                fontWeight: 'bold',
                backgroundColor: '#f0f0f0',
              }}
            >
              {header}
            </TableCell>
          ))}
        </TableRow>
      </TableHead>
      <TableBody>
        {allCrops[`${farm?.farm_id}`]?.length === 0 ? (
          <TableRow>
            <TableCell colSpan={12} align="center" sx={{ border: '1px solid #ccc' }}>
              No crops available
            </TableCell>
          </TableRow>
        ) : (
          allCrops[`${farm?.farm_id}`]?.map((crop, index) => (
            <TableRow key={index}>
              <TableCell sx={{ border: '1px solid #ccc' }}>{crop?.id}</TableCell>
              <TableCell sx={{ border: '1px solid #ccc' }}>{crop?.crop_name}</TableCell>
              <TableCell sx={{ border: '1px solid #ccc' }}>{crop?.crop_type}</TableCell>
              <TableCell sx={{ border: '1px solid #ccc' }}>{crop?.initial_crop_stage}</TableCell>
              <TableCell sx={{ border: '1px solid #ccc' }}>{dayjs(crop?.sowing_date).format('DD-MM-YYYY')}</TableCell>
              <TableCell sx={{ border: '1px solid #ccc' }}>{crop?.initial_crop_stage_date}</TableCell>
              <TableCell sx={{ border: '1px solid #ccc' }}>{crop?.harvesting_date}</TableCell>
              <TableCell sx={{ border: '1px solid #ccc' }}>{crop?.yield}</TableCell>
            </TableRow>
          ))
        )}
      </TableBody>
    </Table>
  </TableCell>
</TableRow>


            </Box>
          </Card>
        </Box>  
        </ThemeProvider>
        
    </>
  );
  
}

export default FarmDetails;

