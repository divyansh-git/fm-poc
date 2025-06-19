"use client";
import * as React from 'react';
import { useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardHeader from '@mui/material/CardHeader';
import Divider from '@mui/material/Divider';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import dayjs from 'dayjs';
import { Loader } from '@/components/loader/laoder';
import { fetchcrops, fetchCrops } from '@/lib/apifetch/cropFetch';

export interface FarmData {
  id: number;
  crop_name: string;
  farm_name:string;
  farm_id: number;
  updatedAt: string;
}

export const CropOverview: React.FC = () => {
  const [farms, setFarms] = useState<FarmData[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const getFarmData = async () => {
      setLoading(true);
      try {
        const response = await fetchCrops();
        console.log(response);
        if (response?.success) {
            console.log(response)
            setFarms(response?.crop)
        } else {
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
  }, []); 

  if (loading) {
    return <Loader />;
  }

  return (
    <Box sx={{ padding: 2 }}>
      <Card sx={{overflow:'scroll', height:'40vh'}}>
        <Divider />
        <Table stickyHeader>
        {!farms.length?<caption>Crops are not mapped</caption>:<></>}
          <TableHead sx={{ position: 'sticky', top: 0}}>
          <TableRow>
              <TableCell sx={{fontWeight:'bold', color: '#000000 !important'}}  align="center" colSpan={4}>Registered Crop</TableCell>
            </TableRow>
            <TableRow>
              <TableCell sx={{color: '#000000 !important'}}>Farm Details</TableCell>
              <TableCell sx={{color: '#000000 !important'}}>Crop Name</TableCell>
              {/* <TableCell sx={{color: '#000000 !important'}}>Created Date</TableCell> */}
            </TableRow>
          </TableHead>
          <TableBody>
            {farms && farms?.map((farm) => {
              console.log(farm)
              return(
              <TableRow key={farm.id}>
                <TableCell>{farm.farm_name} ({farm.farm_id})</TableCell>
                <TableCell>{farm.crop_name}</TableCell>
                {/* <TableCell>{dayjs(farm.updatedAt).format('DD/MM/YYYY')}</TableCell> */}
              </TableRow>)
})}
          </TableBody>
        </Table>
      </Card>
    </Box>
  );
};