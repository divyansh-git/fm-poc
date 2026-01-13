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
import {  deleteScoutingGrapeData, editScoutingGrapeData, fetchScoutingGrape, fetchScoutingGrapeDate, saveScoutingGrape } from '@/lib/apifetch/scoutinggrape';
import { Box, Stack } from '@mui/system';
import { Table, TableBody, TableCell, TableHead, TableRow } from '@mui/material';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import Papa from 'papaparse';
import { fetchAllGrapeScoutingDataById } from '@/lib/apifetch/scoutingchilli';

// Define form data types
const schema = zod.object({
  crop_id: zod.coerce.string().min(1, { message: 'Crop selection is required' }),
  date: zod.string().min(1, { message: 'Activity date is required' }),
  crop_type: zod.string().min(0, {message: 'Choose Crop type' }),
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
  const [rows, setRows] = useState<ScoutingData[]>([])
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
  const [processedCsv, setProcessedCsv] = useState<string>('');
  const [farmId, setFarmId] = useState<number | null>(null);

  

  const { control, handleSubmit, reset,setValue, watch, formState: { isSubmitSuccessful, errors } } = useForm<Values>({
    defaultValues: {
      crop_id: '',
      date: '',
      crop_type:'',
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

  const columns: GridColDef<(typeof rows)[number]>[] = [
    {
      field: 'row_number',
      headerName: 'Row number',
      width: 150,
      editable: true,
      disableColumnMenu: true,
    },
    {
      field: 'plant_number',
      headerName: 'Plant number',
      width: 150,
      editable: true,
      sortable: false,
      disableColumnMenu: true,
    },
    {
      field: 'ndvi1',
      headerName: 'NDMI 1',
      width: 150,
      type: 'number',
      editable: true,
      sortable: false,
      disableColumnMenu: true,
    },{
      field: 'ndvi2',
      headerName: 'NDMI 2',
      type: 'number',
      width: 150,
      editable: true,
      sortable: false,
      disableColumnMenu: true,
    },{
      field: 'ndvi3',
      headerName: 'NDMI 3',
      type: 'number',
      width: 150,
      editable: true,
      sortable: false,
      disableColumnMenu: true,
    },{
      field: 'Disease (Severity)',
      headerName: 'Disease (Severity)',
      width: 400,
      editable: false,
      sortable: false,
      disableColumnMenu: true,
      valueGetter: (value, row) => {
        return row.disease
          .map((disease, index) => {
            const severity = row.severity[index];
            return `${disease} (${severity}%)`;
          })
          .join(', ') || '(';
      },
      
    },
    {
      field: 'actions',
      headerName: 'Actions',
      width: 180,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <Stack direction="row" spacing={1}>
          <Button
            variant="contained"
            color="primary"
            size="small"
            sx={{ mt: 1 }}
            onClick={() => handleGrapeEdit(params.row)}
          >
            Save
          </Button>
          <Button
            variant="contained"
            color="secondary"
            size="small"
            sx={{ mt: 1 }}
            onClick={() => handleGrapeDelete(params.row)}
          >
            Delete
          </Button>
        </Stack>
      ),
    },
    
  ];

  const handleGrapeEdit = async (row: ScoutingData) => {
    try {
        const response = await editScoutingGrapeData(row.id,row.row_number, row.plant_number,row.ndvi1, row.ndvi2, row.ndvi3)
        console.log(response)
    }
    catch(err){
      console.log(err)
    }
  };

  const handleGrapeDelete = async(row: ScoutingData) => {
    try{
      const response = await deleteScoutingGrapeData(row.id)
      console.log(response)
      if (response.data.success==true) {
        setRows((prevRows) => prevRows.filter((r) => r.id !== row.id));
        setScoutingData((prevData) => prevData.filter((r) => r.id !== row.id));
      }
    }
    catch(err)
    {
      console.log(err)
    }
  };


  const cropTypeOption = ['Forward Pruning' , 'Backward Pruning']
  const cropStageOption = {'Forward Pruning':['Fruit (Forward) Pruning' , 'Bud Swelling & Sprouting',  'Shoot Development',  'Flowering Stage','Berry Setting','Berry Development & Maturation','Veraison','Ripening to Harvest'],'Backward Pruning':['Foundation (Back) Pruning','Shoot Growth','Fruit Bud Differentiation','Cane Maturity & Bud Development','Leaf senescence']}
  // const diseaseOptions = ['Aphids', 'Thrips', 'Whitefly','Mites', 'Fruit borer', 'Pod borer','Leaf miner', 'Cutworms', 'Shoot and fruit borer','Jassids', 'Jassids', 'Anthracnose/Die-back','Fusarium wilt', 'Powdery mildew', 'Cercospora leaf spot','Alternaria blight', 'Collar rot', 'Sclerotinia rot','Bacterial leaf spot', 'Bacterial wilt', 'Bacterial soft rot','Grape leaf curl virus ', 'Tobacco mosaic virus', 'Cucumber mosaic virus','Tomato spotted wilt virus', 'Pepper vein banding virus', 'Grape veinal mottle virus'];
  const diseaseOptions=['Mealybugs','Thrips','Grapevine flea beetle','Stem borer','Jassids','Aphids','Mites','Fruit flies','Stem girdler','Leafhoppers','Leaf eating catterpillars','Grape Leaf Roller & Folder',
    'Powdery mildew','Downy mildew','Anthracnose','Black rot','Alternaria rot','Fusarium wilt','Botrytis bunch rot/ grey mold',
    'Rust disease','Cercospora leaf spot','Bacterial canker','Crown gall','Pierce’s disease','Bacterial leaf spot',
    'Grapevine fan leaf virus','Grapevine leafroll associated virus','Grapevine fleck virus','Grapevine virus A','Grapevine virus B','Whiteflies'
  ]
  


  useEffect(() => {
    setRows([])
    setShowLoading(true)
    setShowMessage(false)
    setScoutingData([])
    setRows([])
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
          setRows(res.data)
          setScoutingData(res.data)
          setRows(res.data)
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
    setRows([])
    const crop_id = watch('crop_id');
    const date = watch('date');
    console.log(crop_id)
    console.log(date)
    const res = await fetchScoutingGrape(crop_id, date);
    if(res?.data.length >= 1) {
      setShowLoading(false)
      console.log("11")
      setScoutingData(res.data)
      setRows(res.data)
    }
    else{
      setShowLoading(false)
      setShowMessage(true)
      setScoutingData([])
      setRows([])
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

  const parseCustomArray = (value: string): string[] => {
    if (!value || value === '{""}') return [];
    const cleaned = value.replace(/^{|}$/g, '').replace(/""/g, '"');
    return cleaned
      .split(',')
      .map((item) => item.trim().replace(/^"|"$/g, ''))
      .filter(Boolean);
  };

  useEffect(()=>{
    const fetchAlldata = async() =>{
      const crop_id = watch('crop_id');
      try{
        const res =await fetchAllGrapeScoutingDataById(crop_id)
        console.log(res?.data?.data)
        try {
          const allDiseases = new Set<string>();
      
          const parsedRows = res?.data?.data.map((row:any) => {
            const diseases = Array.isArray(row.disease)
              ? row.disease
              : parseCustomArray(row.disease as unknown as string);
      
            const severities = Array.isArray(row.severity)
              ? row.severity.map((s:any) => parseInt(s, 10) || 0)
              : parseCustomArray(row.severity as unknown as string).map((s) => parseInt(s, 10) || 0);
      
            diseases.forEach((d:any) => allDiseases.add(d));
      
            return { ...row, diseases, severities };
          });
      
          const expandedRows = parsedRows.map((row:any) => {
            const base: any = { ...row };
            Array.from(allDiseases).forEach((disease) => {
              base[disease] = 0;
            });
      
            row.diseases.forEach((disease:any, i:any) => {
              base[disease] = row.severities[i] || 0;
            });

            if (base.date) {
              const dateObj = new Date(base.date);
              const day = String(dateObj.getDate()).padStart(2, '0');
              const month = String(dateObj.getMonth() + 1).padStart(2, '0'); // Month is 0-indexed
              const year = dateObj.getFullYear();
              base.date = `${day}/${month}/${year}`;
            }
      
            delete base.disease;
            delete base.severity;
            delete base.diseases;
            delete base.severities;
      
            return base;
          });
      
          const csv = Papa.unparse(expandedRows);
          setProcessedCsv(csv);
        } catch (error) {
          console.error('Failed to process scouting data:', error);
        }
      }
      catch(err){
        console.log(err)
      }
    }
    fetchAlldata()
  },[watch('crop_id')])


  const onSubmit: SubmitHandler<Values> = async (data) => {
    setIsPending(true);
    try {
      console.log(data);
      data.farm_id=farmId;
      console.log(data)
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
        crop_type: currentValues.crop_type,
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
      const cropID = watch('crop_id')
      console.log(watch('crop_id'))
      if (cropID != undefined ) {
         const res = await fetchScoutingGrapeDate(cropID);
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
                 name="crop_type"
                 control={control}
                 render={({ field }) => (
                   <FormControl fullWidth>
                     <InputLabel>Crop Type</InputLabel>
                     <Select {...field} label={`Crop type`}>
                       {cropTypeOption.length > 0 ? cropTypeOption.map((el) => (
                         <MenuItem key={el} value={el}>{el}</MenuItem>
                       )) : <MenuItem disabled>No crop type options</MenuItem>}
                     </Select>
                     {errors.crop_type && <FormHelperText>{errors.crop_type.message}</FormHelperText>}
                   </FormControl>
                 )}
               />
               <Controller
                 name="crop_stage"
                 control={control}
                 render={({ field }) => (
                   <FormControl fullWidth>
                     <InputLabel>Crop Stage</InputLabel>
                     <Select {...field} label={`Crop stage`}>
                       {cropStageOption[`${watch('crop_type')==='Forward Pruning'?'Forward Pruning':'Backward Pruning'}`].length > 0 ? cropStageOption[`${watch('crop_type')==='Forward Pruning'?'Forward Pruning':'Backward Pruning'}`].map((el) => (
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
      <Box sx={{ height: 400, width: '100%' }}>
            <Grid sx={{ 
              marginTop:'4px',
              display: 'flex', 
              justifyContent: 'center', 
              alignItems: 'center', 
              border: '1px solid gray',  // Adds a black border
              padding: '8px 16px',        // Adds spacing inside the border
              borderRadius: '8px', 
            }}><Typography variant="h6" fontWeight="bold">
            Scouting Details
          </Typography></Grid>
            <DataGrid
              rows={rows}
              columns={columns}
              initialState={{
                pagination: {
                  paginationModel: {
                    pageSize: 100,
                  },
                },
              }}
              pageSizeOptions={[100]}
            />
          </Box>
          {processedCsv && (
              <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 6 }}>
                <Button
                  variant="contained"
                  color="primary"
                  onClick={() => {
                    const blob = new Blob([processedCsv], { type: 'text/csv;charset=utf-8;' });
                    const url = URL.createObjectURL(blob);
                    const link = document.createElement('a');
                    link.href = url;
                    link.setAttribute('download', `${watch('crop_id')}_scouting_data.csv`);
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                  }}
                >
                  Download Processed CSV
                </Button>
              </Box>
            )}

    </>
  );
}
