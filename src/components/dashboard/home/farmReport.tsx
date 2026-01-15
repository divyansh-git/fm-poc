'use client';

import * as React from 'react';
import { useState, useEffect } from 'react';
import Card from '@mui/material/Card';
import { fetchAllCropId, fetchCropById} from '@/lib/apifetch/cropFetch';
import { Box, Grid, Stack, width } from '@mui/system';
import { Alert, Button, Divider, FormControl, InputLabel, MenuItem, Select, Table, TableBody, TableCell, TableHead, TableRow, Typography } from '@mui/material';
import { Loader } from '@/components/loader/laoder';
import dayjs, { Dayjs } from 'dayjs';
import { fetchNdviNdmi } from '@/lib/apifetch/report';
import { Controller, set, useForm } from 'react-hook-form';
import axios from 'axios';
import { BarChart } from '@mui/x-charts/BarChart';
import { DateCalendar, DatePicker, LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { axisClasses, ChartsReferenceLine, LineChart, PiecewiseColorLegend } from '@mui/x-charts';
import { fetchScoutingDataById } from '@/lib/apifetch/scoutingchilli';
import { fetchAllFieldActivity } from '@/lib/apifetch/farmactivitychilli';
import { Avatar, Badge} from '@mui/material';
import { PickersDay, PickersDayProps } from "@mui/x-date-pickers";
import apiClient from '@/lib/auth/apiClient';
import { zodResolver } from '@hookform/resolvers/zod';
import { z as zod } from 'zod'
import { checkAdminAccess } from '@/lib/apifetch/authRole';

type DiseaseData = {
  [key: string]: number; 
};




interface FarmDetailsProps {
    farm_id : number;
    crop_id : number;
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
    end_date   : number;
    type:string;
    planting_type:string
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

  interface cropList {
    id: number;
    end_date: string;
  }

  const schema = zod.object({
    end_date: zod.date({ required_error: 'end date' }).nullable(),
    currentCropID : zod.coerce.number().min(1, { message: 'crop Selection is required' }).nullable(),
  });

  export type Values = zod.infer<typeof schema>;
  
  

  const FarmReport: React.FC<FarmDetailsProps> = ({ farm_id , crop_id}) => {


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
    const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
    const [successAlert, setSuccessAlert] = useState<boolean>(false);
    const [failAlert, setFailAlert] = useState<boolean>(false);
    const [endDate, setEndDate] = useState<string>('');
    const [cropList, setCropList] = useState<cropList[]>([]);
    const [access, setAccess] = useState<boolean>(false);


    const { control, handleSubmit, reset, setValue, watch, formState, formState: { isSubmitSuccessful }, formState: { errors } } = useForm<Values>({
        defaultValues: {
          currentCropID : crop_id,
          end_date: null,
        }, resolver: zodResolver(schema)
        });

    const colors = ['#003152', '#006182', '#0099b8', '#00b8f4', '#1be8ff', '#3dffff', '#64ffb3', '#9bff66', '#d1ff33', '#f7f728', '#ffb800', '#ff8000', '#ff4500', '#ff0800', '#e20000', '#b40000', '#800000', '#500000', '#2c0000', '#0a0000', '#003152'];

    useEffect(()=>{
      const access = async()=>{
        const redirectToPath = await checkAdminAccess();
        if(redirectToPath==true){
          setAccess(true)
        }
        else setAccess(false)
      }
      access()
    },[])

    useEffect(() => {
      const fetchAllCropIds = async () => {
        try {
          const resp : any = await fetchAllCropId(farm_id);
          console.log(resp?.data?.crop);
          setCropList(resp?.data?.crop)
         
        }
        catch (error) {
          console.error('Error fetching faild activity data:', error);
        }
      }
      fetchAllCropIds()
    },[])

    const getFieldActivityData = async () => {
      try {
        setFieldActivity([]);
        const cropID = watch('currentCropID')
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
                if(response.farmActivity[i].crop_id==cropID){
                  const cleanedFarmActivity = removeNullValues(response.farmActivity[i]);
                  console.log(cleanedFarmActivity)
                  fieldActivityArray.push(cleanedFarmActivity)
                }
            }
            console.log(fieldActivityArray)
            setFieldActivity(fieldActivityArray)
            setLoading(false)
          } else {
            setFieldActivity([]);
            setLoading(false)
          }
      } catch (error) {
        console.error('Error fetching faild activity data:', error);
        setFieldActivity([]);
      } 
    };

    const fetchCrop = async() => {
      try{
        const response = await fetchCropById(watch('currentCropID') || crop_id);
        console.log(response)
        if(response?.success){
          setCrop(response?.crop[0]?.crop_name)
          setEndDate(response?.crop[0]?.end_date)
          setFarms(response?.crop)
        }
      }
      catch(err){
        console.log("load to failed data")
        }
    }

    const getScoutingData = async() =>{
      try{
        setScoutingData([])
        const scoutingData = await fetchScoutingDataById(watch('currentCropID') || crop_id);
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

    useEffect(() => {
      setLoading(true);
      getFieldActivityData();
      fetchCrop();
      getScoutingData()
      
    },[watch('currentCropID')])

      useEffect(()=>{
        setLoading(true);
        const getFarmData = async() =>{
            try{const authToken = localStorage.getItem('authToken');
                const landData = await apiClient.get(`https://fdcserver.escortskubota.com/admin/farmer/farmNoWS/${farm_id}`, {
                  headers: {
                    'Authorization': `Bearer ${authToken}`
                  }
                })
                if(landData.data.success){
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
        getFieldActivityData();
        getFarmData()
        getScoutingData()
        fetchCrop();
      },[])

      const handleSaveEndDate = async() => {
        setIsSubmitting(true);
        let end_date = watch('end_date');
        // console.log('End Date:', end_date);
        const formatted_date = end_date ? dayjs(end_date).format('YYYY/MM/DD') : null;
        try {
          console.log(farm_id)
          console.log(typeof farm_id)
          const res = await apiClient.put(`https://fdcserver.escortskubota.com/fdc/crop/${crop_id}`, {
            end_date : formatted_date ,
          });
          console.log(res)
          if(res.data.success==true){
            setSuccessAlert(true);
            setTimeout(() => setSuccessAlert(false), 5000);
          }
          else{
            setFailAlert(true);
            setTimeout(() => setFailAlert(false), 5000);
          }
        }
        catch (error) {
          console.error('Error saving end date:', error);
          setFailAlert(true);
          setTimeout(() => setFailAlert(false), 5000);
        } finally {
          setIsSubmitting(false);
        }
         
      };
  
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
      return (
        <>
              {/* Crop Details */}
              <Card sx={{ padding: 2 }}>
                <Box display="flex" justifyContent="space-between" flexDirection={{ xs: 'column', sm: 'row' }} sx={{borderRadius: 1, boxShadow: 1, backgroundColor: '#f5f5f5', padding:2, marginBottom:2}}>
                <Box sx={{padding:2}}>
                          <Typography variant="h5">Crop Details </Typography>
                          <Typography><b>Farm ID : {farm_id}</b></Typography>
                          </Box>  
                          <Box display="flex" flexDirection={{ xs: 'column', sm: 'row' }} sx={{ gap: 2 }}>
                          {/* Current Crop ID */}
                          <Grid marginTop={2}>
                            <Controller
                              name="currentCropID"
                              control={control}
                              render={({ field }) => (
                                <FormControl fullWidth>
                                  <InputLabel>Crop ID</InputLabel>
                                  <Select {...field} label="crop ID">
                                    {cropList.length > 0 ? (
                                      cropList.map((el) => (
                                        <MenuItem key={el.id} value={el.id}>{el.id} : {el.end_date}</MenuItem>
                                      ))
                                    ) : (
                                      <MenuItem disabled>No Crop IDs Available</MenuItem>
                                    )}
                                  </Select>
                                </FormControl>
                              )}
                            />
                          </Grid>

                          {/* End Date (conditionally displayed) */}
                          {!endDate && access==true && (
                            <Box display="flex" alignItems="center" gap={1}>
                              <Grid>
                                <Controller
                                  name="end_date"
                                  control={control}
                                  render={({ field }) => (
                                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                                      <DatePicker
                                        {...field}
                                        label="End Date"
                                        onChange={(date) => field.onChange(date ? date.toDate() : null)}
                                        value={field.value ? dayjs(field.value) : null}
                                      />
                                    </LocalizationProvider>
                                  )}
                                />
                              </Grid>
                              <Button
                                size="small"
                                sx={{ height: '50px' }}
                                variant="contained"
                                disabled={isSubmitting}
                                onClick={handleSubmit(handleSaveEndDate)}
                              >
                                {isSubmitting ? "Saving..." : "End Date"}
                              </Button>
                            </Box>
                          )}
                        </Box>

                </Box>
                    {successAlert && <Alert color="success">End Date saved successfully</Alert>}
                    {failAlert && <Alert color="warning">Failed to save End Date</Alert>}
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
                            {crop==='Grape' && farm.type && <Typography><b>Pruning Type : </b>{farm.type}</Typography>}
                            {crop==='Chilli' && farm.type && <><Typography><b>Type : </b>{farm.type}</Typography>
                            <Typography><b>Planting Type : </b>{farm.planting_type}</Typography>
                            </>}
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
                            <Typography><b>Spacing (R*P) : </b>{farm.row_spacing/10}cm * {farm.plant_spacing/10 }cm</Typography>
                            <Typography><b>Plant polulation : </b>{farm.number_of_plants}</Typography>
                            <Typography><b>Number of rows : </b>{farm.number_of_rows}</Typography>
                            
                            {/* <Typography><b>Location : </b>{location.slice(0, 2).join(', ')}</Typography>
                            <Typography>{location.slice(2, -1).join(', ')}</Typography> */}
                            <Typography><b>Location : </b>{location}</Typography>
                            {farm.end_date && <Typography><b>End date : </b>{dayjs(farm.end_date).format('DD/MM/YYYY')}</Typography>}

                        </Box>
                        ))
                    ) : (
                        <Typography>No farm data available.</Typography>
                    )}
                    </Box>
                </Box>
                {loading && <Loader />}
              </Card>
              <Grid>
            </Grid>
            <Box >
              <Card sx={{overflow:'scroll', height:'100vh'}}>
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
            <Card sx={{overflow:'scroll', height:'100vh'}}>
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
