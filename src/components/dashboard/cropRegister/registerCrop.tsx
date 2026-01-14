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
import OutlinedInput from '@mui/material/OutlinedInput';
import Select from '@mui/material/Select';
import Grid from '@mui/material/Grid2';
import TextField from '@mui/material/TextField';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { fetchcrops, fetchvariety, saveCrop } from '@/lib/apifetch/cropFetch';
import { fetchfarmer, fetchfarm } from '@/lib/apifetch/farmFetch';
import { config } from '@/config';
import { Metadata } from 'next';
import FormHelperText from '@mui/material/FormHelperText';
import { Cropnames, Variety } from '@/types/crop';
import { Farm, Farmer } from '@/types/farm';
import dayjs, { Dayjs } from 'dayjs';
import { z as zod } from 'zod'
import { LinearProgress } from '@mui/material';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
// export const metadata = { title: `BPC | ${config.site.name}` } satisfies Metadata;
// Constants for Measurement
const measurement = [
 { value: 'centimeter', label: 'cm' },
 { value: 'feet', label: 'ft' }
] as const;

// Define form data types
const schema = zod.object({
  farmer: zod.string().min(1, { message: 'Farmer Search is required' }),
  currentFarmer: zod.coerce.number().min(1, { message: 'Farmer Selection is required' }).nullable(),
  currentFarm: zod.coerce.number().min(1, { message: 'Farm Selection is required' }).nullable(),
  crop: zod.string().min(1, { message: 'Crop is required' }),
  variety: zod.string().min(1, { message: 'Variety is required' }),
  sowing: zod.date({ required_error: 'Sowing Date is required' }).nullable(),
  transplanting: zod.date({ required_error: 'Transplanting Date is required' }).nullable(),
  pruning: zod.date({ required_error: 'Pruning Date is required' }).nullable(),
  ageofcrop: zod.coerce.number().min(1, { message: 'Age of Crop is required' }).nullable(),
  rows: zod.coerce.number().min(1, { message: 'Number of Rows is required' }),
  plants: zod.coerce.number().min(1, { message: 'Number of Plants is required' }),
  spacing_row: zod.coerce.number().min(1, { message: 'Row Spacing is required' }),
  spacing_plant: zod.coerce.number().min(1, { message: 'Plant Spacing is required' }),
  unit: zod.string().min(1, { message: 'Unit is required' }),
  farmName: zod.string().min(1, { message: 'Farm Name is required' }),
  type: zod.string().min(1, { message: 'type is required' }).nullable(),
  planting_type : zod.string().min(1, { message: 'Planting Type is required' }).nullable(),
});
export type Values = zod.infer<typeof schema>;
export default function RegisterCrop() {
    const [farmerList, setFarmerList] = useState<Farmer[]>([]);
    const [farmList, setFarmList] = useState<Farm[]>([]);
    const [cropList, setCropList] = useState<Cropnames[]>([]);
    const [varietyList, setVarietyList] = useState<Variety[]>([]);
    const [cropType, setCropType] = useState<string>();
    const [isPending, setIsPending] = useState<boolean>();
    const [successAlert, setSuccessAlert] = useState<boolean>(false);
    const [duplicateAlert, setDuplicateAlert] = useState<boolean>(false);
    const [failAlert, setFailAlert] = useState<boolean>(false);
    const [progress, setProgress] = useState<number>(0);
    const [isProgressVisible, setProgressVisible] = useState<boolean>(false);

    const { control, handleSubmit, reset, setValue, watch, formState, formState: { isSubmitSuccessful }, formState: { errors } } = useForm<Values>({
    defaultValues: {
      farmer: '',
      currentFarmer: null,
      currentFarm: null,
      crop: '',
      variety: '',
      sowing: null,
      transplanting: null,
      pruning: null,
      ageofcrop: null,
      rows: undefined,
      plants: undefined,
      spacing_row: undefined,
      spacing_plant: undefined,
      unit: 'centimeter',
      farmName: '',
      type: null,
      planting_type: null,
    }, resolver: zodResolver(schema)
    });

    const chilliList = ['Mid','Late', 'Early'];
    const plantingTypeList = ['Sowing', 'Transplanting'];
    const grapeList = ["Fruit", "Foundation"];

    const fetchFarmer = async (farmer: string) => {
      setProgressVisible(true);
      setProgress(10);
      const res = await fetchfarmer(farmer);
      if (res?.data?.success) {
      setFarmerList(res.data.result);
      setProgress(100);
      setTimeout(() => {
      setProgressVisible(false);
      }, 500)
      }
    };
  
    // Fetch farms when a farmer is selected
    useEffect(() => {
      const currentFarmer = watch('currentFarmer');
      if (currentFarmer) {
      const fetchFarms = async () => {
      setProgressVisible(true);
      setProgress(10);
      const res = await fetchfarm(currentFarmer);
      console.log(res)
      if (res?.data?.success) {
      setFarmList(res?.data?.farms);
      setProgress(100);
      setTimeout(() => {
      setProgressVisible(false);
      }, 500)
      }
      };
      fetchFarms();
      }
    }, [watch('currentFarmer')]);
 
    // Fetch crops when a farm is selected
    useEffect(() => {
      const currentFarm = watch('currentFarm');
      if (currentFarm) {
      setProgressVisible(true);
      setProgress(10);
      const fetchCrops = async () => {
      const res = await fetchcrops();
      console.log(res)
      if (res?.data?.success) {
      setCropList(res?.data?.result);
      setProgress(100);
      setTimeout(() => {
      setProgressVisible(false);
      }, 500)
      }
      };
      fetchCrops();
      }
    }, [watch('currentFarm')]);

    // Fetch variety when a crop is selected
    useEffect(() => {
      const crop = watch('crop');
      if (crop) {
      setProgressVisible(true);
      setProgress(10);
      const fetchVariety = async () => {
      const res = await fetchvariety(crop);
      if (res?.data?.success) {
      setVarietyList(res?.data?.result);
      const el = cropList.find(function (element) {
      return element.crop_name === watch('crop');
      })
      setCropType(el?.crop_type);
      setProgress(100);
      setTimeout(() => {
      setProgressVisible(false);
      }, 500)
      }
      };
      fetchVariety();
      }
    }, [watch('crop')]);


    const onSubmit: SubmitHandler<Values> = async (data) => {
      setIsPending(true);
      try {
      console.log(data);
      if (data?.unit == 'centimeter') {
      const spacing_r = data?.spacing_row;
      data.spacing_row = spacing_r * 10;
      const spacing_p = data?.spacing_plant;
      data.spacing_plant = spacing_p * 10;
      }
      else {
      const spacing_r = data?.spacing_row;
      data.spacing_row = spacing_r * 300;
      const spacing_p = data?.spacing_plant;
      data.spacing_plant = spacing_p * 300;
      }
      const res = await saveCrop(data);
      console.log(res);
      if (res?.data?.success) {
      setSuccessAlert(true);
      setTimeout(() => setSuccessAlert(false), 5000);
      } else {
      setFailAlert(true);
      setTimeout(() => setFailAlert(false), 5000);
      }

      if (res?.data?.duplicates) {
      setDuplicateAlert(true);
      setTimeout(() => setDuplicateAlert(false), 5000);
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
      farmer: '',
      currentFarmer: null,
      currentFarm: null,
      crop: '',
      variety: '',
      sowing: null,
      transplanting: null,
      pruning: null,
      ageofcrop: null,
      rows: undefined,
      plants: undefined,
      spacing_row: undefined,
      spacing_plant: undefined,
      unit: 'centimeter',
      farmName: '',
      type: null,
      planting_type: null,
      });
      }
    }, [formState.isSubmitSuccessful, reset])

    const handlePruningClear = () => {
      setValue('pruning', null); // Clears the date
    };
    const handleSowingClear = () => {
      setValue('sowing', null); // Clears the date
    };

    const handleTransplantingClear = () => {
      setValue('transplanting', null); // Clears the date
    };


    return (
    <>
    {isProgressVisible && <LinearProgress variant='determinate' value={progress} />}
    <form onSubmit={handleSubmit(onSubmit)}>
    <Card>
    <CardHeader subheader="Initialize farm data collection by setting up the crop here." title="Crop Initialisation" />
    <Divider />
    <CardContent>
    <Grid container spacing={3}>
    {/* SEARCH BAR */}
    <Grid size={{ sm: 6, xs: 12 }}>
    <Controller
    name="farmer"
    control={control}
    render={({ field }) => (
    <FormControl fullWidth variant="outlined">
    <InputLabel htmlFor="farmer-search">Farmer Search (Id, Name or Phone number) </InputLabel>
    <OutlinedInput {...field} id="farmer-search" label="Farmer Search (Id, Name or Phone number" />
    {errors.farmer && <FormHelperText>{errors.farmer.message}</FormHelperText>}
    </FormControl>
    )}
    />
    </Grid>
    <Grid size={{ sm: 6, xs: 12 }}>
    <Button variant="outlined" onClick={() => fetchFarmer(watch('farmer'))} color="primary">Load Farmers</Button>
    </Grid>

    {/* Farmer Dropdown */}
    <Grid size={{ sm: 6, xs: 12 }}>
    <Controller
    name="currentFarmer"
    control={control}
    render={({ field }) => (
    <FormControl fullWidth>
    <InputLabel>Farmer</InputLabel>
    <Select {...field} label="Farmer">
    {farmerList.length > 0 ? farmerList.map((el) => (
    <MenuItem key={el.id} value={el.id}>{el.name}</MenuItem>
    )) : <MenuItem disabled>No Farmers Available</MenuItem>}
    </Select>
    {errors.currentFarmer && <FormHelperText>{errors.currentFarmer.message}</FormHelperText>}
    </FormControl>
    )}
    />
    </Grid>
    

    {/* Farm Dropdown */}
    <Grid size={{ sm: 6, xs: 12 }}>
    <Controller
    name="currentFarm"
    control={control}
    render={({ field }) => (
    <FormControl fullWidth>
    <InputLabel>Farm</InputLabel>
    <Select {...field} label="Farm"
    onChange={(event) => {
    const selectedFarm = farmList.find(farm => farm.id === event.target.value);
    console.log(selectedFarm);
    setValue('currentFarm', selectedFarm?.id ?? null);
    setValue('farmName', selectedFarm?.farm_name ?? ''); // Sync farmName with form state
    }}>
    {farmList.length > 0 ? farmList.map((el) => (
    <MenuItem key={el.id} value={el.id}>{el.farm_name}</MenuItem>
    )) : <MenuItem disabled>No Farms Available</MenuItem>}
    </Select>
    {errors.currentFarm && <FormHelperText>{errors.currentFarm.message}</FormHelperText>}
    </FormControl>
    )}
    />
    </Grid>

    {/* Crop Dropdown */}
    <Grid size={{ sm: 6, xs: 12 }}>
    <Controller
    name="crop"
    control={control}
    render={({ field }) => (
    <FormControl fullWidth>
    <InputLabel>Crop</InputLabel>
    <Select {...field} label="Crop">
    {cropList.length > 0 ? cropList.map((el) => (
    <MenuItem key={el?.crop_name} value={el.crop_name}>{el.crop_name}</MenuItem>
    )) : <MenuItem disabled>No Crops Available</MenuItem>}
    </Select>
    {errors.crop && <FormHelperText>{errors.crop.message}</FormHelperText>}
    </FormControl>
    )}
    />
    </Grid>

    {/* Variety Dropdown */}
    <Grid size={{ sm: 6, xs: 12 }}>
    <Controller
    name="variety"
    control={control}
    render={({ field }) => (
    <FormControl fullWidth>
    <InputLabel>Variety</InputLabel>
    <Select {...field} label="Variety">
    {varietyList.length > 0 ? varietyList.map((el) => (
    <MenuItem key={el?.variety} value={el.variety}>{el.variety}</MenuItem>
    )) : <MenuItem disabled>No Varieties Available</MenuItem>}
    </Select>
    {errors.variety && <FormHelperText>{errors.variety.message}</FormHelperText>}
    </FormControl>
    )}
    />
    </Grid>
    {cropType === 'ST' ? (
    <>
    {/* Sowing Date */}
    <Grid size={{ sm: 6, xs: 12 }}>
    <Controller
    name="sowing"
    control={control}
    render={({ field }) => (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
    <DatePicker
    {...field}
    label="Sowing Date"
    onChange={(date) => field.onChange(date ? date.toDate() : null)}
    value={field.value ? dayjs(field.value) : null}
    />
    </LocalizationProvider>
    )}
    />
    {errors.sowing && <FormHelperText>{errors.sowing.message}</FormHelperText>}
    <Button
      sx={{marginTop:1, marginLeft:0.5}}
        
        onClick={handleSowingClear} 
        startIcon={<DeleteOutlineIcon sx={{marginLeft:1}}/>}
      >
      </Button>
    </Grid>
    </>
    )
    : <></>
    }
    {cropType === 'ST' || cropType === 'MT' ? (
    <>
    {/* Transplanting Date */}
    <Grid size={{ sm: 6, xs: 12 }}>
    <Controller
    name="transplanting"
    control={control}
    render={({ field }) => (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
    <DatePicker {...field}
    label="Transplanting Date"
    onChange={(date) => field.onChange(date ? date.toDate() : null)}
    value={field.value ? dayjs(field.value) : null} />
    </LocalizationProvider>
    )}
    />
    {errors.transplanting && <FormHelperText>{errors.transplanting.message}</FormHelperText>}
    <Button 
      sx={{marginTop:1, marginLeft:0.5}}
        
        onClick={handleTransplantingClear} 
        startIcon={<DeleteOutlineIcon sx={{marginLeft:1}}/>}
      >
      </Button>
    </Grid>
    </>
    )
    : <></>
    }

{watch('crop') === 'Chilli' ? (
    <>
    <Grid size={{ sm: 6, xs: 12 }}>
    <Controller
    name="type"
    control={control}
    render={({ field }) => (
    <FormControl fullWidth>
    <InputLabel>type</InputLabel>
    <Select {...field} label="type">
    {chilliList.length > 0 ? chilliList.map((el:any) => (
    <MenuItem key={el} value={el}>{el}</MenuItem>
    )) : <MenuItem disabled>No Varieties Available</MenuItem>}
    </Select>
    {errors.variety && <FormHelperText>{errors.variety.message}</FormHelperText>}
    </FormControl>
    )}
    />
    </Grid>
    <Grid size={{ sm: 6, xs: 12 }}>
    <Controller
    name="planting_type"
    control={control}
    render={({ field }) => (
    <FormControl fullWidth>
    <InputLabel>Planting Type</InputLabel>
    <Select {...field} label="Planting_type">
    {plantingTypeList.length > 0 ? plantingTypeList.map((el:any) => (
    <MenuItem key={el} value={el}>{el}</MenuItem>
    )) : <MenuItem disabled>No Varieties Available</MenuItem>}
    </Select>
    {errors.variety && <FormHelperText>{errors.variety.message}</FormHelperText>}
    </FormControl>
    )}
    />
    </Grid>
    </>
    )
    : <></>
    }

{watch('crop') === 'Grape' ? (
    <>
    <Grid size={{ sm: 6, xs: 12 }}>
    <Controller
    name="type"
    control={control}
    render={({ field }) => (
    <FormControl fullWidth>
    <InputLabel>Pruning type</InputLabel>
    <Select {...field} label="type">
    {grapeList.length > 0 ? grapeList.map((el:any) => (
    <MenuItem key={el} value={el}>{el}</MenuItem>
    )) : <MenuItem disabled>No Varieties Available</MenuItem>}
    </Select>
    {errors.variety && <FormHelperText>{errors.variety.message}</FormHelperText>}
    </FormControl>
    )}
    />
    </Grid>
    </>
    )
    : <></>
    }

    {cropType === 'LT' || cropType === 'MT' ? (<>
    {/* Pruning Month */}
    <Grid size={{ sm: 6, xs: 12 }}>
    <Controller
    name="pruning"
    control={control}
    render={({ field }) => (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
    <DatePicker {...field}
    label="Pruning Date"
    onChange={(date) => field.onChange(date ? date.toDate() : null)}
    value={field.value ? dayjs(field.value) : null} />
    </LocalizationProvider>
    )}
    />
    {errors.pruning && <FormHelperText>{errors.pruning.message}</FormHelperText>}
      <Button
      sx={{marginTop:1, marginLeft:0.5}}
        
        onClick={handlePruningClear} 
        startIcon={<DeleteOutlineIcon sx={{marginLeft:1}}/>}
      >
      </Button>
    </Grid></>) : <></>}
    {cropType === 'LT' || cropType === 'MT' ? (<>
    {/* Age of Crop */}
    <Grid size={{ sm: 6, xs: 12 }}>
    <Controller
    name="ageofcrop"
    control={control}
    render={({ field }) => (
    <TextField slotProps={{htmlInput:{min:1}}} {...field} label="Age of Crop (Years)" type="number" fullWidth value={field.value ?? ''} />
    )}
    />
    {errors.ageofcrop && <FormHelperText>{errors.ageofcrop.message}</FormHelperText>}
    </Grid></>) : <></>
    }

    {/* Number of Rows */}
    <Grid size={{ sm: 6, xs: 12 }}>
    <Controller
    name="rows"
    control={control}
    render={({ field }) => (
    <TextField slotProps={{htmlInput:{min:1}}} {...field} label="Number of Rows" type="number" fullWidth value={field.value ?? ''} />
    )}
    />
    {errors.rows && <FormHelperText>{errors.rows.message}</FormHelperText>}
    </Grid>

    {/* Number of Plants */}
    <Grid size={{ sm: 6, xs: 12 }}>
    <Controller
    name="plants"
    control={control}
    render={({ field }) => (
    <TextField slotProps={{htmlInput:{min:1}}} {...field} label="Number of Plants" type="number" fullWidth value={field.value ?? ''} />
    )}
    />
    {errors.plants && <FormHelperText>{errors.plants.message}</FormHelperText>}
    </Grid>

    {/* Crop Spacing Row*/}
    <Grid container spacing={3} size={{ sm: 6, xs: 12 }}>
    <Controller
    name="spacing_row"
    control={control}
    render={({ field }) => (
        <TextField
        slotProps={{ htmlInput: { min: 1 } }}
        {...field}
        label="Crop Spacing (Row)"
        type="text"
        value={field.value ?? ''}
        onChange={(e) => {
          // Allow numbers and decimal point
          const value = e.target.value;
          if (/^\d*\.?\d*$/.test(value)) {
            field.onChange(e);  // Pass the valid value to the field
          }
        }}
      />
      
    )}
    />
    {errors.spacing_row && <FormHelperText>{errors.spacing_row.message}</FormHelperText>}
    
    {/* Crop Spacing Plant*/}
    <Controller
    name="spacing_plant"
    control={control}
    render={({ field }) => (
        <TextField
        slotProps={{ htmlInput: { min: 1 } }}
        {...field}
        label="Crop Spacing (Plant)"
        type="text"
        value={field.value ?? ''}
        onChange={(e) => {
          // Allow numbers and decimal point
          const value = e.target.value;
          if (/^\d*\.?\d*$/.test(value)) {
            field.onChange(e);  // Pass the valid value to the field
          }
        }}
      />
    )}
    />
    
    {errors.spacing_row && <FormHelperText>{errors.spacing_row.message}</FormHelperText>}
    <Controller
    name="unit"
    control={control}
    render={({ field }) => (
    <TextField {...field} select label="Unit" >
    {measurement.map((option) => (
    <MenuItem key={option.value} value={option.value}>
    {option.label}
    </MenuItem>
    ))}
    </TextField>
    )}
    />
    </Grid>
    </Grid>
    </CardContent>
    <Divider />
    <CardActions sx={{ justifyContent: 'flex-end' }}>
    <Button disabled={isPending} variant="contained" type="submit">Save Crop</Button>
    </CardActions>
    {successAlert && <Alert color="success">Crop saved successfully</Alert>}
    {duplicateAlert && <Alert color="warning">Crop Already registred, map a new one or end the last crop cycle</Alert>}
    {failAlert && <Alert color="warning">Couldn't Register the Crop</Alert>}
    </Card>
    </form>
    </>
    );
    }