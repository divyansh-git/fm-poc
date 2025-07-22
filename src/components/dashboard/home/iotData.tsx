'use client';

import * as React from 'react';
import { useState, useEffect } from 'react';
import Card from '@mui/material/Card';
import { fetchCropById } from '@/lib/apifetch/cropFetch';
import { Box, Grid, Stack, width } from '@mui/system';
import { Button, Typography } from '@mui/material';
import { Loader } from '@/components/loader/laoder';
import dayjs, { Dayjs } from 'dayjs';
import { fetchAllIoTData } from '@/lib/apifetch/fetchIoTData';
import { LineChart } from '@mui/x-charts/LineChart';
import { axisClasses, BarChart } from '@mui/x-charts';
import axios from 'axios';
import zoomPlugin from "chartjs-plugin-zoom";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  TimeScale
} from "chart.js";

import { Line } from "react-chartjs-2";
import apiClient from '@/lib/auth/apiClient';


ChartJS.register(
  zoomPlugin,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  TimeScale
);

interface FarmDetailsProps {
  farm_id: number;
}

type DataItem = {
  reading: number | {[key:string]:number};
  timestamp: string;
}

type ReadingData = {
    obj: {
      reading: number | {[key:string]:number};
      timestamp?: string;
    };
  };

  type OneDayReadingData = {
    [key:string]:
     [{
      reading: number | {[key:string]:number};
      timestamp?: string;
     }
    ]
  }

interface FarmData {
  id: number;
  farm_id: number;
  farm_name: string;
  farmer_id: number;
  crop_name: string;
  age_of_crop: number;
  variety: string;
  sowing_date: string;
  plantation_date: string;
  pruning_date: string;
  number_of_rows: number;
  number_of_plants: number;
  row_spacing: number;
  plant_spacing: number;
  createdAt: string;
}

interface ApiResponse {
    [key: string]: Array<Object>; // Allows any key with array values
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
const parameter_list=[
    "rain_guage_readings","atmospheric_tempratrature_readings","atmospheric_pressure_redings","atmospheric_humidity_readings","soil_temprature_readings","lux_readings","wind_speed_readings","soil_moisture_reading_1","soil_moistre_readings_2","soil_humidity_readings","leaf_wetness_readings","solar_voltage_readings","battery_voltage_readings"
]


const IoTData: React.FC<FarmDetailsProps> = ({ farm_id }) => {
  const [loading, setLoading] = useState<boolean>(false);
  const [farms, setFarms] = useState<FarmData[]>([]);
  const [crop, setCrop] = useState<string>();
  const [row, setRow] = useState<number>();
  const [plant, setPlant] = useState<number>();
  const [area, setArea] = useState<number>()
    const [location, setLocation] = useState<string[]>([])
    const [data,setData] = React.useState<dataType[]>()
  const [reading, setReading]= useState<ApiResponse>({})
  const [rainData, setRainData] = useState<number[]>([]);
  const [rainTimestamp, setRainTimestamp] = useState<string[]>([]);
  const [xDomain, setXDomain] = useState<string[]>([]);


  const oneWeekData  = async(Parameter:string,farm_id: number,Range:number[]) =>{
    const endDate = dayjs().format('YYYY/MM/DD');
    const startDate = dayjs().subtract(7, 'days').format('YYYY/MM/DD');
    console.log("222")

    const oneWeekData = await apiClient.get<{ result: ReadingData[] }>(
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

async function getLocationFromCoordinates(
  lat: number,
  lng: number
): Promise<string> {
  const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}`;
  try {
      const response = await fetch(url);
      if (!response.ok) {
          throw new Error(`Error with the request: ${response.statusText}`);
      }
      const data: {
          display_name: string;
      } = await response.json();

      if (data && data.display_name) {
          return data.display_name;
      } else {
          return 'Location not found';
      }
  } catch (error) {
      console.error(error);
      return 'Error fetching location';
  }
}

const getFarmData = async () => {
    setLoading(true);
    const token = localStorage.getItem('authToken');
    try {
      const response = await fetchCropById(farm_id);
      if (response?.success) {
        setCrop(response?.crop[0]?.crop_name);
        setRow(response?.crop[0]?.row_spacing / 10);
        setPlant(response?.crop[0]?.plant_spacing / 10);
        setFarms(response?.crop);
        const res = await apiClient.get<{ readings: OneDayReadingData }>(`https://fdcserver.escortskubota.com/admin/farmer/farm/${farm_id}`, {
          headers: {
             Authorization: `Bearer ${token}` 
          }
        })
        console.log(res.data.readings)
        setReading(res.data.readings)
        const landData = await apiClient.get(`https://fdcserver.escortskubota.com/admin/farmer/farmNoWS/${farm_id}`, {
          headers: {
             Authorization: `Bearer ${token}` 
          }
        })
                  setArea(landData.data.farmDetails.area)
                  const latitude = landData.data.farmDetails.land_coordinates[0][1];
                  const longitude =landData.data.farmDetails.land_coordinates[0][0];
                  
                  const location = await getLocationFromCoordinates(latitude, longitude);
                  const locationArray =   location.split(",")
                  setLocation(locationArray)
      }
     
  } catch (err) {
      console.log("Failed to load data");
     
  }
};         

const oneDayData = async (Parameter: string, Range: number[]) => {
  if (!farm_id) return;

  const endDate = dayjs().format('YYYY/MM/DD');
  const startDate = dayjs().subtract(1, 'day').format('YYYY/MM/DD');

  try {
    const oneDayResult = await apiClient.get<{ result: ReadingData[] }>(
      `https://fdcserver.escortskubota.com/admin/farmer/readings/?start_date=${startDate}&end_date=${endDate}&farm_id=${farm_id}&parameter=${Parameter}`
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


useEffect(() => {
  const fetchData = async () => {
    setLoading(true);
    let data:dataType[]=[];
    console.log("aaa")
    const endDate = dayjs().format('YYYY/MM/DD');
    const startDate = dayjs().subtract(7, 'days').format('YYYY/MM/DD');
    let filteredData: ReadingData[] = [];
    let Readings: number[] = [];
    for (let el of parameter_list) {
        let tempObj: dataType = {} as dataType;
      const oneWeekData = await apiClient.get<{ result: ReadingData[] }>(
        `https://fdcserver.escortskubota.com/admin/farmer/readings/?start_date=${startDate}&end_date=${endDate}&farm_id=${farm_id}&parameter=${el}`
      );
      console.log(`https://fdcserver.escortskubota.com/admin/farmer/readings/?start_date=${startDate}&end_date=${endDate}&farm_id=${farm_id}&parameter=${el}`)
      console.log(oneWeekData)
      let Range=range
      console.log("bbb")
      console.log(range[el][1])
        filteredData = oneWeekData.data.result.filter((item) => {
          if (typeof item.obj.reading === 'object') {
            const leafHumi = item.obj.reading["leaf_humi"];
            
            return leafHumi <= Range[el][1] && leafHumi >= Range[el][0];
        }
        else{
          return (item.obj.reading <=range[el][1] && range[el][0] <= item.obj.reading)
        }
      });
        Readings = filteredData.map((item) => {
          if (typeof item.obj.reading === 'object'){
            const leafHumi = item.obj.reading["leaf_humi"];
            return leafHumi;
          }
          else{
            return item.obj.reading
          }
       });
        const Timestamps = filteredData.map((item) => {
        const formattedTime = dayjs(item.obj.timestamp).format('HH:mm');
        const formattedDate = dayjs(item.obj.timestamp).format('DD MMM');
        return `${formattedTime}, ${formattedDate}`;
        });
  
     if(el==="rain_guage_readings"){
        setRainData(Readings)
        setRainTimestamp(Timestamps)
     }
     else{
      Object.assign(tempObj, { ['parameter']: el});
      Object.assign(tempObj, { ['reading']:  Readings});
      Object.assign(tempObj, { ['timestamp']:  Timestamps});
      Object.assign(tempObj, { ['limit']: range[el] });
      Object.assign(tempObj, { ['header']: headers[el] });
      Object.assign(tempObj, { ['label']: label[el] });
      Object.assign(tempObj, { color: color[el] });
      data.push(tempObj);
     }
    }
    
    console.log(data);
    setData(data)
    setLoading(false);
    
  };
  getFarmData();
  fetchData();
}, [])




  return (
    <>
      {/* Crop Details */}
      <Card sx={{ padding: 2 }}>
        <Box sx={{ padding: 2 }}>
          <Typography variant="h5">Crop Details</Typography>
          <Typography>
            <b>Farm ID : {farm_id}</b>
          </Typography>
        </Box>
        <Box
          display="flex"
          justifyContent="space-between"
          flexDirection={{ xs: 'column', sm: 'row' }}
          sx={{ borderRadius: 1, boxShadow: 1, backgroundColor: '#f5f5f5', padding: 2 }}
        >
          <Box sx={{ width: '100%' }}>
            {farms.length > 0 ? (
              farms.map((farm) => (
                <Box key={farm.id}>
                  <Typography><b>Farm name : </b>{farm.farm_name}</Typography>
                  <Typography>
                    <b>Crop name : </b>
                    {farm.crop_name}
                  </Typography>
                  <Typography><b>Farm area : </b>{Number(area?.toFixed(3))} acres</Typography>
                  {crop==='Chilli'&& farm.sowing_date !== null &&<Typography><b>Sowing date : </b>{dayjs(farm.sowing_date).format('DD/MM/YYYY')}</Typography>}
                  {crop==='Chilli'&& farm.plantation_date !== null && <Typography><b>Plantation date : </b>{dayjs(farm.plantation_date).format('DD/MM/YYYY')}</Typography>}
                  {crop==='Grape'&& farm.pruning_date !== null &&<Typography><b>Pruning date : </b>{dayjs(farm.pruning_date).format('DD/MM/YYYY')}</Typography>}
                  <Typography>
                    <b>Variety : </b>
                    {farm.variety}
                  </Typography>
                  <Typography>
                    <b>Crop registered date : </b>
                    {dayjs(farm.createdAt).format('DD/MM/YYYY')}
                  </Typography>
                </Box>
              ))
            ) : (
              <Typography>No farm data available.</Typography>
            )}
          </Box>
          <Box sx={{ width: '100%' }}>
            {farms.length > 0 ? (
              farms.map((farm) => (
                <Box key={farm.id}>
                  {crop === 'Grape' && (
                    <Typography>
                      <b>Age of Crop : </b>
                      {farm.age_of_crop} years
                    </Typography>
                  )}
                  <Typography>
                    <b>Spacing (R*P) : </b>
                    {row}cm * {plant}cm
                  </Typography>
                  <Typography>
                    <b>Plant population : </b>
                    {farm.number_of_plants}
                  </Typography>
                  <Typography>
                    <b>Number of rows : </b>
                    {farm.number_of_rows}
                  </Typography>
                  
                  <Typography><b>Location : </b>{location.slice(0, 2).join(', ')}</Typography>
                  <Typography>{location.slice(2, -1).join(', ')}</Typography>
                </Box>
              ))
            ) : (
              <Typography>No farm data available.</Typography>
            )}
          </Box>
        </Box>
        {loading && <Loader />}
      </Card>

      

      {
        data?.map(el=>{
            return(
                <Grid sx={{ padding:2,marginTop: 1, width: '100%', borderRadius: 1, boxShadow: 5, backgroundColor: 'white' }}>
                  <Typography sx={{ display: 'flex', justifyContent: 'center' }} variant="h5">
                    {`${el.header}`}
                  </Typography>

                <Grid sx={{display:'flex', justifyContent:'end'}}>
                  <Button sx={{marginRight:"10px"}} onClick={() => oneDayData(el.parameter,el.limit)} variant="outlined">
                    {'1 Day'}
                  </Button>
        
                  <Button onClick={() => oneWeekData(el.parameter,farm_id,el.limit)} variant="outlined">
                    {'1 Week'}
                  </Button>
                </Grid>
        
                <div style={{margin: '5px', width: '100%', height: 'auto' }}>
                  <LineChart
                    series={[
                      {
                        data: el.reading || [],
                        color: el.color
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
                        label: `${el.label}`,
                      },
                    ]}
                    margin={ {bottom: 122} }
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
            )
        })
      }
      <Grid  sx={{marginTop:1,width: { xs: '100%', lg: '100%' },borderRadius: 1, boxShadow: 5, backgroundColor: 'white'}}>
                      <Grid  sx={{display:'flex', justifyContent:"space-between" , padding:2, }}>
                          <Typography sx={{padding:1, display: 'flex', justifyContent: 'center'}} variant="h5">Precipitation</Typography>
                      </Grid> 
                      <div style={{ width: '100%', height: 'auto', }}>
                        <BarChart
                          xAxis={[{ scaleType: 'band', data: rainTimestamp, label: "Timestamp" ,labelStyle: {
                            transform: 'translateY(80px)',
                          },
                          tickLabelStyle: {
                            transform: 'rotate(-90deg) translate(-66px)',
                          },
                        }]}
                          yAxis={[{ scaleType: 'linear', label:"mm"}]}
                          series={[
                            
                            { data: rainData,
                              color: 'Blue',
                              
                              
                            }
                          ]}
                          margin={ {bottom: 122} }
                    sx={
                     {
                            [`.${axisClasses.left} .${axisClasses.label}`]: {
                              transform: 'translateX(-9px)',
                            },
                          
                          }
                      
                    }
                          height={400}
                          
                          />
                      </div>
                    </Grid>
    </>
  );
};

export default IoTData;
