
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
import Select from '@mui/material/Select';
import Grid from '@mui/material/Grid2';
import TextField from '@mui/material/TextField';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { fetchCrops, fetchvariety, saveCrop } from '@/lib/apifetch/cropFetch';
import FormHelperText from '@mui/material/FormHelperText';
import { Crop, Cropnames, Variety } from '@/types/crop';
import dayjs, { Dayjs } from 'dayjs';
import { z as zod } from 'zod'
import { IconButton, LinearProgress, Table, TableBody, TableCell, TableHead, TableRow } from '@mui/material';
import { Loader } from '@/components/loader/laoder';
import { Box } from '@mui/system';
import { deleteGrapeFieldActivity, fetchGrapeFieldActivity, saveFieldActivityChilli, saveFieldActivityGrape } from '@/lib/apifetch/farmactivitychilli';
import grapeActivityFlow from './grapeActivityFlow';
import DeleteIcon from '@mui/icons-material/Delete';

// export const metadata = { title: `BPC | ${config.site.name}` } satisfies Metadata;
// Define form data types
const schema = zod.object({
  crop_id: zod.coerce.string().min(1, { message: 'Crop selection is required' }),
  activity_date: zod.string().min(1,{ message: 'activity date is required' }),
  activity: zod.string().min(1, { message: 'Activity is required' }),
  sub_activity: zod.string().min(1, { message: 'Sub activity is required' }).nullable(),
  implement: zod.string().optional().nullable(),
  sowing_method: zod.string().optional().nullable(),
  method_of_application: zod.string().optional().nullable(),
  sprayer_type: zod.string().optional().nullable(),
  equipment: zod.string().optional().nullable(),
  type_of_pruning: zod.string().optional().nullable(),
  manuring_type: zod.string().optional().nullable(),
}).passthrough();
export type Values = zod.infer<typeof schema>& {
  [key: string]: any;
};
interface DynamicDataItem {
  title: string;
  field: string;
  type: string;
  dropdown?: string[]; // Optional, since not all items may have a dropdown
}

interface FieldActivityData {
  id:number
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
  scions_number:string,
  rootstocks_number:string,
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
  pruning_type:string,
  text_data:string;
  storage_cost:string;
  methodology:string;
  manuring_type:string;
  fertiliser_type:string;
  growth_regulator:string;
  nutrient:string;
  description:string;
  type_of_pruning:string;
  equipment:string;
  quantity:string;
}

export default function GrapeFieldActivity() {
  const [cropList, setCropList] = useState<Crop[]>([]);
  const [isPending, setIsPending] = useState<boolean>();
  const [successAlert, setSuccessAlert] = useState<boolean>(false);
  const [duplicateAlert, setDuplicateAlert] = useState<boolean>(false);
  const [failAlert, setFailAlert] = useState<boolean>(false);
  const [progress, setProgress] = useState<number>(0);
  const [activityData, setActivityData] = useState<{ [key: string]: any }>({});  
  const [subActivityData, setSubActivityData] = useState([]);
  const [isProgressVisible, setProgressVisible] = useState<boolean>(false); 
  const [dynamicData,setDynamicData] = useState<DynamicDataItem[]>([]);
  const [showSaveAlert,setSaveShowAlert]= useState<boolean>(false);
  const [fieldActivity, setFieldActivity] = useState<FieldActivityData[]>([]);
  const [farmId, setFarmId] = useState<number | null>(null);

  const { control, handleSubmit, reset, setValue, watch, formState, formState: { isSubmitSuccessful }, formState: { errors } } = useForm<Values>({
    defaultValues: {
      crop_id: '',
      activity_date: '',
      activity:'',
      sub_activity:null,
      implement:null,
      sowing_method:null,
      method_of_application:null,
      sprayer_type:null,
      equipment:null,
      type_of_pruning:null,
      manuring_type:null,

    }, resolver: zodResolver(schema)
  });

  // Fetch crops when a farm is selected
  useEffect(() => {
      const fetchCrop = async () => {
        const res = await fetchCrops();
        console.log(res)
        if (res?.success) {
          const GrapeCrops = res?.crop?.filter((crop: Crop) => crop.crop_name === 'Grape');
          console.log(GrapeCrops)
          setCropList(GrapeCrops);
          setProgress(100);
          setTimeout(() => {
            setProgressVisible(false);
          }, 500)
        }
      };
      fetchCrop();
      setActivityData(()=>grapeActivityFlow());
  }, []);

   // Fetch crops when a farm is selected
   useEffect(() => {
    const fetchSubActivity = async () => {
      setDynamicData([])
      const activity = watch('activity');
      if(activity.length)
      {
      var sub=activityData[activity]
      console.log(sub["subactivity"])
      if(sub["subactivity"]==undefined)
      setDynamicData(activityData[activity][activity])
      setSubActivityData(sub['subactivity']);
      }
      
    };
    fetchSubActivity();
}, [watch('activity')]);

useEffect(() => {
  const fetchDynamicData = async () => {
    const activity = watch('activity');
    const subActivity = watch('sub_activity');
    console.log(subActivity)
    if(subActivity&&activity.length)
    {
    var dyna1=activityData[activity][subActivity]
    console.log(dyna1)
    setDynamicData(dyna1);
    }
    
  };
  fetchDynamicData();
}, [watch('sub_activity')]);

const getFieldActivityData = async () => {
  setFieldActivity([]);
 const cropID= watch('crop_id')
 try {
   const response = await fetchGrapeFieldActivity();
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

   } else {
     setFieldActivity([]);
   }
 } catch (error) {
   console.error('Error fetching faild activity data:', error);
   setFieldActivity([]);
 }
};

useEffect(() => {
  getFieldActivityData();
}, [watch('crop_id')]);

const downloadFieldActivity = () => {
  const id = watch('crop_id');
  const fileName = `${id}_field_activity_data.csv`;
  
  const excludedKeys = [
    'farm_id', 'formatted_date', 'farm_name', 'crop_name'
  ];

  const csvRows = [
    ['Date', 'Activity', 'Sub Activity', 'Details'], // Header
    ...fieldActivity.map(farm => {
      const date = dayjs(farm.activity_date).format("DD/MM/YYYY");
      const activity = farm.activity;
      const subActivity = farm.sub_activity || 'N/A';

      const details = Object.entries(farm)
        .filter(([key]) => !excludedKeys.includes(key) && key !== 'activity' && key !== 'sub_activity' && key !== 'activity_date')
        .map(([key, value]) => {
          const formattedKey = key.replace(/_/g, ' ').replace(/\b\w/g, (char) => char.toUpperCase());
          return `${formattedKey} (${value})`;
        })
        .join(', ');

      return [date, activity, subActivity, details];
    })
  ];

  const csvContent = "data:text/csv;charset=utf-8," + csvRows.map(e => e.join(",")).join("\n");
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  link.setAttribute("download", fileName);
  document.body.appendChild(link); // Required for Firefox
  link.click();
  document.body.removeChild(link);
};


  const onSubmit: SubmitHandler<Values> = async (data) => {
    setIsPending(true);
    setSaveShowAlert(false);
    try {
      console.log(data);
      console.log(farmId)
      data.farm_id=farmId;
      console.log(data)
      const res = await saveFieldActivityGrape(data);
      console.log(res);
      if (res?.data?.success) {
        getFieldActivityData();
        setSuccessAlert(true);
        setTimeout(() => setSuccessAlert(false), 2000);
      } else {
        setFailAlert(true);
        setTimeout(() => setFailAlert(false), 2000);
      }

      if (res?.data?.duplicates) {
        setDuplicateAlert(true);
        setTimeout(() => setDuplicateAlert(false), 2000);
      }
    }
    catch (err) {
      console.log(err);
    }
    finally {
      setIsPending(false)
    }
  }

  React.useEffect(() => {
    if (formState.isSubmitSuccessful) {

      const currentValues = watch();

      reset({
        crop_id: currentValues.crop_id,
        activity_date: currentValues.activity_date,
        activity:currentValues.activity,
        sub_activity:null,
        implement:null,
        sowing_method:null,
        method_of_application:null,
        sprayer_type:null,
        equipment:null,
        type_of_pruning:null,
        manuring_type:null,
      });
    }
  }, [formState.isSubmitSuccessful, reset, watch])

  const handleDelete = async(id:number) => {
    if (window.confirm("Are you sure you want to delete this activity?")) {
      try{
        const res = await deleteGrapeFieldActivity(id)
        console.log(res)
        if(res?.data?.success==true){
          setFieldActivity((prevActivities) =>
            prevActivities.filter((activity) => activity.id !== id)
          );
        }
      }
      catch(err){
        console.log(err)
      }
    }
  };

  return (
    <>
        {isProgressVisible && <LinearProgress variant='determinate' value={progress} />}
    <form onSubmit={handleSubmit(onSubmit)}>
      <Card>
        <CardHeader subheader="Fill the farm activity performed systematically" title="Farm Activity" />
        <Divider />
        <CardContent>
        <Grid container spacing={3}>
            {/* Crop Dropdown */}
            <Grid size={{ sm: 6, xs: 12 }}>
              <Controller
                name="crop_id"
                control={control}
                render={({ field }) => (
                  <FormControl fullWidth error={!!errors.crop_id}>
                    <InputLabel>Choose Crop</InputLabel>
                    <Select
                      {...field}
                      label="Choose Crop"
                      onChange={(e) => {
                        field.onChange(e)

                        const selectedCrop = cropList.find(
                          (el:any) => el.id === e.target.value
                        )

                        if (selectedCrop) {
                          setFarmId(selectedCrop.farm_id)
                        }
                      }}
                    >
                      {cropList.length > 0 ? (
                        cropList.map((el) => (
                          <MenuItem key={el.id} value={el.id}>
                            {el.farm_name}
                          </MenuItem>
                        ))
                      ) : (
                        <MenuItem disabled>Chilli crop not found</MenuItem>
                      )}
                    </Select>

                    {errors.crop_id && (
                      <FormHelperText>{errors.crop_id.message}</FormHelperText>
                    )}
                  </FormControl>
                )}
              />
            </Grid>

            {/* Activity Date Dropdown */}
            <Grid size={{ sm: 6, xs: 12 }}>
                  <Controller
                    name="activity_date"
                    control={control}
                    render={({ field }) => (
                      <LocalizationProvider dateAdapter={AdapterDayjs}>
                        <DatePicker
                          {...field}
                          label="Activity Date"
                          onChange={(date) => field.onChange(date ? date.toDate().toDateString() : null)}
                          value={field.value ? dayjs(field.value) : null}
                        />
                      </LocalizationProvider>
                    )}
                  />
                  {errors.activity_date && <FormHelperText>{errors.activity_date.message}</FormHelperText>}
                </Grid>

            {/* Crop Dropdown */}
            <Grid size={{ sm: 6, xs: 12 }}>
              <Controller
                name="activity"
                control={control}
                render={({ field }) => (
                  <FormControl fullWidth>
                    <InputLabel>Activity</InputLabel>
                    <Select {...field} label="Crop">
                      {activityData  ? Object.keys(activityData).map((el) => (
                        <MenuItem key={el} value={el}>{el}</MenuItem>
                      )) : <MenuItem disabled>Activity not present</MenuItem>}
                    </Select>
                    {errors.activity && <FormHelperText>{errors.activity  .message}</FormHelperText>}
                  </FormControl>
                )}
              />
            </Grid>

            {/* Sub Activity Dropdown */}
            {subActivityData?<Grid size={{ sm: 6, xs: 12 }}>
              <Controller
                name="sub_activity"
                control={control}
                render={({ field }) => (
                  <FormControl fullWidth>
                    <InputLabel>Sub Activity</InputLabel>
                    <Select {...field} label="Variety">
                      {subActivityData?.length > 0 ? subActivityData.map((el) => (
                        <MenuItem key={el} value={el}>{el}</MenuItem>
                      )) : <MenuItem disabled>sub activity not present </MenuItem>}
                    </Select>
                    {errors.sub_activity && <FormHelperText>{errors.sub_activity.message}</FormHelperText>}
                  </FormControl>
                )}
              />
            </Grid>:<></>}
            {dynamicData && dynamicData.map((el) =>
                  el.type === 'drop_down' ? (
                   <Grid size={{ sm: 6, xs: 12 }}>
                    <Controller
                        name={el.field}
                        control={control}
                        render={({ field }) => (
                        <FormControl fullWidth>
                          <InputLabel>{el?.title}</InputLabel>
                          <Select {...field} label={el.title}>
                            {el.dropdown  ? el.dropdown.map((el) => (
                              <MenuItem key={el} value={el}>{el}</MenuItem>
                            )) : <MenuItem disabled>Data not present</MenuItem>}
                          </Select>
                          {errors.activity && <FormHelperText>{errors.activity.message}</FormHelperText>}
                        </FormControl>
                      )}
                    />
                    </Grid>
                  ) : (
                    <Grid size={{ sm: 6, xs: 12 }}>
                      <Controller
                        name={el.field}
                        control={control}
                        render={({ field }) => (
                          <TextField slotProps={{htmlInput:{min:1}}} {...field} label={el?.title}type="text" fullWidth value={field.value ?? ''} />
                        )}
                      />
                      {errors.activity && <FormHelperText>{errors.activity.message}</FormHelperText>}
                    </Grid>
                  )
                )}
            </Grid>
        </CardContent>
        <Divider />
        {/* <CardActions sx={{ justifyContent: 'flex-end' }}>
          <Button disabled={isPending} variant="contained" type="submit">Save Farm Activity</Button>
        </CardActions> */}
        {successAlert && <Alert color="success">Data Saved successfully</Alert>}
        {duplicateAlert && <Alert color="warning">Crop Already registred, map a new one</Alert>}
        {failAlert && <Alert color="warning">Couldn't save the data</Alert>}
        {showSaveAlert && <Alert severity="success" action={[<Button color="inherit" size="small" onClick={() => setSaveShowAlert(false)}>Decline</Button>, <Button color="inherit" size="small"  type='submit'>Continue</Button>]}>
        Do you want to submit the data?
      </Alert>}
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', marginTop: 1, marginBottom: 2 }}>
        <Button sx={{marginRight:2}} onClick={() => setSaveShowAlert(true)} variant="contained">Submit</Button>
        {isPending && <Loader />}
      </Box>
      </Card>
    </form>
    <Box marginTop={2}>
              <Card sx={{overflow:'scroll', height:'40vh'}}>
                <Divider />
                <Table stickyHeader>
                {!fieldActivity.length?<caption>Field activity has not been done yet.</caption>:<></>}
                  <TableHead sx={{ position: 'sticky', top: 0, zIndex:2}}>
                  <TableRow >
                      <TableCell sx={{fontWeight:'bold', color: '#000000 !important' , zIndex:2}}  align="center" colSpan={5}>Farm Activity Details</TableCell>
                    </TableRow>
                    <TableRow >
                      <TableCell sx={{color: '#000000 !important'}}>Date</TableCell>
                      <TableCell sx={{color: '#000000 !important'}}>Activity</TableCell>
                      <TableCell sx={{color: '#000000 !important'}}>Sub Activity</TableCell>
                      <TableCell sx={{color: '#000000 !important'}}>Details</TableCell>
                      <TableCell sx={{color: '#000000 !important'}}>Action</TableCell>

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
                            <TableCell>{dayjs(farm.activity_date).format("DD/MM/YYYY")}</TableCell>
                            <TableCell>{farm.activity}</TableCell>
                            {farm.sub_activity ? (
                              <TableCell>{farm.sub_activity}</TableCell>
                            ) : (
                              <TableCell>N/A</TableCell>
                            )}
                            <TableCell>{farmDetails}</TableCell>
                            <TableCell>
                              <IconButton onClick={() => handleDelete(farm.id)} color="error">
                                <DeleteIcon/>
                              </IconButton>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                  </TableBody>

                </Table>
              </Card>
              <Box sx={{ display: 'flex', justifyContent: 'flex-end', marginTop: 2 }}>
            <Button variant="outlined" onClick={downloadFieldActivity}>
              Download Field Activity Data
            </Button>
          </Box>
            </Box>
    </>
  );
}
