'use client';

import * as React from 'react';
import { useState, useEffect } from 'react';
import { useForm, Controller, SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Alert from '@mui/material/Alert';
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
import { fetchCrops } from '@/lib/apifetch/cropFetch';
import FormHelperText from '@mui/material/FormHelperText';
import { Crop } from '@/types/crop';
import dayjs, { Dayjs } from 'dayjs';
import { z as zod } from 'zod';
import { Avatar, Badge, Typography } from '@mui/material';
import { PickersDay, PickersDayProps } from "@mui/x-date-pickers";
import { Loader } from '@/components/loader/laoder';
import {  fetchScoutingGrape, fetchScoutingGrapeDate, saveScoutingGrape } from '@/lib/apifetch/scoutinggrape';
import { Box } from '@mui/system';
import { Table, TableBody, TableCell, TableHead, TableRow } from '@mui/material';

// Define form data types
const schema = zod.object({
  crop_id: zod.coerce.string().min(1, { message: 'Crop selection is required' }),
  date: zod.string().min(1, { message: 'Activity date is required' }),
  crop_stage: zod.string().min(0, {message: 'At least one crop stage is required' }),
  row_number: zod.coerce.number().min(1, { message: 'Number of row_number is required' }),
  plant_number: zod.coerce.number().min(1, { message: 'Number of plant_number is required' }),
  disease: zod.array(zod.string()),
  severity: zod.array(zod.string()),
  ndvi1: zod.coerce
    .number()
    .min(0.1, { message: 'NDVI 1 must be at least 0.1' })
    .max(1.0, { message: 'NDVI 1 must not exceed 1.0' })
    .optional(),
  ndvi2: zod.coerce
    .number()
    .min(0.1, { message: 'NDVI 1 must be at least 0.1' })
    .max(1.0, { message: 'NDVI 1 must not exceed 1.0' })
    .optional(),
  ndvi3: zod.coerce
    .number()
    .min(0.1, { message: 'NDVI 1 must be at least 0.1' })
    .max(1.0, { message: 'NDVI 1 must not exceed 1.0' })
    .optional(),
}).passthrough();

export type Values = zod.infer<typeof schema> & {
  [key: string]: any;
};

interface ScoutingData {
  id:number
  row_number:number
  plant_number:number
  ndvi1:number
  ndvi2:number
  ndvi3:number
  disease: string[]
  severity: string[]
  updatedAt:string
}
interface BPCDate {
  date: string;
}


export default function Grape() {
  const [cropList, setCropList] = useState<Crop[]>([]);
  const [isPending, setIsPending] = useState<boolean>();
  const [successAlert, setSuccessAlert] = useState<boolean>(false);
  const [duplicateAlert, setDuplicateAlert] = useState<boolean>(false);
  const [failAlert, setFailAlert] = useState<boolean>(false);
  const [diseaseFields, setDiseaseFields] = useState([{ disease: '', severity: '' }]);
  const [cropStage, setCropStage] = useState<string>()
  const [showDropdown, setShowDropdown] = useState(true);
  const [scoutingData, setScoutingData] = useState<ScoutingData[]>([])
  const [showMessage, setShowMessage] = useState<boolean>(false);
  const [showLoading, setShowLoading] = useState<boolean>(false);
  const [targetDates, setTargetDates] = React.useState<string[]>([])

  

  const { control, handleSubmit, reset,setValue, watch, formState: { isSubmitSuccessful, errors } } = useForm<Values>({
    defaultValues: {
      crop_id: '',
      date: '',
      crop_stage:'',
      row_number: undefined,
      plant_number: undefined,
      disease: [''],
      severity: [''],
      ndvi1:undefined,
      ndvi2:undefined,
      ndvi3:undefined,
    },
    resolver: zodResolver(schema),
  });


  const cropStageOption = ['Transplanting' , 'Vegetative',  'Flowering and fruiting',  'Harvest & Post-harvest']
  // const diseaseOptions = ['Aphids', 'Thrips', 'Whitefly','Mites', 'Fruit borer', 'Pod borer','Leaf miner', 'Cutworms', 'Shoot and fruit borer','Jassids', 'Jassids', 'Anthracnose/Die-back','Fusarium wilt', 'Powdery mildew', 'Cercospora leaf spot','Alternaria blight', 'Collar rot', 'Sclerotinia rot','Bacterial leaf spot', 'Bacterial wilt', 'Bacterial soft rot','Grape leaf curl virus ', 'Tobacco mosaic virus', 'Cucumber mosaic virus','Tomato spotted wilt virus', 'Pepper vein banding virus', 'Grape veinal mottle virus'];
  const diseaseOptions=['Mealybugs','Thrips','Grapevine flea beetle','Stem borer','Jassids','Aphids','Mites','Fruit flies','Stem girdler','Leafhoppers','Leaf eating catterpillars','Grape Leaf Roller & Folder',
    'Powdery mildew','Downy mildew','Anthracnose','Black rot','Alternaria rot','Fusarium wilt','Botrytis bunch rot/ grey mold',
    'Rust disease','Cercospora leaf spot','Bacterial canker','Crown gall','Pierce’s disease','Bacterial leaf spot',
    'Grapevine fan leaf virus','Grapevine leafroll associated virus','Grapevine fleck virus','Grapevine virus A','Grapevine virus B'
  ]
  


  useEffect(() => {
    setShowLoading(true)
    setShowMessage(false)
    setScoutingData([])
    const crop_id = watch('crop_id');
    const date = watch('date');
    if (crop_id && date) {
      setIsPending(true)
      const fetchGrapeScoutingData = async () => {
        const res = await fetchScoutingGrape(crop_id, date);
        if (res?.data.length >= 1) {
          setShowLoading(false)
          const fetchedCropStage = res?.data[0].crop_stage;
          console.log(fetchedCropStage);
          setCropStage(fetchedCropStage);
          setShowDropdown(false);
          setScoutingData(res.data)
          setValue('crop_stage', fetchedCropStage);
          setIsPending(false)
        } else { 
          setShowLoading(false)
          setShowMessage(true)
          console.log("no");
          setValue('crop_stage','')
          setShowDropdown(true);
          setIsPending(false)
        }
      };
      fetchGrapeScoutingData();
    }
  }, [watch('crop_id'), watch('date')]);

  
  const fetchGrapeScoutingData = async () => {
    setShowLoading(true)
    setShowMessage(false)
    setScoutingData([])
    const crop_id = watch('crop_id');
    const date = watch('date');
    console.log(crop_id)
    console.log(date)
    const res = await fetchScoutingGrape(crop_id, date);
    if(res?.data.length >= 1) {
      setShowLoading(false)
      console.log("11")
      setScoutingData(res.data)
    }
    else{
      setShowLoading(false)
      setShowMessage(true)
      setScoutingData([])
      console.log("faild to load previous data")
    }
  }

  useEffect(() => {
    const fetchCrop = async () => {
      const res = await fetchCrops();
      if (res?.success) {
        const grapeCrops = res?.crop?.filter((crop: Crop) => crop.crop_name === 'Grape');
        setCropList(grapeCrops);
      }
    };
    fetchCrop();
  }, []);


  const onSubmit: SubmitHandler<Values> = async (data) => {
    setIsPending(true);
    try {
      console.log(data);
      const res = await saveScoutingGrape(data);
      console.log(res);
      if (res?.data?.success) {
        setSuccessAlert(true);
        fetchGrapeScoutingData()
        setTimeout(() => setSuccessAlert(false), 2000);
      } else {
        setFailAlert(true);
        setTimeout(() => setFailAlert(false), 2000);
      }
    }
    catch (err) {
      console.log(err);
    }
    finally {
      setIsPending(false)
    }
  }
  
  useEffect(() => {
    if (isSubmitSuccessful) {
      
      const currentValues = watch();
  
      reset({
        crop_id: currentValues.crop_id, 
        date: currentValues.date,       
        crop_stage: currentValues.crop_stage, 
        row_number: undefined,
        plant_number: undefined,
        disease: [''],
        severity: [''],
        ndvi1: undefined,
        ndvi2: undefined,
        ndvi3: undefined,
      });
  
      setDiseaseFields([{ disease: '', severity: '' }]); 
    }
  }, [isSubmitSuccessful, reset, watch]);
  

  const addDiseaseField = () => {
    setDiseaseFields([...diseaseFields, { disease: '', severity: '' }]);
  };

  const removeDiseaseField = (index: number) => {
    const newFields = [...diseaseFields];
    newFields.splice(index, 1);
    setDiseaseFields(newFields);
  };


  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    const year = date.getFullYear();
    const month = (`0${date.getMonth() + 1}`).slice(-2); // Get month and ensure it's 2 digits
    const day = (`0${date.getDate()}`).slice(-2); // Get day and ensure it's 2 digits

    return `${year}-${month}-${day}`;
  };

  useEffect(() => {
    const fetchBpcDate = async () => {
      const farm_id = watch('crop_id')
      console.log(watch('crop_id'))
      if (farm_id != undefined ) {
         const res = await fetchScoutingGrapeDate(farm_id);
         console.log(res)
         const formattedDates: string[] = res?.bpc?.map((item: BPCDate) => formatDate(item.date));
         setTargetDates(formattedDates)
      }
    }
    fetchBpcDate();
  }, [watch('crop_id')]);

  const renderDayWithBadge = (
    day: Dayjs,
    selectedDates: Dayjs[] | null,
    props: PickersDayProps<Dayjs>
  ) => {
    const isSpecialDate = (targetDates || []).some((targetDate) =>
      day.isSame(targetDate, "date")
    );

    return (
      <Badge
        badgeContent={isSpecialDate ? "" : null}
        color="primary"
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


  return (
    <>
     <form onSubmit={handleSubmit(onSubmit)}>
        <Card>
          <CardHeader subheader="Fill the Grape Scouting Data" title="Scouting Grape farm" />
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
                      <InputLabel>Farm</InputLabel>
                      <Select {...field} label="Farmer">
                        {cropList.length > 0 ? cropList.map((el) => (
                          <MenuItem key={el.id} value={el.farm_id}>{el.farm_name}</MenuItem>
                        )) : <MenuItem disabled>Grape crop not found</MenuItem>}
                      </Select>
                      {errors.crop_id && <FormHelperText>{errors.crop_id.message}</FormHelperText>}
                    </FormControl>
                  )}
                />
              </Grid>

              {/* Activity Date */}
              <Grid size={{ sm: 6, xs: 12 }}>
                <Controller
                  name="date"
                  control={control}
                  render={({ field }) => (
                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                      <DatePicker
                        {...field}
                        label="Activity Date"
                        onChange={(date) => field.onChange(date ? date.toDate().toDateString() : null)}
                        value={field.value ? dayjs(field.value) : null}
                        slots={{
                          day: (props) => renderDayWithBadge(props.day, null, props),
                        }}
                      />
                    </LocalizationProvider>
                  )}
                />
                {errors.date && <FormHelperText>{errors.date.message}</FormHelperText>}
              </Grid>

              {showDropdown ?
               <Grid size={{ sm: 6, xs: 12 }}>
               <Controller
                 name="crop_stage"
                 control={control}
                 render={({ field }) => (
                   <FormControl fullWidth>
                     <InputLabel>Crop Stage</InputLabel>
                     <Select {...field} label={`Crop stage`}>
                       {cropStageOption.length > 0 ? cropStageOption.map((el) => (
                         <MenuItem key={el} value={el}>{el}</MenuItem>
                       )) : <MenuItem disabled>No crop stage options</MenuItem>}
                     </Select>
                     {errors.crop_stage && <FormHelperText>{errors.crop_stage.message}</FormHelperText>}
                   </FormControl>
                 )}
               />
             </Grid>
             : <Grid size={{ sm: 6, xs: 12 }}>
             <Controller
               name="crop_stage"
               control={control}
               render={({ field }) => (
                 <FormControl fullWidth>
                   <TextField {...field}  type="string" fullWidth value={cropStage} />
                   {errors.crop_stage && <FormHelperText>{errors.crop_stage.message}</FormHelperText>}
                 </FormControl>
               )}
             />
         
           </Grid>
            }
           </Grid>
                         
          </CardContent>  
        </Card>
        <Card sx={{marginTop:'15px'}}>
          <CardContent>
            <Grid container spacing={3}>
              {/* Row number*/}
            <Grid size={{ sm: 6, xs: 12 }}>
              <Controller
                name="row_number"
                control={control}
                render={({ field }) => (
                  <TextField slotProps={{htmlInput:{min:1}}} {...field} label="Row Number" type="number" fullWidth value={field.value ?? ''} />
                )}
              />
              {errors.row_number && <FormHelperText>{errors.row_number.message}</FormHelperText>}
            </Grid>

            {/* Number of plant_number */}
            <Grid size={{ sm: 6, xs: 12 }}>
              <Controller
                name="plant_number"
                control={control}
                render={({ field }) => (
                  <TextField slotProps={{htmlInput:{min:1}}} {...field} label="Plant Number" type="number" fullWidth value={field.value ?? ''} />
                )}
              />
              {errors.plant_number && <FormHelperText>{errors.plant_number.message}</FormHelperText>}
            </Grid>

                          {/* Disease and Severity Fields */}
                          {diseaseFields.map((field, index) => (
                <React.Fragment key={index}>
                  <Grid size={{ sm: 6, xs: 12 }}>
                    <Controller
                      name={`disease.${index}`}
                      control={control}
                      render={({ field }) => (
                        <FormControl fullWidth>
                          <InputLabel>Disease {index + 1}</InputLabel>
                          <Select {...field} label={`Disease ${index + 1}`}>
                            {diseaseOptions.length > 0 ? diseaseOptions.map((el) => (
                              <MenuItem key={el} value={el}>{el}</MenuItem>
                            )) : <MenuItem disabled>No disease options</MenuItem>}
                          </Select>
                          {errors.disease?.[index] && <FormHelperText>{errors.disease[index]?.message}</FormHelperText>}
                        </FormControl>
                      )}
                    />
                  </Grid>

                  <Grid size={{ sm: 6, xs: 12 }}>
                    <Controller
                      name={`severity.${index}`}
                      control={control}
                      render={({ field }) => (
                        <TextField {...field} label={`Severity of disease ${index + 1} in percentage` } type="number" fullWidth value={field.value ?? ''}/>
                      )}
                    />
                    {errors.severity?.[index] && <FormHelperText>{errors.severity[index]?.message}</FormHelperText>}
                  </Grid>

                  {index > 0 && (
                    <Grid size={12}>
                      <Button variant="outlined" color="error" onClick={() => removeDiseaseField(index)}>Remove Disease {index + 1}</Button>
                    </Grid>
                  )}
                </React.Fragment>
              ))}

            <Grid size={12}>
                <Button variant="outlined" onClick={addDiseaseField}>Add Another Disease</Button>
            </Grid>  
            <Grid size={{ sm: 6, xs: 12 }}>
              <Controller
                name="ndvi1"  
                control={control}
                render={({ field }) => (
                  <TextField slotProps={{htmlInput:{min:0.1,max:1.0,step:0.01}}} 
                  {...field} label="NDVI 1" type="number" fullWidth value={field.value ?? ''} />
                )}
              />
              {errors.ndvi1 && <FormHelperText>{errors.ndvi1.message}</FormHelperText>}
            </Grid>

            <Grid size={{ sm: 6, xs: 12 }}>
              <Controller
                name="ndvi2"
                control={control}
                
                render={({ field }) => (
                  <TextField slotProps={{htmlInput:{min:0.1,max:1.0,step:0.01}}}  {...field} label="NDVI 2" type="number" fullWidth value={field.value ?? ''} />
                )}
              />
              {errors.ndvi2 && <FormHelperText>{errors.ndvi2.message}</FormHelperText>}
            </Grid>

            <Grid size={{ sm: 6, xs: 12 }}>
              <Controller
                name="ndvi3"
                control={control}
                render={({ field }) => (
                  <TextField slotProps={{htmlInput:{min:0.1,max:1.0,step:0.01}}}  {...field} label="NDVI 3" type="number" fullWidth value={field.value ?? ''} />
                )}
              />
              {errors.ndvi3 && <FormHelperText>{errors.ndvi3.message}</FormHelperText>}
            </Grid>
            </Grid>
          </CardContent>
        </Card>
        {successAlert && <Alert color="success">Data Saved Successfully</Alert>}
              {duplicateAlert && <Alert color="warning">Crop Already Registered</Alert>}
              {failAlert && <Alert color="warning">Could Not Save the Data</Alert>}
        <Grid sx={{ marginTop: '10px', display: 'flex', justifyContent: 'flex-end' }}>
                <Button variant="contained" type="submit">Save</Button>
        </Grid>
        {isPending && <Loader />}
      </form>
      <Box marginTop={1}>
            <Card sx={{overflow:'scroll', height:'40vh'}}>
              <Divider />
              <Table stickyHeader>
              {!scoutingData.length&&showMessage?<caption>Scouting has not been done yet.</caption>:<></>}
              {showLoading?<caption>Loading...</caption>:<></>}
                <TableHead sx={{ position: 'sticky', top: 0}}>
                <TableRow>
                    <TableCell sx={{fontWeight:'bold', color: '#000000 !important'}}  align="center" colSpan={6}>Scouting Details</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell sx={{color: '#000000 !important'}}>Row number</TableCell>
                    <TableCell sx={{color: '#000000 !important'}}>Plant number</TableCell>
                    <TableCell sx={{color: '#000000 !important'}}>NDMI 1</TableCell>
                    <TableCell sx={{color: '#000000 !important'}}>NDMI 2</TableCell>
                    <TableCell sx={{color: '#000000 !important'}}>NDMI 3</TableCell>
                    <TableCell sx={{color: '#000000 !important'}}>Disease (Severity)</TableCell>

                  </TableRow>
                </TableHead>
                <TableBody>
                    {scoutingData && scoutingData
                      .sort((a, b) => dayjs(b.updatedAt).isBefore(dayjs(a.updatedAt)) ? -1 : 1)
                      .map((farm) => {
                        return (
                          <TableRow key={farm.id}>
                            <TableCell>{farm.row_number}</TableCell>
                            <TableCell>{farm.plant_number}</TableCell>
                            <TableCell>{farm.ndvi1}</TableCell>
                            <TableCell>{farm.ndvi2}</TableCell>
                            <TableCell>{farm.ndvi3}</TableCell>
                            <TableCell>
                              {farm.disease
                                .map((disease, index) => {
                                  const severity = farm.severity[index];
                                  return `${disease} (${severity}%)`; 
                                })
                                .join(', ')}
                            </TableCell>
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
