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
import apiClient from '@/lib/auth/apiClient';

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

interface nrcg {
    id: number;
    date: string;
    name: string;
    risk: Risk;
}

interface Risk {
    [date: string]: string; 
  }
   

interface parameter_used{
    [key: string]: any;
}

const schema = zod.object({
  farmID: zod.coerce.number().min(1, { message: 'farm ID Selection is required' }).nullable(),
  disease: zod.coerce.string().min(1, { message: 'Crop Selection is required' }).nullable(),
 });

 export type Values = zod.infer<typeof schema>;
export const Nrcg: React.FC = () => {
  const [farmerList, setFarmerList] = useState<Farmer[]>([]);
  const [farms, setFarms] = useState<FarmData[]>([]);
  const [userfarms, setUserFarms] = useState<FarmData[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [alertTable, setAlertTable] = useState<nrcg[]>([]);
  const [mainAlertTable, setMainAlertTable] = useState<nrcg[]>([]);

  const [currFarmer, setCurrFarmer] = React.useState<number | null>(null);
  const router = useRouter();
  

  const { control, setValue, watch, formState: { errors } } = useForm<Values>({
    defaultValues: {
    farmID: null,
    disease: 'All'
    }, resolver: zodResolver(schema)
    });

    const disease_name: { [key: string]: string } = {
        powderyMildew: 'Powdery Mildew',
        downyMildew: 'Downy Mildew',
        fleaBeetle: 'Flea Beetle',
        mealybug: 'Mealybug',
        caterpillar: 'Caterpillar',
        leafhopper: 'Leafhopper',
        thrips: 'Thrips',
        mite: 'Mite'
    };

  useEffect(() => {
    setLoading(true)
    setUserFarms([])
    const getNrcgData = async () => {
      const farmID = watch('farmID');
      console.log(farmID)
      setLoading(true);
      try {
        const authToken = localStorage.getItem('authToken');
        const response= await apiClient.get(`https://fdcserver.escortskubota.com/nrcg/${farmID}`,{
            headers:{
              'Authorization':`bearer ${authToken}`
            }
          })
    console.log(response)

        if (farmID != null && response?.data?.success==true) {
           
            const transformedData = response?.data?.data.map((item: any, index: number) => ({
                date: item.date,
                name: item.name,
                risk: item.risk[item.name],
                id: index + 1 
            }));
            
            console.log(transformedData);
            
          setAlertTable(transformedData)
          setMainAlertTable(transformedData)
          setValue('disease', 'All');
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
    getNrcgData();

  }, [watch('farmID')]);

  useEffect (() => {
    const disease = watch('disease');
    if (disease === 'All') {
        setAlertTable(mainAlertTable);
        return;
    }
    const filteredAlerts = mainAlertTable.filter(a => a.name === disease);
    console.log(filteredAlerts);
    setAlertTable(filteredAlerts);
  }, [watch('disease')]);


  if (loading) {
    return <Loader />;
  }

  const handleDownload = () => {
    const farmID = watch('farmID');
    if (!alertTable || alertTable.length === 0) return;
  
    // Define the headers for the CSV file
    const headers = [
      'Date',
      'Name',
      'Date 1', 'Risk 1',
      'Date 2', 'Risk 2',
      'Date 3', 'Risk 3',
      'Date 4', 'Risk 4',
      'Date 5', 'Risk 5'
    ];
  
    // Map over the alertTable to generate rows
    const rows = alertTable?.map((alert: any) => {
      const dateFormatted = new Date(alert.date).toLocaleDateString('en-GB');
      const diseaseName = disease_name[alert.name as keyof typeof disease_name] || alert.name; // Get the disease name from the mapping
  
      // Check if alert.risk exists and is an object before calling Object.keys()
      const riskDates = alert.risk ? Object.keys(alert.risk) : [];
      const riskValues = riskDates.map(date => alert.risk[date]);
  
      // Fill missing risk values with "Nil" if less than 5
      while (riskValues.length < 5) {
        riskValues.push('Nil');
      }
  
      // Prepare the row data
      const row = [dateFormatted, diseaseName];
  
      // Add risk dates and values in pairs (Date, Risk)
      riskDates.slice(0, 5).forEach((date, index) => {
        row.push(date, riskValues[index]);
      });
  
      return row;
    });
  
    // Generate the CSV content
    const csvContent = [headers, ...rows]
      .map(row => row.map((val: any) => `"${String(val).replace(/"/g, '""')}"`).join(','))
      .join('\n');
  
    // Create a Blob object from the CSV content
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
  
    // Create a temporary link element to trigger the download
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `NRCG-${farmID}-${new Date().toLocaleDateString('en-GB')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };
  
  
  return (
<>
<Box sx={{ padding: 2 }}>

<Box sx={{display:'flex', gap:2}}>
<Grid sx={{marginBottom:2, width: '100px'}}>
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
              <MenuItem value={941}>941</MenuItem>
              <MenuItem value={942}>942</MenuItem>
                <MenuItem value={943}>943</MenuItem>
                <MenuItem value={944}>944</MenuItem>
             
          </Select>
          {errors.farmID && <FormHelperText>{errors.farmID.message}</FormHelperText>}
          </FormControl>
      )}
      />

</Grid>

<Grid sx={{marginBottom:2, width: '200px'}}>
  <Controller
      name="disease"
      control={control}
      render={({ field }) => (
          <FormControl fullWidth error={!!errors.farmID}>
          <InputLabel>Disease</InputLabel>
          <Select
              {...field}
              label="disease"
              value={field.value ?? ''} 
          >
              <MenuItem value={"All"}>All Disease</MenuItem>
              <MenuItem value={"powderyMildew"}>Powdery Mildew</MenuItem>
                <MenuItem value={"downyMildew"}>Downy Mildew</MenuItem>
                <MenuItem value={"fleaBeetle"}>Flea Beetle</MenuItem>
                <MenuItem value={"mealybug"}>Mealybug</MenuItem>
                <MenuItem value={"caterpillar"}>Caterpillar</MenuItem>
                <MenuItem value={"leafhopper"}>Leafhopper</MenuItem>
                <MenuItem value={"thrips"}>Thrips</MenuItem>
                <MenuItem value={"mite"}>Mite</MenuItem>
          </Select>
          {errors.farmID && <FormHelperText>{errors.farmID.message}</FormHelperText>}
          </FormControl>
      )}
      />

</Grid>

<Button sx={{ backgroundColor: '#00A9AC', color: 'white', height: '40px', marginLeft:'10px',marginTop:'8px' }} onClick={handleDownload}>
                                  <img 
                                    src="/assets/material-symbols_download-rounded.svg" 
                                    alt="Download CSV" 
                                    style={{ height: 20 }} 
                                  />
                                </Button>
</Box>

<Card sx={{ overflow: 'scroll', height: '78vh' }}>
  <Divider />
  <Table stickyHeader>
    <TableHead sx={{ position: 'sticky', top: 0 , zIndex:999}}>
      <TableRow>
      
      </TableRow>
      <TableRow>
        <TableCell sx={{color: '#000000 !important'}}>Date</TableCell>
        <TableCell sx={{color: '#000000 !important'}}>Name</TableCell>
        <TableCell sx={{color: '#000000 !important'}}>Risk 1</TableCell>
        <TableCell sx={{color: '#000000 !important'}}>Risk 2</TableCell>
        <TableCell sx={{color: '#000000 !important'}}>Risk 3</TableCell>
        <TableCell sx={{color: '#000000 !important'}}>Risk 4</TableCell>
        <TableCell sx={{color: '#000000 !important'}}>Risk 5</TableCell>

        
        
      </TableRow>
    </TableHead>
    <TableBody>

    {alertTable.map((alert) => (
            <TableRow sx={{zIndex:1}} key={alert.id}>
              <TableCell>
                {new Date(alert.date).toLocaleDateString('en-GB')}
              </TableCell>
              <TableCell>{disease_name[alert.name] || 'Unknown Disease'}</TableCell>
              <TableCell>
                {alert.risk && Object.keys(alert.risk).length > 0 
                    ? `${Object.keys(alert.risk)[0].split('-').reverse().join('/')} : ${alert.risk[Object.keys(alert.risk)[0]]}` 
                    : 'No Data'}
                </TableCell>

                <TableCell>
                {alert.risk && Object.keys(alert.risk).length > 1 
                    ? `${Object.keys(alert.risk)[1].split('-').reverse().join('/')} : ${alert.risk[Object.keys(alert.risk)[1]]}` 
                    : 'No Data'}
                </TableCell>

                <TableCell>
                {alert.risk && Object.keys(alert.risk).length > 2 
                    ? `${Object.keys(alert.risk)[2].split('-').reverse().join('/')} : ${alert.risk[Object.keys(alert.risk)[2]]}` 
                    : 'No Data'}
                </TableCell>

                <TableCell>
                {alert.risk && Object.keys(alert.risk).length > 3 
                    ? `${Object.keys(alert.risk)[3].split('-').reverse().join('/')} : ${alert.risk[Object.keys(alert.risk)[3]]}` 
                    : 'No Data'}
                </TableCell>

                <TableCell>
                {alert.risk && Object.keys(alert.risk).length > 4 
                    ? `${Object.keys(alert.risk)[4].split('-').reverse().join('/')} : ${alert.risk[Object.keys(alert.risk)[4]]}` 
                    : 'No Data'}   
                </TableCell>       

{/*   
            <TableCell>{alert.data_check}</TableCell>
              <TableCell>{alert.days_count}</TableCell>
              <TableCell>{alert.alert_sent}</TableCell> */}
            </TableRow>))}
    </TableBody>
  </Table>
</Card>


</Box>
</>
  );
};
