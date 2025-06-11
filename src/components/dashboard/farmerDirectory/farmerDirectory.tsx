'use client';
import * as React from 'react';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Divider from '@mui/material/Divider';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import dayjs from 'dayjs';
import { Loader } from '@/components/loader/laoder';
import { fetchCrops } from '@/lib/apifetch/cropFetch';
import { Button, Collapse, FormControl, FormHelperText, Grid2, IconButton, InputLabel, MenuItem, OutlinedInput, Select, Typography } from '@mui/material';
import ViewIcon from '@mui/icons-material/RemoveRedEye';
import { Grid, typography } from '@mui/system';
import { authClient } from '@/lib/auth/client';
import { Controller, useForm } from 'react-hook-form';
import { Farm, Farmer } from '@/types/farm';
import { zodResolver } from '@hookform/resolvers/zod';
import { fetchfarm, fetchfarmer } from '@/lib/apifetch/farmFetch';
import { object, z as zod } from 'zod'
import { fetchIoTData } from '@/lib/apifetch/report';
import { fetchAllCrops, fetchAllDevice, fetchAllFarmer } from '@/lib/apifetch/FarmerDirectoryRoutes';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import axios from 'axios';
import { fetchLocationData } from '@/lib/apifetch/location';

export interface FarmData {
  id: number;
  crop_name: string;
  farm_name: string;
  farm_id: number;
  updatedAt: string;
}

interface Crop {
  id: number;
  farm_id: number;
  farmer_id: string;
  farm_name: string;
  crop_name: string;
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

interface weatherStationData {
  [key: string]: string;
}

interface AllCrop {
  crops: CropData[];
}
const schema = zod.object({
  farmer: zod.string().min(1, { message: 'Farmer Search is required' }),
  currentFarmer: zod.coerce.number().min(1, { message: 'Farmer Selection is required' }).nullable(),
});

export type Values = zod.infer<typeof schema>;

export const FarmerDirectory: React.FC = () => {
  const [FarmerDirectory, setFarmerDirectory] = useState<FarmerDirectory[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [openRows, setOpenRows] = useState<{ [key: number]: boolean }>({});
  const [openFarmRows, setOpenFarmRows] = useState<{ [key: number]: boolean }>({});
  const [openFarmDetails, setOpenFarmDetails] = useState<{ [key: number]: boolean }>({});
  const [originalFarmerDirectory, setOriginalFarmerDirectory] = useState<FarmerDirectory[]>([]);
  const [weatherStationFarm, setWeatherStationFarm] = useState<FarmerDirectory[]>([]);
  const [activeDevice, setActiveDevice] = useState<FarmerDirectory[]>([]);
  const [allCrops, setAllCrops] = useState<{ [key: string]: CropData[] }>({});
  const [active, setActive] = useState<number[]>([])
  const [allDevice, setAllDevice] = useState<number[]>([])
  const [cropStages, setCropStages] = useState<{ [key: number]: string }>({});


  const router = useRouter();
  const { control, watch,reset, formState: { errors } } = useForm<Values>({
    defaultValues: {
      farmer: ''
    },
    resolver: zodResolver(schema)
  });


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
    const getAllFarmerData = async () => {
      setLoading(true);
      try {
        const farmerData = await fetchAllFarmer();
        setFarmerDirectory(farmerData.data.res);
        setOriginalFarmerDirectory(farmerData.data.res);
        const cropStageMap: { [key: number]: string } = {};

        // await Promise.all(
        //   farmerData.data.res.flatMap((farmer: any) =>
        //     farmer.farms.map(async (farm: farms) => {
        //       try {
        //         const res = await fetchcropCalender(farm.farm_id);
        //         cropStageMap[farm.farm_id] = res?.data?.result?.crops?.at(-1)?.currentStage || 'Harvested';
        //       } catch {
        //         cropStageMap[farm.farm_id] = 'Harvested';
        //       }
        //     })
        //   )
        // );
        
        console.log(cropStageMap);
        setCropStages(cropStageMap);
        setLoading(false);
        const allCrops = await fetchAllCrops();
        console.log(allCrops)
        setAllCrops(allCrops?.data?.result)
        console.log(farmerData.data.res)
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

        const filteredFarmers = farmerData.data.res.map((farmer: any) => {
          const matchingFarms = farmer.farms.filter((farm:any) => fidArray.includes(farm.farm_id));
          return {
            ...farmer,
            farms: matchingFarms
          };
        }).filter((farmer: any) => farmer.farms.length > 0);
        
        console.log(filteredFarmers)
        setWeatherStationFarm(filteredFarmers)
        
        const filterActive = farmerData.data.res.map((farmer: any) => {
          const matchingFarms = farmer.farms.filter((farm:any) => activeFarmIds.includes(farm.farm_id));
          return {
            ...farmer,
            farms: matchingFarms
          };
        }).filter((farmer: any) => farmer.farms.length > 0);

        console.log(filterActive)
        setActiveDevice(filterActive)


        


      } catch (err) {
        setError('Failed to load farmer data');
        setLoading(false);
      }
    };
    getAllFarmerData();
  }, []);


  const fetchFarmer = (query: string) => {
    // Normalize the query to lower case for case-insensitive search
    const lowerQuery = query.toLowerCase();
  
    const filteredFarmers = FarmerDirectory.filter((farmer) => {
      // Check if any farm's farm_id matches the query
      const farmMatches = farmer.farms.some(farm => 
        farm?.farm_id?.toString().includes(query) // Ensure the farm_id matches the query
      );
  
      // Check user fields (user_id, user_name, phone_number)
      const userMatches = 
        farmer.user_id.toString().includes(query) ||
        farmer.user_name.toLowerCase().includes(lowerQuery) ||
        farmer.phone_number.includes(query);
  
      // Return true if either user or farm matches the query
      return userMatches || farmMatches;
    });
  
    setFarmerDirectory(filteredFarmers);
  };
  
  

  const clearFilters = () => {
    reset({
      farmer: '', // Reset the farmer search field to an empty string
    });
    setFarmerDirectory(originalFarmerDirectory);  
  };

  const IotFilter = () => {
    setFarmerDirectory(weatherStationFarm)
  };

  const ActiveDeviceFilter = () => {
    setFarmerDirectory(activeDevice)
  };
 
  const inputRef = React.useRef();

  const handleKeyDown = (e:any) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      fetchFarmer(watch('farmer'));
    }
  };


  return (
    <Box sx={{ padding: 2 }}>
      <Grid  container spacing={2} sx={{ display: 'flex' , padding:"20px"}}>
      <Grid size={{ sm: 7, xs: 12 }}>
        <Controller
          name="farmer"
          control={control}
          render={({ field }) => (
            <FormControl fullWidth variant="outlined">
              <InputLabel htmlFor="farmer-search">
                Search by Name, User Id, Farm Id or Phone Number
              </InputLabel>
              <OutlinedInput
                {...field}
                id="farmer-search"
                label="Search by Name, User Id, Farm Id or Phone Number"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    fetchFarmer(watch('farmer'));
                  }
                }}
              />
            </FormControl>
          )}
        />
      </Grid>

        <Grid size={{ sm: 5, xs: 12 }}>
        <Button sx={{ marginTop: 1 }} variant="outlined" onClick={() => fetchFarmer(watch('farmer'))} color="primary">Search</Button>
        <Button sx={{ marginTop: 1, marginLeft: 2 }} variant="outlined" onClick={clearFilters} color="secondary">Clear Filters</Button>
        <Button sx={{ marginTop: 1, marginLeft: 2 }} variant="outlined" onClick={IotFilter} color="secondary">IoT Farms</Button>
        <Button sx={{ marginTop: 1, marginLeft: 2 }} variant="outlined" onClick={ActiveDeviceFilter} color="secondary">Active Devices</Button>
        </Grid>
      </Grid>
      {loading ? (
        <Loader />
      ) : (
        

        <Card sx={{ overflow: 'scroll', height: '75vh' }}>
        <Divider />
        <Table stickyHeader>
          <TableHead>
            <TableRow sx={{ zIndex: 2, position: 'sticky', top: 0, backgroundColor: 'white' }}>
              <TableCell />
              <TableCell sx={{textAlign:'center'}}>User ID</TableCell>
              <TableCell>Name</TableCell>
              <TableCell sx={{textAlign:'center'}}>Age</TableCell>
              <TableCell sx={{ width: '190px'}}>Location</TableCell>
              <TableCell sx={{textAlign:'center'}}>Phone Number</TableCell>
              <TableCell sx={{textAlign:'center'}}>Gender</TableCell>
              <TableCell sx={{textAlign:'center'}}>WhatsApp</TableCell>
              <TableCell sx={{textAlign:'center'}}>Total Farms</TableCell>
              <TableCell sx={{textAlign:'center'}}>Total Area (Acre)</TableCell> {/* New Total Area Column */}
              <TableCell sx={{minWidth:'120px', textAlign:'center'}}>Registration Date</TableCell>
              <TableCell sx={{textAlign:'center'}}>Details</TableCell>

            </TableRow>
          </TableHead>
          <TableBody>
            {FarmerDirectory.map((e) => {
              // Calculate the total area for this farmer by summing up the area of their farms
              const totalArea = e.farms.reduce((sum, farm) => sum + (farm.area || 0), 0);
      
              return (
                <React.Fragment key={e.user_id}>
                  <TableRow >
                    <TableCell>
                      <IconButton
                        size="small"
                        onClick={() =>
                          setOpenRows((prev) => ({ ...prev, [e.user_id]: !prev[e.user_id] }))
                        }
                      >
                        {openRows[e.user_id] ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
                      </IconButton>
                    </TableCell>
                    <TableCell sx={{textAlign:'center'}}>{e.user_id}</TableCell>
                    <TableCell>{e.user_name}</TableCell>
                    <TableCell sx={{textAlign:'center'}}>{e.user_age}</TableCell>
                    <TableCell>{e.user_location}</TableCell>
                    <TableCell sx={{textAlign:'center'}}>{e.phone_number}</TableCell>
                    <TableCell sx={{textAlign:'center'}}>{e.user_gender}</TableCell>
                    <TableCell sx={{textAlign:'center'}}>{e.user_whatsapp ? 'yes' : 'No'}</TableCell>

                    <TableCell sx={{textAlign:'center'}}>{e.farms.length}</TableCell>
                    <TableCell sx={{textAlign:'center'}}>{totalArea.toFixed(2)}</TableCell> {/* Display Total Area */}
                    <TableCell sx={{textAlign:'center'}}>{dayjs(e.user_created_at).format('DD-MM-YYYY')}</TableCell>
                    <TableCell sx={{textAlign:'center'}}> 
                      <Button
                      sx={{backgroundColor:'#00A9AC'}}
                      
                        onClick={() => {
                          router.push(`/dashboard/farmerDetails/${e?.user_id}`);
                        }}
                        variant="contained"
                         size="small"
                        startIcon={<ViewIcon />}
                        
                      >
                        View
                      </Button>
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell colSpan={12} sx={{ paddingBottom: 0, paddingTop: 0 , backgroundColor: '#daf0ff'}}>
                      <Collapse in={openRows[e.user_id]} timeout="auto" unmountOnExit>
                        <Box margin={1}>
                          <Typography variant="h6" gutterBottom>
                            Farm Details
                          </Typography>
                          <Table  size="small">
                            <TableHead>
                              <TableRow >
                                <TableCell sx={{backgroundColor: '#69849f !important', color: 'white !important'}}/>
                                <TableCell sx={{backgroundColor: '#69849f !important', color: 'white !important'}}>Farm ID</TableCell>
                                <TableCell sx={{backgroundColor: '#69849f !important', color: 'white !important'}}>Farm name</TableCell>
                                <TableCell sx={{backgroundColor: '#69849f !important', color: 'white !important'}}>Current crop</TableCell>
                                <TableCell sx={{backgroundColor: '#69849f !important', color: 'white !important'}}>Variety</TableCell>
                                {/* <TableCell sx={{backgroundColor: '#69849f !important', color: 'white !important'}}>Crop stage</TableCell> */}
                                <TableCell sx={{backgroundColor: '#69849f !important', color: 'white !important'}}>Days completed</TableCell>
                                <TableCell sx={{backgroundColor: '#69849f !important', color: 'white !important'}}>Sowing date</TableCell>
                                <TableCell sx={{backgroundColor: '#69849f !important', color: 'white !important'}}>Area</TableCell>
                                <TableCell sx={{backgroundColor: '#69849f !important', color: 'white !important'}}>Weather Station</TableCell>
                                <TableCell sx={{backgroundColor: '#69849f !important', color: 'white !important'}}>Active</TableCell>
                              </TableRow>
                            </TableHead>
                            <TableBody>
                              {e.farms.map((farm) => (
                                <React.Fragment key={farm.farm_id}>
                                  <TableRow >
                                    <TableCell>
                                      <IconButton
                                        size="small"
                                        onClick={() =>
                                          setOpenFarmRows((prev) => ({ ...prev, [farm.farm_id]: !prev[farm.farm_id] }))
                                        }
                                      >
                                        {openFarmRows[farm.farm_id] ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
                                      </IconButton>
                                    </TableCell>
                                    
                                    <TableCell>{farm.farm_id}</TableCell>
                                    <TableCell>{farm.farm_name}</TableCell>
                                    <TableCell>{farm.crop_name}</TableCell>
                                    <TableCell>{farm.variety}</TableCell>
                              

                                    {/* <TableCell>{farm.crop_stage}</TableCell> */}
                                    <TableCell>
                                      {farm.sowing_date != null
                                        ? dayjs().diff(dayjs(farm.sowing_date), "day")
                                        : dayjs().diff(dayjs(farm.initial_crop_stage_date), "day")} days
                                    </TableCell>

                                    <TableCell>{farm.sowing_date != null ? dayjs(farm.sowing_date).format('DD-MM-YYYY') : dayjs(farm.initial_crop_stage_date).format('DD-MM-YYYY')}</TableCell>
                                    <TableCell>{farm?.area?.toFixed(2)}</TableCell>
                                    <TableCell> {farm.farm_id != null && allDevice.includes(farm.farm_id) ? "Yes" : "No"}</TableCell>
                                    <TableCell> {farm.farm_id != null && active.includes(farm.farm_id) ? "Active" : "Inactive"}</TableCell>
                                                                    
                                  </TableRow>
      
                                  <TableRow>
                                    <TableCell colSpan={10} sx={{ paddingBottom: 0, paddingTop: 0 ,backgroundColor: '#b5e3ff'}}>
                                      <Collapse in={openFarmRows[farm.farm_id]} timeout="auto" unmountOnExit>
                                        {/* Table for crop details */}
                                        <Typography variant="h6" gutterBottom>
                                            Crop Details
                                          </Typography>
                                        <Table size="small">
                                          <TableHead>
                                            <TableRow>
                                              <TableCell sx={{backgroundColor: '#69849f !important', color: 'white !important'}}>Crop Id</TableCell>
                                              <TableCell sx={{backgroundColor: '#69849f !important', color: 'white !important'}}>Crop Name</TableCell>
                                              <TableCell sx={{backgroundColor: '#69849f !important', color: 'white !important'}}>Crop Type</TableCell>
                                              <TableCell sx={{backgroundColor: '#69849f !important', color: 'white !important'}}>Crop Stage</TableCell>
                                              <TableCell sx={{backgroundColor: '#69849f !important', color: 'white !important'}}>Sowing Date</TableCell>
                                              <TableCell sx={{backgroundColor: '#69849f !important', color: 'white !important'}}>Initial Crop Stage Date</TableCell>
                                              <TableCell sx={{backgroundColor: '#69849f !important', color: 'white !important'}}>Harvesting Date</TableCell>
                                              <TableCell sx={{backgroundColor: '#69849f !important', color: 'white !important'}}>Initial Crop Stage Date</TableCell>
                                              <TableCell sx={{backgroundColor: '#69849f !important', color: 'white !important'}}>Yield</TableCell>
                                            </TableRow>
                                          </TableHead>
                                          <TableBody>
                                            {/* If no crops, show a message */}
                                            {allCrops[`${farm?.farm_id}`]?.length === 0 ? (
                                              <TableRow>
                                                <TableCell colSpan={4}>No crops available</TableCell>
                                              </TableRow>
                                            ) : (
                                              // Map through the array of crops
                                              allCrops[`${farm?.farm_id}`]?.map((crop, index) => (
                                                <TableRow key={index}>
                                                  <TableCell>{crop?.id}</TableCell>
                                                  <TableCell>{crop?.crop_name}</TableCell>
                                                  <TableCell>{crop?.crop_type}</TableCell>
                                                  <TableCell>{crop?.initial_crop_stage}</TableCell>
                                                  <TableCell>{crop?.sowing_date}</TableCell>
                                                  <TableCell>{crop?.initial_crop_stage_date}</TableCell>
                                                  <TableCell>{crop?.harvesting_date}</TableCell>
                                                  <TableCell>{crop?.yield}</TableCell>
                                                </TableRow>
                                              ))
                                            )}
                                          </TableBody>
                                        </Table>
                                      </Collapse>
                                    </TableCell>
                                  </TableRow>
                                </React.Fragment>
                              ))}
                            </TableBody>
                          </Table>
                        </Box>
                      </Collapse>
                    </TableCell>
                  </TableRow>
                </React.Fragment>
              );
            })}
          </TableBody>
        </Table>
      </Card>
      
      )}
    </Box>
  );
};
