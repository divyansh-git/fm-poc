'use client';

import * as React from 'react';
import { useState, useEffect } from 'react';
import Card from '@mui/material/Card';
import { fetchCropById} from '@/lib/apifetch/cropFetch';
import { Box, Grid, Stack, width } from '@mui/system';
import { Button, Typography } from '@mui/material';
import { Loader } from '@/components/loader/laoder';
import dayjs, { Dayjs } from 'dayjs';
import { fetchAllCrops, fetchAllDevice, fetchcropCalender, fetchFarmerByID } from '@/lib/apifetch/FarmerDirectoryRoutes';

import { createTheme, ThemeProvider } from '@mui/material/styles';

import { useRouter } from 'next/navigation';

import { CssBaseline } from '@mui/material';

const theme = createTheme({
  typography: {
    fontFamily: 'Montserrat, Times, sans-serif', // Global font family
  },
});

interface FarmerIdProps {
    user_id : number;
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
  }




  const FarmerDetails: React.FC<FarmerIdProps> = ({ user_id }) => {


    const [loading, setLoading] = useState<boolean>(true); 
    const [farmer, setFarmer] = useState<FarmerDirectory>();
    const [totalArea, setTotalArea] = useState<number|undefined>(0)
    const [active, setActive] = useState<number[]>([])
    const [allDevice, setAllDevice] = useState<number[]>([])
    const [selectedFarmId, setSelectedFarmId] = useState<number | null>(null);
    const [selectedFarmName, setSelectedFarmName] = useState<string>('');
    const [modal, setModal] = React.useState(false);
    const [cropStages, setCropStages] = useState<{ [key: number]: string }>({});


      const router = useRouter();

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


    useEffect(() => {
      const getFarmerDetails = async () => {
        try{
          const farmerData = await fetchFarmerByID(user_id);
            const fetchedFarmer = farmerData?.data?.res[0];
        
            console.log(fetchedFarmer);
            setFarmer(fetchedFarmer);
            const cropStageMap: { [key: number]: string } = {};
            await Promise.all(
              fetchedFarmer.farms.map(async (farm: farms) => {
                try {
                  const res = await fetchcropCalender(farm.farm_id);
                  cropStageMap[farm.farm_id] = res?.data?.result?.crops?.at(-1)?.currentStage || 'Harvested';
                } catch {
                  cropStageMap[farm.farm_id] = 'Harvested';
                }
              })
            );
            setCropStages(cropStageMap);
            setLoading(false)
        
            const totalArea = fetchedFarmer?.farms?.reduce((sum:number, farm:any) => sum + (farm.area || 0), 0) || 0;
            console.log(totalArea);
            setTotalArea(totalArea);
          
            const IotData = await fetchAllDevice()
            console.log(IotData.data.readings[0])
            const fidArray = IotData.data.readings[0].map((item:any) => item.farm_id);
            console.log(fidArray);
            setAllDevice(fidArray)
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
            
           
            setLoading(false);
        }
        catch(err){
          console.log(err)
        }
      };
    
      getFarmerDetails();
    }, [user_id]);
    




    const handleShowDetails = (farmId: number, farmName:string) => {
      setSelectedFarmId(farmId);
      setSelectedFarmName(farmName)
      setModal(true);
    };
    
    

    if (loading) {
      return <Loader/>; 
    }
    

      return (
        <> 
        <ThemeProvider theme={theme}>
          <CssBaseline /> {/* This ensures the default styles are reset */}
          {/* Crop Details */}
                  <Card sx={{ padding: 2 }}>

                          <Box sx={{ padding: 2 }}>
                              <Typography sx={{marginBottom:1, fontFamily: 'Montserrat, Times, sans-serif', fontSize:'18px', fontWeight:'bold'}}>Farmer Information </Typography>
                              <span style={{backgroundColor: '#FFDDDD', padding:'10px', borderRadius:'5px', color:'#EC2023', fontFamily: 'Montserrat, Times, sans-serif', fontSize:'16px' }}><b>Farmer ID : {user_id}</b></span>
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
                                    <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}>Farmer name :</td>
                                    <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}><b>{farmer?.user_name}</b></td>
                                  </tr>
                                  <tr>
                                    <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}>Farmer Age :</td>
                                    <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}><b>{farmer?.user_age}</b></td>
                                  </tr>
                                  <tr>
                                    <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}>Phone No. :</td>
                                    <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}><b>{farmer?.phone_number}</b></td>
                                  </tr>
                                  <tr>
                                    <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}>Location :</td>
                                    <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}><b>{farmer?.user_location}</b></td>
                                  </tr>
                                  <tr>
                                    <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}>Language :</td>
                                    <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}><b>{farmer?.lang_preference?.trim() || 'English'}</b></td>
                                  </tr>
                                </tbody>
                              </table>
                            </Box>

                            <Box sx={{display: 'flex', justifyContent: 'center', width: '100%' , margin:1}}>
                              <table style={{padding:'16px', backgroundColor: '#E8F3F3', width: '60%',borderRadius:'10px'}}>
                                <tbody>
                                  <tr>
                                    <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}>No. of farms :</td>
                                    <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}><b>{farmer?.farms.length}</b></td>
                                  </tr>
                                  <tr>
                                    <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}>Gender :</td>
                                    <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}><b>{farmer?.user_gender}</b></td>
                                  </tr>
                        
                                  <tr>
                                    <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}>WhatsApp :</td>
                                    <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}><b>{farmer?.user_whatsapp ? 'Yes' : 'No'}</b></td>
                                  </tr>
                                  <tr>
                                    <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}>Registration Date :</td>
                                    <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}><b>{dayjs(farmer?.user_created_at).format('DD-MM-YYYY')}</b></td>
                                  </tr>
                                  <tr>
                                    <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}>Total Area (Acre) :</td>
                                    <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}><b>{totalArea?.toFixed(2)}</b></td>
                                  </tr>
                                </tbody>
                              </table>
                            </Box>
                          </Box>

                  </Card>

              

    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
      {farmer?.farms
        .slice()
        .sort((a, b) => {
          const stageA = cropStages[a.farm_id] ?? "Harvested";
          const stageB = cropStages[b.farm_id] ?? "Harvested";

          if (stageA === "Harvested" && stageB !== "Harvested") return 1;
          if (stageA !== "Harvested" && stageB === "Harvested") return -1;

          return 0;
        })
        .map((farm, index) => {
          const isHarvested = cropStages[farm.farm_id] === "Harvested";

          return (
            <Box
              key={farm.farm_id || index}
              sx={{
                   width: { xs: '100%', sm: '48%', md: '32%', lg: '32%', xl:'24.2%'},
                borderRadius:'30px',
            
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <Card
                sx={{
                  height: '100%',
                  display: 'flex',
                  backgroundColor: isHarvested ? '#5c5c5c' : '#00A9AC',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                }}
              >
                  <Box sx={{ padding: 2, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                      <Typography sx={{color:'white'}}><b>Farm ID : {farm.farm_id}</b></Typography>
                    </Box>


                <Box
                  sx={{
                  
                    boxShadow: 1,
                    backgroundColor: '#f5f5f5',
                    padding: 2,
                    flexGrow: 1,
                    display: 'flex',
                    flexDirection: { xs: 'column', sm: 'row' },
                    justifyContent: 'space-between',
                  }}
                >
                  <Box sx={{display:'flex',flexDirection: 'column',minHeight:'380px' ,width: { xs: '100%', sm: '100%' } , justifyContent:'space-between'}}>
                    <table style={{ display:'flex',justifyContent: 'center', alignItems: 'center',width: '100%'}}>
                      <tbody>
                        <tr>
                          <td style={{paddingRight:'80px',whiteSpace: 'nowrap' , fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px'}}>Farm name :</td>
                          <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}><b>{farm?.farm_name}</b></td>
                        </tr>
                        <tr>
                          <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}>Farm area (Acre) :</td>
                          <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}><b>{farm?.area.toFixed(2)}</b></td>
                        </tr>
                        <tr>
                          <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}>Current crop :</td>
                          <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}><b>{farm?.crop_name}</b></td>
                        </tr>
                        {farm?.variety && (
                          <tr>
                          <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}>Crop variety :</td>
                          <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}><b>{farm?.variety}</b></td>
                        </tr>
                        )}
                        <tr>
                          <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}>Crop Stage :</td>
                          <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}><b>{cropStages[farm.farm_id] ?? "Harvested"}</b></td>
                        </tr>
                        {(farm?.sowing_date || farm?.initial_crop_stage_date) && (
                          <tr>
                            <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}>Days completed :</td>
                            <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}><b>{dayjs().diff(dayjs(farm?.sowing_date ?? farm?.initial_crop_stage_date), "day")} days</b></td>
                          </tr>
                        )}
                        {farm?.sowing_date && (
                          <tr>
                            <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}>Sowing Date :</td>
                            <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}><b>{dayjs(farm?.sowing_date).format('DD-MM-YYYY')}</b></td>
                          </tr>
                        )}
                        {farm?.initial_crop_stage &&(
                          <tr>
                            <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}>Crop mapping stage :</td>
                            <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}><b>{farm?.initial_crop_stage}</b></td>
                          </tr>

        )}
                        {farm?.initial_crop_stage_date && (
                          <>
                            <tr>
                              <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}>Crop mapping date :</td>
                              <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}><b>{dayjs(farm?.initial_crop_stage_date).format('DD-MM-YYYY')}</b></td>
                            </tr>
                          </>
                        )}
                        <tr>
                          <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}>Weather station :</td>
                          <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}><b>{allDevice.includes(farm.farm_id) ? "Yes" : "No"}</b></td>
                        </tr>
                        <tr>
                          <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}>Weather status :</td>
                          <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px', color:active.includes(farm.farm_id)? 'red': 'black' }}><b>{active.includes(farm.farm_id) ? "Active" : "Inactive"}</b></td>
                        </tr>
                        {farm?.harvesting_date && (
                          <tr>
                            
                              <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}>Harvested Date :</td>
                              <td style={{ fontFamily: 'Montserrat, Times, sans-serif', fontSize:'15px' }}><b>{farm?.harvesting_date}</b></td>
                          
                          </tr>
                        )}
                      </tbody>
                    </table>

                    <Box sx={{ display: 'flex', justifyContent: 'center', marginTop: 2 }}>
                      <Stack direction="row" spacing={2}>
                        <Button
                              sx={{backgroundColor: isHarvested ? '#5c5c5c' : '#00A9AC',}}
                              variant="contained"
                              onClick={() => router.push(`/dashboard/farmDetails/${farm.farm_id}/${farm.farm_name}/${user_id}`)}
                            >
                              View Details
                            </Button>

                      </Stack>
                    </Box>
                  </Box>
                </Box>
              </Card>
            </Box>
          );
        })}
    </Box>
    </ThemeProvider>
       
             
        </>
      );
}

export default FarmerDetails;
