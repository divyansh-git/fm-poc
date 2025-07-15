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
import axios from 'axios';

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

interface Alert{
    alert_status: string;
    createdAt: string
    crop_id: string
    crop_name: string
    data_check: string
    date: string
    dcv: number[]
    disease_matrix_used: string
    disease_name: string
    dsv: string
    id: number
    parameter_used: parameter_used
}

interface parameter_used{
    [key: string]: any;
}

const schema = zod.object({
  farmID: zod.coerce.number().min(1, { message: 'farm ID Selection is required' }).nullable(),
 });

 export type Values = zod.infer<typeof schema>;
export const TrackingGrape: React.FC = () => {
  const [farmerList, setFarmerList] = useState<Farmer[]>([]);
  const [farms, setFarms] = useState<FarmData[]>([]);
  const [userfarms, setUserFarms] = useState<FarmData[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [alertTable, setAlertTable] = useState<Alert[]>([])

  const [currFarmer, setCurrFarmer] = React.useState<number | null>(null);
  const router = useRouter();

  const { control, watch, formState: { errors } } = useForm<Values>({
    defaultValues: {
    farmID: null,
    }, resolver: zodResolver(schema)
    });

  useEffect(() => {
    setLoading(true)
    setUserFarms([])
    const getTrackingID = async () => {
      const farmID = watch('farmID');
      console.log(farmID)
    //   setLoading(true);
      try {
        const authToken = localStorage.getItem('authToken');
        const response= await axios.get(`https://fdcserver.escortskubota.com/rtws/${farmID}`,{
            headers:{
              'Authorization':`bearer ${authToken}`
            }
          })

        if (farmID != null && response?.data?.success==true) {
          console.log(response?.data?.data)
          setAlertTable(response?.data?.data)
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
    getTrackingID();

  }, [watch('farmID')]);
  console.log(userfarms)

  if (loading) {
    return <Loader />;
  }

  return (
    <Box sx={{ padding: 2 }}>

      <Grid sx={{marginTop:2, marginBottom:2}}
      size={{ sm: 6, xs: 12 }}>
        <Controller
            name="farmID"
            control={control}
            render={({ field }) => (
                <FormControl fullWidth error={!!errors.farmID}>
                <InputLabel>Farmer</InputLabel>
                <Select
                    {...field}
                    label="Farm Id"
                    value={field.value ?? ''} 
                >
                    <MenuItem value={538}>538</MenuItem>
                    <MenuItem value={539}>539</MenuItem>
                    <MenuItem value={540}>540</MenuItem>
                    <MenuItem value={541}>541</MenuItem>
                </Select>
                {errors.farmID && <FormHelperText>{errors.farmID.message}</FormHelperText>}
                </FormControl>
            )}
            />

      </Grid>

      <Card sx={{ overflow: 'scroll', height: '78vh' }}>
        <Divider />
        <Table stickyHeader>
          <TableHead sx={{ position: 'sticky', top: 0 , zIndex:999}}>
            <TableRow>
            
            </TableRow>
            <TableRow>
              <TableCell sx={{color: '#000000 !important'}}>Date</TableCell>
              <TableCell sx={{color: '#000000 !important'}}>Disease name</TableCell>
              <TableCell sx={{color: '#000000 !important'}}>DSV</TableCell>
              <TableCell sx={{color: '#000000 !important'}}>DCV</TableCell>
              <TableCell sx={{color: '#000000 !important'}}>Status</TableCell>
              <TableCell sx={{color: '#000000 !important'}}>Disease Matrix Used</TableCell>
              <TableCell sx={{color: '#000000 !important'}}>Parameter Used</TableCell>
              <TableCell sx={{color: '#000000 !important'}}>Data Count</TableCell>


              
              
            </TableRow>
          </TableHead>
          <TableBody>

          {alertTable.map((alert) => (
                  <TableRow sx={{zIndex:1}} key={alert.id}>
                    <TableCell>{alert.date}</TableCell>
                    <TableCell>{alert.disease_name}</TableCell>
                    <TableCell>{alert.dsv}</TableCell>
                    <TableCell>
                        {Array.isArray(alert.dcv)
                            ? alert.dcv.reduce((sum, val) => sum + Number(val), 0)
                            : alert.dcv}
                        </TableCell>

                    <TableCell>{alert.alert_status}</TableCell>
                    <TableCell>{alert.disease_matrix_used}</TableCell>
                    <TableCell>
                        {alert.parameter_used ? (
                            <ul style={{ paddingLeft: '1.2em', margin: 0 }}>
                            {Object.entries(alert.parameter_used).map(([key, value]) => (
                                <li key={key}>
                                <strong>{key}</strong>: {String(value)}
                                </li>
                            ))}
                            </ul>
                        ) : (
                            <Typography variant="body2" color="text.secondary">No parameters</Typography>
                        )}
                        </TableCell>
                        <TableCell>{alert.data_check}</TableCell>

                  </TableRow>))}
          </TableBody>
        </Table>
      </Card>
    </Box>
  );
};
