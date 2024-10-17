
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
import activityflow from './activityFlow';
import FormHelperText from '@mui/material/FormHelperText';
import { Crop, Cropnames, Variety } from '@/types/crop';
import dayjs, { Dayjs } from 'dayjs';
import { z as zod } from 'zod'
import { LinearProgress } from '@mui/material';
import { Loader } from '@/components/loader/laoder';
import { Box } from '@mui/system';
import { saveFieldActivityChilli } from '@/lib/apifetch/farmactivitychilli';
// export const metadata = { title: `BPC | ${config.site.name}` } satisfies Metadata;
// Define form data types
const schema = zod.object({
  crop_id: zod.coerce.string().min(1, { message: 'Crop selection is required' }),
  activity_date: zod.string().min(1,{ message: 'activity date is required' }),
  activity: zod.string().min(1, { message: 'Activity is required' }),
  sub_activity: zod.string().min(1, { message: 'Sub activity is required' }).nullable(),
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
export default function RegisterCrop() {
  const [cropList, setCropList] = useState<Crop[]>([]);
  const [isPending, setIsPending] = useState<boolean>();
  const [successAlert, setSuccessAlert] = useState<boolean>(false);
  const [duplicateAlert, setDuplicateAlert] = useState<boolean>(false);
  const [failAlert, setFailAlert] = useState<boolean>(false);
  const [progress, setProgress] = useState<number>(0);
  const [activityData, setActivityData] = useState<{ [key: string]: any }>({});  // contains total data of farm activites
  const [subActivityData, setSubActivityData] = useState([]); // contains list of subactivity based on the activity selected
  const [isProgressVisible, setProgressVisible] = useState<boolean>(false); 
  const [dynamicData,setDynamicData] = useState<DynamicDataItem[]>([]);
  const [showSaveAlert,setSaveShowAlert]= useState<boolean>(false);

  const { control, handleSubmit, reset, setValue, watch, formState, formState: { isSubmitSuccessful }, formState: { errors } } = useForm<Values>({
    defaultValues: {
      crop_id: '',
      activity_date: '',
      activity:'',
      sub_activity:null,
    }, resolver: zodResolver(schema)
  });

  // Fetch crops when a farm is selected
  useEffect(() => {
      const fetchCrop = async () => {
        const res = await fetchCrops();
        console.log(res)
        if (res?.success) {
          const chiliCrops = res?.crop?.filter((crop: Crop) => crop.crop_name === 'Chilli');
          setCropList(chiliCrops);
          setProgress(100);
          setTimeout(() => {
            setProgressVisible(false);
          }, 500)
        }
      };
      fetchCrop();
      setActivityData(()=>activityflow());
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



  const onSubmit: SubmitHandler<Values> = async (data) => {
    setIsPending(true);
    setSaveShowAlert(false);
    try {
      console.log(data);
      const res = await saveFieldActivityChilli(data);
      console.log(res);
      if (res?.data?.success) {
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
      reset({
        crop_id: '',
        activity_date: undefined,
        activity:'',
        sub_activity:null,
      });
    }
  }, [formState.isSubmitSuccessful, reset])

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
                  <FormControl fullWidth>
                    <InputLabel>Choose Crop</InputLabel>
                    <Select {...field} label="Farmer">
                      {cropList.length > 0 ? cropList.map((el) => (
                        <MenuItem key={el.id} value={el.farm_id}>{el.farm_name}</MenuItem>
                      )) : <MenuItem disabled>Chilli crop not found</MenuItem>}
                    </Select>
                    {errors.crop_id && <FormHelperText>{errors.crop_id.message}</FormHelperText>}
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
        <Button onClick={() => setSaveShowAlert(true)} variant="contained">Submit</Button>
        {isPending && <Loader />}
      </Box>
      </Card>
    </form>
    </>
  );
}
// in training and pruning, staking,earthing there are no subactivites