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
import { Button, FormControl, FormHelperText, Grid2, InputLabel, MenuItem, OutlinedInput, Select, Typography } from '@mui/material';
import ViewIcon from '@mui/icons-material/RemoveRedEye';
import { Grid } from '@mui/system';
import { authClient } from '@/lib/auth/client';
import { Controller, useForm } from 'react-hook-form';
import { Farm, Farmer } from '@/types/farm';
import { zodResolver } from '@hookform/resolvers/zod';
import { fetchfarm, fetchfarmer } from '@/lib/apifetch/farmFetch';
import { z as zod } from 'zod'
import { fetchIoTData } from '@/lib/apifetch/report';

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

interface IotFarmData {
  Iot_farm: number;
}

const schema = zod.object({
  farmer: zod.string().min(1, { message: 'Farmer Search is required' }),
  currentFarmer: zod.coerce.number().min(1, { message: 'Farmer Selection is required' }).nullable(),
 });

 export type Values = zod.infer<typeof schema>;
export const Home: React.FC = () => {
  const [farmerList, setFarmerList] = useState<Farmer[]>([]);
  const [farms, setFarms] = useState<FarmData[]>([]);
  const [userfarms, setUserFarms] = useState<FarmData[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [allIoTFarms, setAllIotFarms] = useState<number[]>([]);
  const [iotFarms, setIotFarms] = useState<number[]>([]);
  const [currFarmer, setCurrFarmer] = React.useState<number | null>(null);
  const router = useRouter();

  const { control, watch, formState: { errors } } = useForm<Values>({
    defaultValues: {
    farmer: '',
    currentFarmer: null,
    }, resolver: zodResolver(schema)
    });
  
  useEffect(() => {
    const getIotFarm = async () => {
      try{
        const IoTFarmData = await fetchIoTData()
        console.log(IoTFarmData)
        const IotFarms = IoTFarmData.data.results.map((item: IotFarmData) => item.Iot_farm);
        console.log(IotFarms);
        setAllIotFarms(IotFarms)
      }
      catch(err){
        console.log(err)
      }
    }
    getIotFarm()
  },[])

  useEffect(() => {
    setUserFarms([])
    const getFarmData = async () => {
      const currentFarmer = watch('currentFarmer');
      console.log(currentFarmer)
      setCurrFarmer(currentFarmer);
      setLoading(true);
      try {
        const response = await fetchCrops();

        if (currentFarmer=== null && response?.success) {
          const farmIds = response.crop.map((crop: Crop) => crop.farm_id);
          console.log(farmIds)
          const IotfarmArray = allIoTFarms.filter((value) => farmIds.includes(value));
          console.log(IotfarmArray)
          setIotFarms(IotfarmArray)
          setFarms(response?.crop);
          console.log(response)
        } 
        else if(currentFarmer!==null && response?.success){
          const filtered= response?.crop?.filter((e:any)=>e.farmer_id==currentFarmer)
          console.log(filtered);
          setFarms(filtered);
        }
        else {
          setError('Failed to fetch farm data');
          setFarms([]); 
        }
      } catch (error) {
        console.error('Error fetching farm data:', error);
        setError('Failed to fetch farm data');
        setFarms([]);
      } finally {
        setLoading(false);
      }
    };
    getFarmData();

  }, [watch('currentFarmer'),allIoTFarms]);
  console.log(userfarms)

  const fetchFarmer = async (farmer: string) => {
    const res = await fetchfarmer(farmer);
    if (res?.data?.success) {
      setFarmerList(res.data.result);
      console.log(farmerList) 
    } else {
      setError('Failed to fetch farmers');
    }
  };

  if (loading) {
    return <Loader />;
  }

  return (
    <Box sx={{ padding: 2 }}>
      <Grid sx={{display:'flex'}}
      size={{ sm: 6, xs: 12 }}>
      <Controller
          name="farmer"
          control={control}
          render={({ field }) => (
            <FormControl >
              <InputLabel>Farmer Search (Id, Name or Phone number)</InputLabel>
              <OutlinedInput {...field} label="Search Farmer" />
              {errors.farmer && <FormHelperText>{errors.farmer.message}</FormHelperText>}
            </FormControl>
          )}
        />
        <Button
          variant="outlined"
          onClick={() => fetchFarmer(watch('farmer'))}
          color="primary"
          sx={{ marginLeft:2 }}
        >
          Load Farmers
        </Button>
      </Grid>

       {/* Farmer Dropdown */}
      <Grid sx={{marginTop:2, marginBottom:2}}
      size={{ sm: 6, xs: 12 }}>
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

      <Card sx={{ overflow: 'scroll', height: '70vh' }}>
        <Divider />
        <Table stickyHeader>
          {!farms.length && currFarmer==null ? <caption>Crops are not mapped</caption> : null}
          {farms.length ==0 && currFarmer!=null ? <caption style={{textAlign:'center',marginTop:10}}>No farm Found</caption>:<></>}
          <TableHead sx={{ position: 'sticky', top: 0 , zIndex:999}}>
            <TableRow>
              <TableCell sx={{ fontWeight: 'bold' ,color: '#000000 !important'}} align="center" colSpan={6}>
                Registered Crop
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell sx={{color: '#000000 !important'}}>Farm ID</TableCell>
              <TableCell sx={{color: '#000000 !important'}}>Farm name</TableCell>
              <TableCell sx={{color: '#000000 !important'}}>Crop Name</TableCell>
              <TableCell sx={{color: '#000000 !important'}}>Created Date</TableCell>
              <TableCell sx={{color: '#000000 !important'}}>View Details</TableCell>
              <TableCell sx={{color: '#000000 !important'}}>IoT Data</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>

          {farms.map((farm) => (
                  <TableRow sx={{zIndex:1}} key={farm.id}>
                    <TableCell>{farm.farm_id}</TableCell>
                    <TableCell>{farm.farm_name}</TableCell>
                    <TableCell>{farm.crop_name}</TableCell>
                    <TableCell>{dayjs(farm.updatedAt).format('DD-MM-YYYY')}</TableCell>
                    <TableCell>
                      <Button
                      
                        onClick={() => {
                          router.push(`/dashboard/farmReport/${farm?.farm_id}`);
                        }}
                        variant="contained"
                        startIcon={<ViewIcon />}
                      >
                        View
                      </Button>
                    </TableCell>
                    <TableCell>
                      {iotFarms.includes(farm.farm_id) && <Button
                      
                      onClick={() => {
                        router.push(`/dashboard/iotData/${farm?.farm_id}`);
                      }}
                      variant="contained"
                      startIcon={<ViewIcon />}
                    >
                      IoT data
                    </Button>}
                    </TableCell>
                  </TableRow>))}
          </TableBody>
        </Table>
      </Card>
    </Box>
  );
};
