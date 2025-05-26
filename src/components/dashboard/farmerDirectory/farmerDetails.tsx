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

import FarmerDetailPage from './FarmerDetailPage';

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
       
              {/* Crop Details */}
              <Card sx={{ padding: 2 }}>

                      <Box sx={{padding:2}}>
                          <Typography sx={{marginBottom:1}} variant="h5">Farmer Information </Typography>
                          <span style={{backgroundColor: '#FFDDDD', padding:'10px', borderRadius:'5px', color:'#EC2023'}}><b>User ID : {user_id}</b></span>
                          </Box>  
                      <Box  display="flex" justifyContent="space-between" flexDirection={{ xs: 'column', sm: 'row' }} sx={{borderRadius: 1, boxShadow: 1, backgroundColor: '#e4e5f1', padding:2}}>
                          
                          
                    <Box sx={{ width: '100%'}}>
                    {
                       
                            // <table >
                            //   <tr>
                            //     <th><b>Farmer name : </b></th>
                            //     <th><b>Age : </b></th>
                            //     <th>Phone number : </th>
                            //   </tr>
                            //   <tr>
                            //     <td>{farmer?.user_name}</td>
                            //     <td>{farmer?.user_age}</td>
                            //     <td>{farmer?.phone_number}</td>
                            //   </tr>
                            
                            // </table>
                        <Box >
                            <Typography><b>Farmer name : </b>{farmer?.user_name}</Typography>
                            <Typography><b>Age : </b>{farmer?.user_age}</Typography>
                            <Typography><b>Phone number : </b>{farmer?.phone_number}</Typography>
                            <Typography><b>Location : </b>{farmer?.user_location}</Typography>
                            <Typography><b>Language : </b>{farmer?.lang_preference?.trim() || 'English' }</Typography>
                        </Box>
                        
                    }
                    </Box>
                    <Box sx={{ width: '100%' }}>
                   
                        <Box >
                            <Typography><b>Total farms : </b>{farmer?.farms.length}</Typography>
                            <Typography><b>Gender : </b>{farmer?.user_gender}</Typography>
                            <Typography><b>WhatsApp : </b>{farmer?.user_whatsapp ? 'Yes' : 'No'}</Typography>
                            <Typography><b>Date : </b>{dayjs(farmer?.user_created_at).format('DD-MM-YYYY')}</Typography>
                            <Typography><b>Total Area (Acre) : </b>{totalArea?.toFixed(2)}</Typography>
                        </Box>
                    </Box>
                </Box>
              </Card>

              {farmer?.farms
              .slice() // copy array to avoid mutating original
              .sort((a, b) => {
                const stageA = cropStages[a.farm_id] ?? "Harvested";
                const stageB = cropStages[b.farm_id] ?? "Harvested";
            
                // If a is harvested and b is not, move a after b
                if (stageA === "Harvested" && stageB !== "Harvested") return 1;
                if (stageA !== "Harvested" && stageB === "Harvested") return -1;
            
                return 0; // otherwise, keep order
              })
              .map((farm, index) => {
  const isHarvested = cropStages[farm.farm_id] === "Harvested";

  return (
    <Card
      key={index}
      sx={{
        padding: 2,
        backgroundColor: isHarvested ? '#e4e5f1': '#d0f0c0' 
      }}
    >
      <Box sx={{ padding: 2 }}>
        <Typography><b>Farm ID : {farm.farm_id}</b></Typography>
      </Box>
      <Box
        display="flex"
        justifyContent="space-between"
        flexDirection={{ xs: 'column', sm: 'row' }}
        sx={{
          borderRadius: 1,
          boxShadow: 1,
          backgroundColor: '#f5f5f5',
          padding: 2
        }}
      >
        <Box sx={{ width: '100%' }}>
          <Box>
            <Typography><b>Farm name : </b>{farm?.farm_name}</Typography>
            <Typography><b>Farm area : </b>{farm?.area.toFixed(2)}</Typography>
            <Typography><b>Current crop : </b>{farm?.crop_name}</Typography>
            <Typography><b>Crop variety : </b>{farm?.variety}</Typography>
            <Typography><b>Crop Stage:</b> {cropStages[farm.farm_id] ?? "Harvested"}</Typography>
            {farm?.sowing_date && (
              <Typography><b>Days completed : </b>{dayjs().diff(dayjs(farm.sowing_date), "day")} days</Typography>
            )}
            {!farm?.sowing_date && farm?.initial_crop_stage_date && (
              <Typography><b>Days completed : </b>{dayjs().diff(dayjs(farm.initial_crop_stage_date), "day")} days</Typography>
            )}
          </Box>
        </Box>

        <Box sx={{ width: '100%' }}>
          <Box>
            {farm?.sowing_date && (
              <Typography><b>Sowing Date : </b>{dayjs(farm?.sowing_date).format('DD-MM-YYYY')}</Typography>
            )}
            {farm?.initial_crop_stage_date && (
              <>
                <Typography><b>Initial crop stage : </b>{farm?.initial_crop_stage}</Typography>
                <Typography><b>Initial crop stage Date : </b>{dayjs(farm?.initial_crop_stage_date).format('DD-MM-YYYY')}</Typography>
              </>
            )}

            <Typography><b>Weather station : </b>{allDevice.includes(farm.farm_id) ? "Yes" : "No"}</Typography>
            <Typography><b>Weather status : </b>{active.includes(farm.farm_id) ? "Active" : "Inactive"}</Typography>
            {farm?.harvesting_date && (
              <Typography><b>Harvested Date : </b>{farm?.harvesting_date}</Typography>
            )}
          </Box>

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginRight: "24px" }}>
            <Stack direction="row" spacing={2}>
              <Button variant="contained" onClick={() => handleShowDetails(farm.farm_id, farm.farm_name)}>
                Details
              </Button>
            </Stack>
          </div>
          
        </Box>
      </Box>
    </Card>
  );
})}
{modal && selectedFarmId !== null && (
            <FarmerDetailPage
              setModal={setModal}
              farmId={selectedFarmId}
              farmName={selectedFarmName}
            />
          )}
        </>
      );
}

export default FarmerDetails;
