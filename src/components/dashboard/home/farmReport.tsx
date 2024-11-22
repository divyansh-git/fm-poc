'use client';

import * as React from 'react';
import { useState, useEffect } from 'react';
import Card from '@mui/material/Card';
import { fetchCropById} from '@/lib/apifetch/cropFetch';
import { Box, Grid, Stack, width } from '@mui/system';
import { Button, FormControl, InputLabel, MenuItem, Select, Typography } from '@mui/material';
import { Loader } from '@/components/loader/laoder';
import dayjs, { Dayjs } from 'dayjs';
import { fetchNdviNdmi } from '@/lib/apifetch/report';
import { Controller, useForm } from 'react-hook-form';
import axios from 'axios';
import { BarChart } from '@mui/x-charts/BarChart';
import { DateCalendar, DatePicker, LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { axisClasses, ChartsReferenceLine, LineChart, PiecewiseColorLegend } from '@mui/x-charts';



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

  const FarmReport: React.FC<FarmDetailsProps> = ({ farm_id }) => {


    const [loading, setLoading] = useState<boolean>(false); 
    const [farms, setFarms] = useState<FarmData[]>([]);
    const [crop, setCrop] = useState<String>()
    const [row, setRow] = useState<number>()
    const [plant, setPlant] = useState<number>()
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

    const [fixMargin, setFixMargin] = React.useState(true);
  const [fixLabel, setFixLabel] = React.useState(true);

      useEffect(()=>{
        const farmName = farms[0]?.farm_name || "Unknown"; 
        const getFarmData = async() =>{
            setLoading(true);
            const farmid = farm_id;
            
            
            try{
              const response = await fetchCropById(farmid);
              console.log(response)
              if(response?.success){
                  setLoading(false)
                  setCrop(response?.crop[0]?.crop_name)
                  setRow(response?.crop[0]?.row_spacing/10)
                  setPlant(response?.crop[0]?.plant_spacing/10)
                  setFarms(response?.crop)
                }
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


        getFarmData()
        getNdmi()
        getNdvi()
        getAvgNdvi()
        getAvgNdmi()
        
      },[])

      useEffect(() => {
          const farmid = farm_id;
          const farmName = farms[0]?.farm_name || "Unknown"; 
          const selectedDate = date?.format('YYYY-MM-DD')
          console.log(farmName);
        const getHistogramNdvi = async () => {
          if (!farms.length) return;
          try {
            const histogramNdvi = await axios.get(
              `https://tonwv78p3g.execute-api.us-west-2.amazonaws.com/test1/histogram?farmID=${farmid}&farmName=${farmName}&index=NDVI&date=${selectedDate}`
            );
            console.log(histogramNdvi);
            if(histogramNdvi.data.histogram){
                setFrequencyNdvi(histogramNdvi.data.histogram)
                setBinsNdvi(histogramNdvi.data.bins)
            }
          } catch (error) {
            console.error("Error fetching histogram NDVI:", error);
          }
          
        };

        const getHistogramNdmi = async () => {
          if (!farms.length) return;
          try {
            const histogramNdmi = await axios.get(
              `https://tonwv78p3g.execute-api.us-west-2.amazonaws.com/test1/histogram?farmID=${farmid}&farmName=${farmName}&index=NDMI&date=${selectedDate}`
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
                            <Typography><b>Crop name : </b>{farm.crop_name}</Typography>
                            {crop==='Chilli'&&<Typography><b>Sowing date : </b>{dayjs(farm.sowing_date).format('DD-MM-YYYY')}</Typography>}
                            {crop==='Chilli'&&<Typography><b>Plantation date : </b>{dayjs(farm.plantation_date).format('DD-MM-YYYY')}</Typography>}
                            {crop==='Grape'&&<Typography><b>Pruning date : </b>{dayjs(farm.pruning_date).format('DD-MM-YYYY')}</Typography>}
                            <Typography><b>Variety : </b>{farm.variety}</Typography>
                            <Typography><b>Crop registered date : </b>{dayjs(farm.createdAt).format('DD-MM-YYYY')}</Typography>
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
               
                <Grid display="flex" justifyContent="space-between" flexDirection={{ xs: 'column', sm: 'row' }} >
                    <Grid  sx={{marginTop:1,width: { xs: '100%', lg: '49%' },borderRadius: 1, boxShadow: 5, backgroundColor: 'white'}}>
                      <Grid  sx={{display:'flex', justifyContent:"space-between" , padding:2, }}>
                          <Typography sx={{padding:1}} variant="h5">NDVI</Typography>
                          <Button variant="contained" color='primary' onClick={()=>SetShowNdvi(true)}>View</Button>              
                      </Grid> 
                       <Grid >
                          { showNdvi===true ? ( imageUrlNdvi ? (
                             <Card sx={{overflow:'scroll', height:'40vh'}}>
                               <img src={imageUrlNdvi} alt="Fetched Image" style={{ maxWidth: '100%' }} />\
                             </Card>
                             ) : 
                              (<Box display={'flex'} justifyContent={'center'}>
                                <p><b>Featching NDVI... </b></p>
                              </Box>)
                          ) : (
                            <></>
                          )}
                        </Grid>
                    </Grid>

                    <Grid sx={{marginTop:1,width: { xs: '100%', lg: '49%' },borderRadius: 1, boxShadow: 5, backgroundColor: 'white'}} >
                    <Grid sx={{display:'flex', justifyContent:"space-between" , padding:2, }} >
                        <Typography sx={{padding:1}} variant="h5">NDMI</Typography>
                        <Button variant="contained" color='primary' onClick={()=>SetShowNdmi(true)}>View</Button>              
                    </Grid> 
                    <Grid sx={{ width: '100%'}}>
                        { showNdmi===true ? ( imageUrlNdmi ? (
                          <Card sx={{overflow:'scroll', height:'40vh'}}>
                            <img  src={imageUrlNdmi} alt="Fetched Image" style={{ maxWidth: '100%' }} />
                            </Card>
                        ) : 
                        (<Box display={'flex'} justifyContent={'center'}>
                          <p><b>Featching NDMI...</b> </p>
                        </Box>)
                        ) : (
                            <></>
                        )}
                        </Grid>
                    </Grid>
              </Grid>

              <Grid>
              <Grid sx={{display:'flex', justifyContent:'right', margin:2} }>
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <DatePicker
                  label="Basic date picker"
                  value={date}
                  onChange={(newDate) => setDate(newDate)}
                  />
              </LocalizationProvider>
              </Grid>

              {/*Histogram*/}
              <Grid  display="flex" justifyContent="space-between" flexDirection={{ xs: 'column', sm: 'row' }} >
                    <Grid  sx={{marginTop:1,width: { xs: '100%', lg: '49%' },borderRadius: 1, boxShadow: 5, backgroundColor: 'white'}}>
                      <Grid  sx={{display:'flex', justifyContent:"space-between" , padding:2, }}>
                          <Typography sx={{padding:1}} variant="h5">NDVI</Typography>
                      </Grid> 
                      <div style={{ width: '105%', height: 'auto', }}>
                        <BarChart
                          xAxis={[{ scaleType: 'band', data: ['-1.0','-0.9','-0.8','-0.7','-0.6','-0.5','-0.4','-0.3','-0.2','-0.1','0.0','0.1','0.2','0.3','0.4','0.5','0.6','0.7','0.8','0.9','1.0'], label: "bins" }]}
                          yAxis={[{ scaleType: 'linear', label:"Frequency"}]}
                          series={[
                            
                            { data: frequencyNdvi,
                              color: 'green',
                              
                              
                            }
                          ]}
                          height={400}
                          
                          />
                      </div>
                    </Grid>

                    <Grid sx={{marginTop:1, width: { xs: '100%', lg: '49%' },borderRadius: 1, boxShadow: 5, backgroundColor: 'white'}} >
                    <Grid sx={{display:'flex', justifyContent:"space-between" , padding:2, }} >
                        <Typography sx={{padding:1}} variant="h5">NDMI</Typography>      
                    </Grid> 
                    <div style={{ width: '105%', height: 'auto',}}>
                        <BarChart
                          xAxis={[{ scaleType: 'band', data: ['-1.0','-0.9','-0.8','-0.7','-0.6','-0.5','-0.4','-0.3','-0.2','-0.1','0.0','0.1','0.2','0.3','0.4','0.5','0.6','0.7','0.8','0.9','1.0'], label: "bins" }]}
                          yAxis={[{ scaleType: 'linear', label:"Frequency"}]}
                          series={[
                            { data: frequencyNdmi,
                              color: 'skyblue',
                            }
                          ]}
                          height={400}
                          />
                      </div>
                    </Grid>
              </Grid>

              {/* average NDMI & NDVI*/}

              <Grid marginTop={2} display="flex" justifyContent="space-between" flexDirection={{ xs: 'column', sm: 'row' }} >
                    <Grid  sx={{marginTop:1,width: { xs: '100%', lg: '49%' },borderRadius: 1, boxShadow: 5, backgroundColor: 'white'}}>
                      <Grid  sx={{display:'flex', justifyContent:"space-between" , padding:2, }}>
                          <Typography sx={{padding:1}} variant="h5">NDVI</Typography>
                      </Grid> 
                      <div style={{ width: '105%', height: 'auto' }}>
                          <LineChart
                            series={[
                              {
                                data: avgNdvi || [], 
                                color: 'green',
                              },
                            ]}
                            xAxis={[
                              {
                                scaleType: 'band',
                                data: dateNdvi || [], 
                                label: 'DATE',
                                labelStyle:{
                                  transform:'translateY(60px)'
                                },
                                tickLabelStyle:{
                                  transform: 'rotate(-90deg) translate(-50px,-8px)', 
                                }
                              },
                            ]}
                            yAxis={[
                              {
                                scaleType: 'linear',
                                label: 'Average',
                              },
                            ]}
                          margin={fixLabel ? {bottom:100 } : undefined}
                          sx={
                            fixLabel
                              ? {
                                  [`.${axisClasses.left} .${axisClasses.label}`]: {
  
                                    transform: 'translateX(-9px)',
                                  },
                                }
                              : {}
                          }
                            height={390}
                          />
                        </div>
                    </Grid>

                    <Grid sx={{marginTop:1, width: { xs: '100%', lg: '49%' },borderRadius: 1, boxShadow: 5, backgroundColor: 'white'}} >
                    <Grid sx={{display:'flex', justifyContent:"space-between" , padding:2, }} >
                        <Typography sx={{padding:1}} variant="h5">NDMI</Typography>      
                    </Grid> 
                    <div style={{ width: '105%', height: 'auto' }}>
                          <LineChart
                            series={[
                              {
                                data: avgNdmi || [], 
                                color: 'skyblue',
                              },
                            ]}
                            xAxis={[
                              {
                                scaleType: 'band',
                                data: dateNdmi || [], 
                                label: 'DATE',
                                labelStyle:{
                                  transform:'translateY(60px)'
                                },
                                tickLabelStyle:{
                                  transform: 'rotate(-90deg) translate(-50px,-8px)', 
                                }
                              },
                            ]}
                            yAxis={[
                              {
                                scaleType: 'linear',
                                label: 'Average',
                              },
                            ]}
                          margin={fixMargin ? {bottom:100 } : undefined}
                          sx={
                            fixLabel
                              ? {
                                  [`.${axisClasses.left} .${axisClasses.label}`]: {
  
                                    transform: 'translateX(-9px)',
                                  },
                                }
                              : {}
                          }
                            height={390}
                          />
                        </div>
                    </Grid>
              </Grid>
            </Grid>


          
        </>
      );
}

export default FarmReport;
