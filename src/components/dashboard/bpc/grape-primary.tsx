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
import { fetchCrops, saveCrop} from '@/lib/apifetch/cropFetch';
import FormHelperText from '@mui/material/FormHelperText';
import { Crop } from '@/types/crop';

import { z as zod } from 'zod'
import { authClient } from '@/lib/auth/client';
import { Box } from '@mui/system';
import { fetchOldPrimaryData, saveBPCGrape } from '@/lib/apifetch/bpc';
import { Typography } from '@mui/material';

const schema = zod.object({
  farm_id: zod.coerce.number().min(0, { message: 'Farm selection is required' }),
  plant_height: zod.coerce.number().min(1, { message: 'Plant Height is required' }),
  plant_width: zod.coerce.number().min(1, { message: 'Plant Height is required' }),
  girth_size: zod.coerce.number().min(1, { message: 'Girth Size is required' }),
  no_of_cane: zod.coerce.number().min(0, { message: 'No of cane is required' }),
  updated_date: zod.date().nullable(),
});
export type Values = zod.infer<typeof schema>;

interface RegisterGrapeProps {
    setModal: React.Dispatch<React.SetStateAction<boolean>>;
    setPrimarySaveAlert: React.Dispatch<React.SetStateAction<boolean>>;
    setPrimaryFailAlert: React.Dispatch<React.SetStateAction<boolean>>;
  }

  const RegisterGrape: React.FC<RegisterGrapeProps> = ({ setModal , setPrimarySaveAlert,setPrimaryFailAlert}) => {
  const [isPending, setIsPending] = useState<boolean>();
  const [farmAlert, setFarmAlert] = useState<boolean>(false);
  const [crop_id, setCropId] = React.useState<number>();
  const [cropList, setCropList] = React.useState<Crop[]>([])
  const [farm_id, setFarmId] = React.useState<number>();
  const [userId,setUserId] =React.useState<string>();
  const [updatedDate, setUpdatedDate] = useState<string | null>(null);

  const { control, handleSubmit,setValue, formState: { errors } } = useForm<Values>({
    defaultValues: {
      
      plant_height:undefined,
      plant_width:undefined,
      girth_size:undefined,
      no_of_cane:0,
      updated_date :null
    }, resolver: zodResolver(schema)
  });
  useEffect(() => {
    const fetchCropFunc = async () => {
        const res = await fetchCrops();
        const grapeCrops = res?.crop?.filter((crop: Crop) => crop.crop_name === 'Grape');
        console.log(grapeCrops);
        setCropList(grapeCrops);
        const user =await authClient.getUser();
        setUserId(user.data?.id) 
        console.log(user)
    }
    fetchCropFunc();
}, [])

useEffect(() => {
  const fetchPrimaryData = async () => {
    if (crop_id) {
      const res = await fetchOldPrimaryData(crop_id);
      if (res.length > 0) {
        const primaryData = res[0];
        console.log(primaryData);

        
        setValue('plant_height', primaryData.plant_height);
        setValue('plant_width', primaryData.plant_width);
        setValue('girth_size', primaryData.girth_size);
        setValue('no_of_cane', primaryData.no_of_cane);
       
        setUpdatedDate(primaryData.updatedAt);
      } else {
        console.log("No data found");
      }
    }
  };
  fetchPrimaryData();
}, [crop_id, setValue]);

  const onSubmit: SubmitHandler<Values> = async (data) => {
  if (farm_id==undefined||farm_id==0||farm_id==null) {
      setFarmAlert(true);
  }
    try {
      console.log(data);
      const finalData=[{...data,crop_id,farm_id}]
        const res = await saveBPCGrape(finalData);
        console.log(res);
        setModal(false)
        setPrimarySaveAlert(true)
    }
    catch (err) {
      console.log(err);
      setPrimaryFailAlert(true);
    }
    finally {
      setIsPending(false)
    }
  }

  const formatDate = (dateString: string | null) => {
    if (!dateString) return null;
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-GB', { year: 'numeric', month: 'long', day: 'numeric' }).format(date);
  };
  return (
    <>
    <form onSubmit={handleSubmit(onSubmit)}>
    <Box
    sx={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        zIndex: 1111,
    }}>
      <Card sx={{ width: '90%', maxWidth: 500 }}>
        <CardHeader subheader="Initialize Primary Data" title="Primary Data" />
        <Divider />
        <CardContent>
          <Grid container spacing={3}>

          <Grid size={{ sm: 12, xs: 12 }}>
            <InputLabel id="demo-simple-select-label">Select farm</InputLabel>
            <Select
                fullWidth
                labelId="demo-simple-select-label"
                id="demo-simple-select"
                value={crop_id ?? '' as number | ''} 
                label="Crops"
                
                 onChange={(event) => {
                        const selectedFarm = cropList.find(crop => crop.id === event.target.value);
                        console.log(selectedFarm);
                        setCropId(selectedFarm?.id);
                        setFarmId(selectedFarm?.farm_id);
                        setValue('farm_id', selectedFarm?.farm_id|| 0);
                    }}>
                {cropList?.length > 0 ? cropList?.map((el) => (
                    <MenuItem key={el.id} value={el.id}>{el.farm_name}</MenuItem>
                )) : <MenuItem disabled>No Farmers Available</MenuItem>}
             </Select>
             {updatedDate && (
                  <Typography sx={{ mt: 2 }}>
                    {`Data Updated on: ${formatDate(updatedDate)}`}
                  </Typography>
                )}
         </Grid>

            {/* Plant height */}
            <Grid size={{ sm: 6, xs: 12 }}>
              <Controller
                name="plant_height"
                control={control}
                render={({ field }) => (
                    <TextField slotProps={{htmlInput:{min:0.1,step:0.1}}} {...field} label="Plant Height" type="number" fullWidth value={field.value ?? ''} />
                )}
                />
              {errors.plant_height && <FormHelperText>{errors.plant_height.message}</FormHelperText>}
            </Grid>

            {/* Plant width */}
            <Grid size={{ sm: 6, xs: 12 }}>
              <Controller
                name="plant_width"
                control={control}
                render={({ field }) => (
                    <TextField slotProps={{htmlInput:{min:0.1,step:0.1}}} {...field} label="Plant Width" type="number" fullWidth value={field.value ?? ''} />
                )}
                />
              {errors.plant_width && <FormHelperText>{errors.plant_width.message}</FormHelperText>}
            </Grid>
{/* Girth Size */}
            <Grid size={{ sm: 6, xs: 12 }}>
              <Controller
                name="girth_size"
                control={control}
                render={({ field }) => (
                    <TextField slotProps={{htmlInput:{min:0.1,step:0.1}}} {...field} label="Girth size" type="number" fullWidth value={field.value ?? ''} />
                )}
                />
              {errors.girth_size && <FormHelperText>{errors.girth_size.message}</FormHelperText>}
            </Grid>

            {/* No. of cane*/}
            <Grid size={{ sm: 6, xs: 12 }}>
              <Controller
                name="no_of_cane"
                control={control}
                render={({ field }) => (
                    <TextField slotProps={{htmlInput:{min:0}}} {...field} label="No of Cane" type="number" fullWidth value={field.value ?? ''} />
                )}
                />
              {errors.no_of_cane && <FormHelperText>{errors.no_of_cane.message}</FormHelperText>}
            </Grid>
          </Grid>
        </CardContent>
        <Divider />
        <CardActions sx={{ justifyContent: 'flex-end' }}>
        <Button disabled={isPending} variant="contained" onClick={() => setModal(false)}>Cancel</Button>
          <Button disabled={isPending} variant="contained" type="submit">Save</Button>
          {farmAlert && <Alert color="warning">Farm not selected</Alert>}
        </CardActions>
      </Card>
    </Box>
    </form>
    </>
  );
}

export default RegisterGrape;
