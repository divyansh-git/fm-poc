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
import { Crop } from '@/types/crop';
import { Controller, useForm } from 'react-hook-form';
import { Farm, Farmer } from '@/types/farm';
import { zodResolver } from '@hookform/resolvers/zod';
import { fetchfarm, fetchfarmer } from '@/lib/apifetch/farmFetch';
import { z as zod } from 'zod'

export interface FarmData {
  id: number;
  crop_name: string;
  farm_name: string;
  farm_id: number;
  updatedAt: string;
}

const schema = zod.object({
  farmer: zod.string().min(1, { message: 'Farmer Search is required' }),
  currentFarmer: zod.coerce.number().min(1, { message: 'Farmer Selection is required' }).nullable(),
 });

 export type Values = zod.infer<typeof schema>;
export const Home: React.FC = () => {
  const [farmerList, setFarmerList] = useState<Farmer[]>([]);
  const [farmList, setFarmList] = useState<Farm[]>([]);
  const [farms, setFarms] = useState<FarmData[]>([]);
  const [userfarms, setUserFarms] = useState<FarmData[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [cropList, setCropList] = React.useState<Crop[]>([]);
  const [userId, setUserId] = React.useState<string>();
  const [currFarmer, setCurrFarmer] = React.useState<number | null>(null);
  const router = useRouter();

  const { control, watch, formState: { errors } } = useForm<Values>({
    defaultValues: {
    farmer: '',
    currentFarmer: null,
    }, resolver: zodResolver(schema)
    });
   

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
          setFarms(response?.crop);
        } 
        else if(currentFarmer!==null && response?.success){
          for(let i = 0 ; i<response.crop.length;i++){
            if(response.crop[i].farmer_id==currentFarmer){
              setUserFarms([response?.crop[i]]);
              console.log(response?.crop[i])
            }
        }
        }
        else {
          setError('Failed to fetch farm data');
          setFarms([]);
          setUserFarms([]);
        }
      } catch (error) {
        console.error('Error fetching farm data:', error);
        setError('Failed to fetch farm data');
        setFarms([]);
        setUserFarms([]);
      } finally {
        setLoading(false);
      }
    };
    getFarmData();
  }, [watch('currentFarmer')]);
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
          {!farms.length ? <caption>Crops are not mapped</caption> : null}
          {currFarmer != null && userfarms.length ==0 ? <caption style={{textAlign:'center',marginTop:10}}>No farm Found</caption>:<></>}
          <TableHead sx={{ position: 'sticky', top: 0 }}>
            <TableRow>
              <TableCell sx={{ fontWeight: 'bold' }} align="center" colSpan={5}>
                Registered Crop
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell>Farm ID</TableCell>
              <TableCell>Farm name</TableCell>
              <TableCell>Crop Name</TableCell>
              <TableCell>Created Date</TableCell>
              <TableCell>View Details</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>

          {currFarmer != null && userfarms.length ? userfarms.map((farm) => (
                  <TableRow key={farm.id}>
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
                  </TableRow>)):<></>}

          {currFarmer === null && !userfarms.length ? farms.map((farm) => (
                  <TableRow key={farm.id}>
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
                  </TableRow>
                )):<></>}

          {/* {userfarms.length
              ? userfarms.map((farm) => (
                  <TableRow key={farm.id}>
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
                  </TableRow>
                ))
              : farms.map((farm) => (
                  <TableRow key={farm.id}>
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
                  </TableRow>
                ))
            } */}
          </TableBody>
        </Table>
      </Card>
    </Box>
  );
};
