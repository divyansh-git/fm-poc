'use client';

import * as React from 'react';
import { useState, useEffect } from 'react';
import Card from '@mui/material/Card';
import { fetchCropById} from '@/lib/apifetch/cropFetch';
import { Box, Grid, Stack, width } from '@mui/system';
import { Button, Divider, FormControl, InputLabel, MenuItem, Select, Table, TableBody, TableCell, TableHead, TableRow, Typography } from '@mui/material';
import { Loader } from '@/components/loader/laoder';
import dayjs, { Dayjs } from 'dayjs';
import { fetchNdviNdmi } from '@/lib/apifetch/report';
import { Controller, useForm } from 'react-hook-form';
import axios from 'axios';
import { BarChart } from '@mui/x-charts/BarChart';
import { DateCalendar, DatePicker, LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { axisClasses, ChartsReferenceLine, LineChart, PiecewiseColorLegend } from '@mui/x-charts';
import { fetchScoutingDataById } from '@/lib/apifetch/scoutingchilli';
import { fetchAllFieldActivity } from '@/lib/apifetch/farmactivitychilli';
import { Avatar, Badge} from '@mui/material';
import { PickersDay, PickersDayProps } from "@mui/x-date-pickers";

type DiseaseData = {
  [key: string]: number; 
};




interface FarmDetailsProps {
    farm_id : number;
  }
interface FarmData {
    id: number;
    farm_id: number;
    farm_name: string;
    farmer_id: number;
    crop_name: string;
    age_of_crop:number;
    variety:string;
    sowing_date:string;
    plantation_date:string;
    pruning_date:string;
    number_of_rows:number;
    number_of_plants:number;
    row_spacing:number;
    plant_spacing:number;
    createdAt   : string;
  }

  interface ScoutingData {
    farm_id: number;
    crop_name: string;
    farm_name:string;
    crop_stage:string;
    record_count:number;
    date:string;
    formatted_date: string;
  }

  interface FieldActivityData {
    farm_id: number;
    crop_name: string;
    farm_name:string;
    activity:string;
    formatted_date: string;
    activity_date:string;
    sub_activity:string;
    implement:string;
    count:string;
    machinery_cost:string;
    fuel_electricity_cost:string;
    labour_cost:string;
    depth_of_operation:string;
    bed_preparation:string;
    sowing_method:string;
    seed_quantity:string;
    chemical_name:string;
    brand_name:string;
    chemical_quantity:string;
    water_used:string;
    method_of_application:string;
    seedling_number:string;
    irrigation_hours:string;
    emmiter_numbers:string;
    flow_rate:string;
    sprayer_type:string;
    accessories_cost:string;
    quantity_harvested:string;
    material_cost:string;
    incidents:string;
    storage_cost:string;
    methodology:string;
    manuring_type:string;
    fertiliser_type:string;
    growth_regulator:string;
    nutrient:string;
    scions_number: string,
    rootstocks_number: string
  }
  
  

  const FarmReport: React.FC<FarmDetailsProps> = ({ farm_id }) => {


    const [loading, setLoading] = useState<boolean>(false); 
    const [farms, setFarms] = useState<FarmData[]>([]);
    const [fieldActivity, setFieldActivity] = useState<FieldActivityData[]>([]);
    const [scoutingData, setScoutingData] = useState<ScoutingData[]>([]);
    const [crop, setCrop] = useState<String>()
    const [row, setRow] = useState<number>()
    const [plant, setPlant] = useState<number>()
    const [area, setArea] = useState<number>()
    const [location, setLocation] = useState<string[]>([])
    const [showNdvi, SetShowNdvi] = useState<boolean>(false);
    const [showNdmi, SetShowNdmi] = useState<boolean>(false);
    const [imageUrlNdvi, setimageUrlNdvi] = useState<string | undefined>(undefined);
    const [imageUrlNdmi, setimageUrlNdmi] = useState<string | undefined>(undefined);
    const [date, setDate] = useState<Dayjs | null>(dayjs());
    const [binsNdvi, setBinsNdvi] = useState<number[]>();
    const [frequencyNdvi, setFrequencyNdvi] = useState<number[]>([]);
    const [binsNdmi, setBinsNdmi] = useState<number[]>();
    const [frequencyNdmi, setFrequencyNdmi] = useState<number[]>([]);
    const [dateNdmi, setDateNdmi] = useState<number[]>();
    const [avgNdmi, setAvgNdmi] = useState<number[]>([]);
    const [dateNdvi, setDateNdvi] = useState<number[]>();
    const [avgNdvi, setAvgNdvi] = useState<number[]>([]);
    const [diseaseDataArray, setDiseaseDataArray] = useState<DiseaseData[]>([]);

    const colors = ['#003152', '#006182', '#0099b8', '#00b8f4', '#1be8ff', '#3dffff', '#64ffb3', '#9bff66', '#d1ff33', '#f7f728', '#ffb800', '#ff8000', '#ff4500', '#ff0800', '#e20000', '#b40000', '#800000', '#500000', '#2c0000', '#0a0000', '#003152'];

const MyBarChartComponent = () => {
  const seriesData = frequencyNdvi.map((data, index) => ({
    data: [data],
    color: colors[index % colors.length], // Assign a color per bar
  }));
}


      useEffect(()=>{
        const farmName = farms[0]?.farm_name || "Unknown"; 
        const farmid = farm_id;

        const getFieldActivityData = async () => {
          setLoading(true);
          try {
            const response = await fetchAllFieldActivity();
            console.log(response);
            
            const removeNullValues = (obj: FieldActivityData): FieldActivityData => {
              
              const cleanedObject: FieldActivityData = Object.fromEntries(
                Object.entries(obj).filter(([key, value]) => value !== null && value !== undefined)
              ) as FieldActivityData;

              return cleanedObject;
            };
            
            
            
            const fieldActivityArray:FieldActivityData[]  = [];
            if (response?.success) {
              for(var i =0 ; i < response.farmActivity.length;i++){
                  if(response.farmActivity[i].farm_id==farmid){
                    const cleanedFarmActivity = removeNullValues(response.farmActivity[i]);
                    console.log(cleanedFarmActivity)
                    fieldActivityArray.push(cleanedFarmActivity)
                  }
              }
              console.log(fieldActivityArray)
              setFieldActivity(fieldActivityArray)

            } else {
              setFieldActivity([]);
            }
          } catch (error) {
            console.error('Error fetching faild activity data:', error);
            setFieldActivity([]);
          } finally {
            setLoading(false);
          }
        };

        const getFarmData = async() =>{
            setLoading(true);
            
            
            try{
                const landData = await axios.get(`https://fdcserver.escortskubota.com/admin/farmer/farmNoWS/${farm_id}`, {
                  headers: {
                    'Authorization': `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJlbWFpbCI6ImRpdnlhbnNoLnJhc3RvZ2lAZXNjb3J0c2t1Ym90YS5jb20iLCJkZXBhcnRtZW50IjoiQUdSTyIsImlhdCI6MTcyNDE0MDM2Mn0.P_-Bf1xse3zm6UL6HjQgj1bWVzAVETB4MqSJB7EJcis`
                  }
                })
                const response = await fetchCropById(farmid);
                console.log(response)
                if(response?.success && landData.data.success){
                  setLoading(false)
                  setCrop(response?.crop[0]?.crop_name)
                  setRow(response?.crop[0]?.row_spacing/10)
                  setPlant(response?.crop[0]?.plant_spacing/10)
                  setFarms(response?.crop)
                  setArea(landData.data.farmDetails.area)
                  const latitude = landData.data.farmDetails.land_coordinates[0][1];
                  const longitude =landData.data.farmDetails.land_coordinates[0][0];
                  
                  const location = await getLocationFromCoordinates(latitude, longitude);
                  const locationArray = location.split(",")
                  setLocation(locationArray)
                      
                }
           }
           catch(err){
            console.log("load to failed data")
           }
        }  

        const getScoutingData = async() =>{
          const crop_id = farm_id;
          try{
            const scoutingData = await fetchScoutingDataById(crop_id);
            console.log(scoutingData)
            console.log(scoutingData?.data.length)
            
            if(scoutingData?.success){
              setScoutingData(scoutingData?.data)
              console.log(scoutingData?.data)
            }
            
            const diseaseDataArray: DiseaseData[] = [];

            for (let i = 0; i < scoutingData?.data.length; i++) {
              const diseaseDataObject: Record<string, number> = {};
              const counts: Record<string, number> = {};
              const diseaseData = scoutingData?.data[i].disease || "";
              const severityData = scoutingData?.data[i].severity || "";
            
              const diseaseArray = diseaseData
                .replace(/[{}"]/g, "")
                .split(",")
                .map((d: string) => d.trim());
            
              const severityArray = severityData
                .replace(/[{}"]/g, "")
                .split(",")
                .map((d: string) => d.trim() === "" ? 0 : Number(d.trim()));
            
              for (let j = 0; j < diseaseArray.length; j++) {
                const disease = diseaseArray[j];
                const severity = severityArray[j];
            
                if (diseaseDataObject[disease] !== undefined) {
                  diseaseDataObject[disease] += severity;
                  counts[disease] += 1;
                } else {
                  diseaseDataObject[disease] = severity;
                  counts[disease] = 1;
                }
              }
    
              for (const key in diseaseDataObject) {
                diseaseDataObject[key] = diseaseDataObject[key] / counts[key];
              }
            
              diseaseDataArray.push(diseaseDataObject);
            }
            
            setDiseaseDataArray(diseaseDataArray);
          }
          catch(err){
            console.log("load to failed data")
           }
        }
        
        const getNdvi = async() =>{
          try{
            const ndvi =  await axios.get(
              `https://tonwv78p3g.execute-api.us-west-2.amazonaws.com/test1/report/${farm_id}/ndvi`,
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
              `https://tonwv78p3g.execute-api.us-west-2.amazonaws.com/test1/report/${farm_id}/ndmi`,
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
            const avgNdvi = await axios.get(`https://tonwv78p3g.execute-api.us-west-2.amazonaws.com/test1/fmcc?farmID=${farm_id}&farmName=${farmName}&index=NDVI`)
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
            const avgNdmi = await axios.get(`https://tonwv78p3g.execute-api.us-west-2.amazonaws.com/test1/fmcc?farmID=${farm_id}&farmName=${farmName}&index=NDMI`)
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

        
        getFieldActivityData();
        getFarmData()
        // getNdmi()
        // getNdvi()
        // getAvgNdvi()
        // getAvgNdmi()
        getScoutingData()
        
      },[])

      // useEffect(() => {
      //     const farmid = farm_id;
      //     const farmName = farms[0]?.farm_name || "Unknown"; 
      //     const selectedDate = date?.format('YYYY-MM-DD')
      //     console.log(farmName);
      //   const getHistogramNdvi = async () => {
      //     if (!farms.length) return;
      //     try {
      //       const histogramNdvi = await axios.get(
      //         `https://tonwv78p3g.execute-api.us-west-2.amazonaws.com/test1/histogram?farmID=${farmid}&farmName=${farmName}&index=NDVI&date=${selectedDate}`
      //       );
      //       console.log(histogramNdvi);
      //       if(histogramNdvi.data.histogram){
      //         console.log(histogramNdvi.data.histogram)
      //           setFrequencyNdvi(histogramNdvi.data.histogram)
      //           setBinsNdvi(histogramNdvi.data.bins)
      //       }
      //     } catch (error) {
      //       console.error("Error fetching histogram NDVI:", error);
      //     }
          
      //   };

      //   const getHistogramNdmi = async () => {
      //     if (!farms.length) return;
      //     try {
      //       const histogramNdmi = await axios.get(
      //         `https://tonwv78p3g.execute-api.us-west-2.amazonaws.com/test1/histogram?farmID=${farmid}&farmName=${farmName}&index=NDMI&date=${selectedDate}`
      //       );
      //       console.log(histogramNdmi);
      //       if(histogramNdmi.data.histogram){
      //         setFrequencyNdmi(histogramNdmi.data.histogram)
      //         setBinsNdmi(histogramNdmi.data.bins)
      //     }
      //     } catch (error) {
      //       console.error("Error fetching histogram NDMI:", error);
      //     }
      //   };


      //   getHistogramNdvi();
      //   getHistogramNdmi();
      // }, [date]); 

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
      

  //     const renderDayWithBadge = (
  //   day: Dayjs,
  //   selectedDates: Dayjs[] | null,
  //   props: PickersDayProps<Dayjs>
  // ) => {
  //   const isSpecialDate = (dateNdvi || []).some((targetDate) =>
  //     day.isSame(targetDate, "date")
  //   );

  //   return (
  //     <Badge
  //       badgeContent={isSpecialDate ? "" : null}
  //       color="success"
  //       overlap="circular"
  //       sx={{
  //         "& .MuiBadge-badge": {
  //           fontSize: "0.6rem", 
  //           height: "10px",
  //           minWidth: "10px", 
  //           padding: "0", 
  //           backgroundColor: "#4FC978",
  //         },
  //       }}
  //     >
  //       <PickersDay {...props} />
  //     </Badge>
  //   );
  // };

      return (
        <>
              {/* Crop Details */}
              <Card sx={{ padding: 2 }}>
                <Box sx={{padding:2}}>
                          <Typography variant="h5">Crop Details </Typography>
                          <Typography><b>Farm ID : {farm_id}</b></Typography>
                          </Box>  
                      <Box  display="flex" justifyContent="space-between" flexDirection={{ xs: 'column', sm: 'row' }} sx={{borderRadius: 1, boxShadow: 1, backgroundColor: '#f5f5f5', padding:2}}>
                          
                          
                    <Box sx={{ width: '100%'}}>
                    {farms.length > 0 ? (
                        farms.map((farm) => (
                        <Box key={farm.id}>
                            <Typography><b>Farm name : </b>{farm.farm_name}</Typography>
                            <Typography><b>Crop name : </b>{farm.crop_name}</Typography>
                            <Typography><b>Farm area : </b>{Number(area?.toFixed(3))} acres</Typography>
                            {crop==='Chilli'&& farm.sowing_date !== null &&<Typography><b>Sowing date : </b>{dayjs(farm.sowing_date).format('DD/MM/YYYY')}</Typography>}
                            {crop==='Chilli'&& farm.plantation_date !== null && <Typography><b>Plantation date : </b>{dayjs(farm.plantation_date).format('DD/MM/YYYY')}</Typography>}
                            {crop==='Grape'&& farm.pruning_date !== null &&<Typography><b>Pruning date : </b>{dayjs(farm.pruning_date).format('DD/MM/YYYY')}</Typography>}
                            <Typography><b>Variety : </b>{farm.variety}</Typography>
                            <Typography><b>Crop registered date : </b>{dayjs(farm.createdAt).format('DD/MM/YYYY')}</Typography>
                        </Box>
                        ))
                    ) : (
                        <Typography>No farm data available.</Typography>
                    )}
                    </Box>
                    <Box sx={{ width: '100%' }}>
                    {farms.length > 0 ? (
                        farms.map((farm) => (
                        <Box key={farm.id} >
                            {crop==='Grape'&&<Typography><b>Age of Crop : </b>{farm.age_of_crop} years</Typography>}
                            <Typography><b>Spacing (R*P) : </b>{row}cm * {plant}cm</Typography>
                            <Typography><b>Plant polulation : </b>{farm.number_of_plants}</Typography>
                            <Typography><b>Number of rows : </b>{farm.number_of_rows}</Typography>
                            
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

                {/* NDMI and NDVI image */}
               
             {/* <Grid display="flex" justifyContent="space-between" flexDirection={{ xs: 'column', sm: 'row' }} >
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
                 </Grid> */}

             
              <Grid>

              
              {/* average NDMI & NDVI*/}

              {/* <Grid marginTop={2} display="flex" justifyContent="space-between" flexDirection={{ xs: 'column', sm: 'row' }} >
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
              </Grid> */}
                
                 {/*Histogram*/}
              {/* <Grid sx={{display:'flex', justifyContent:'right', margin:2} }>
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
              </Grid> */}
{/* 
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
              </Grid> */}

            </Grid>
            <Box >
              <Card sx={{overflow:'scroll', height:'40vh'}}>
                <Divider />
                <Table stickyHeader>
                {!fieldActivity.length?<caption>Field activity has not been done yet.</caption>:<></>}
                  <TableHead sx={{ position: 'sticky', top: 0}}>
                  <TableRow>
                      <TableCell sx={{fontWeight:'bold', color: '#000000 !important'}}  align="center" colSpan={4}>Farm Activity Details</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{color: '#000000 !important'}}>Date</TableCell>
                      <TableCell sx={{color: '#000000 !important'}}>Activity</TableCell>
                      <TableCell sx={{color: '#000000 !important'}}>Sub Activity</TableCell>
                      <TableCell sx={{color: '#000000 !important'}}>Details</TableCell>

                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {fieldActivity && fieldActivity
                      .sort((a, b) => dayjs(a.activity_date).isBefore(dayjs(b.activity_date)) ? -1 : 1)
                      .map((farm) => {
                        console.log(farm);
                        const excludedKeys = [
                          'farm_id', 'activity_date', 'formatted_date', 'activity', 'farm_name', 'crop_name', 'sub_activity','date'
                        ];

                        const farmDetails = Object.entries(farm)
                          .filter(([key, value]) => !excludedKeys.includes(key))
                          .map(([key, value]) => {
                            const formattedKey = key.replace(/_/g, ' ').replace(/\b\w/g, (char) => char.toUpperCase());
                            return `${formattedKey} (${value})`;
                          })
                          .join(', ');

                        return (
                          <TableRow key={farm.farm_id}>
                            <TableCell>{dayjs(farm.formatted_date).format("DD/MM/YYYY")}</TableCell>
                            <TableCell>{farm.activity}</TableCell>
                            {farm.sub_activity ? (
                              <TableCell>{farm.sub_activity}</TableCell>
                            ) : (
                              <TableCell>N/A</TableCell>
                            )}
                            <TableCell>{farmDetails}</TableCell>
                          </TableRow>
                        );
                      })}
                  </TableBody>

                </Table>
              </Card>
            </Box>

            <Box>
            <Card sx={{overflow:'scroll', height:'40vh'}}>
              <Divider />
              <Table stickyHeader>
              {!scoutingData.length?<caption>Scouting has not been done yet.</caption>:<></>}
                <TableHead sx={{ position: 'sticky', top: 0}}>
                <TableRow>
                    <TableCell sx={{fontWeight:'bold', color: '#000000 !important'}}  align="center" colSpan={5}>Farm Scouting Details</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell sx={{color: '#000000 !important'}}>Date</TableCell>
                    <TableCell sx={{color: '#000000 !important'}}>Crop Stage</TableCell>
                    <TableCell sx={{color: '#000000 !important'}}>Count</TableCell>
                    <TableCell sx={{color: '#000000 !important'}}>Disease (Severity)</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
              {scoutingData.map((farm, index) => {
                const diseaseObject = diseaseDataArray[index]; 
                const diseases = diseaseObject
                  ? Object.entries(diseaseObject)
                      .map(([disease, severity]) => `${disease} (${severity.toFixed(0)}%)`)
                      .join(", ")
                  : "No Data";

                return (
                  <TableRow key={farm.farm_id}>
                    <TableCell>{dayjs(farm.date).format("DD/MM/YYYY")}</TableCell>
                    <TableCell>{farm.crop_stage}</TableCell>
                    <TableCell>{farm.record_count}</TableCell>
                    <TableCell>{diseases}</TableCell>
                  </TableRow>
                );
              })}
            </TableBody>

              </Table>
            </Card>
          </Box>

          
        </>
      );
}

export default FarmReport;
