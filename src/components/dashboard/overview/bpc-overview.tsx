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
import utc from 'dayjs/plugin/utc';  
import timezone from 'dayjs/plugin/timezone';  
import { fetchAllCropBPC } from '@/lib/apifetch/bpc';
import { Loader } from '@/components/loader/laoder';

dayjs.extend(utc);
dayjs.extend(timezone);

export interface FarmData {
  id: number;
  farm_name: string;
  first_name: string;
  last_name: string;
  farm_id: number;
  updatedAt: string;
  farm_type: string;
  bpc_date:string;
}

export const Overview: React.FC = () => {
  const [farms, setFarms] = useState<FarmData[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const getFarmData = async () => {
      setLoading(true);
      try {
        const response = await fetchAllCropBPC();
        console.log(response);
        if (response.success) {
          const uniqueFarmsMap = new Map();
          const farmsArray = Object.values(response.bpc) as FarmData[];
          console.log(farmsArray);
  
          farmsArray.forEach(farm => {
            const uniqueKey = `${farm.farm_id}-${farm.id}`;
            if (!uniqueFarmsMap.has(uniqueKey)) {
              uniqueFarmsMap.set(uniqueKey, farm);
            }
          });
          setFarms(Array.from(uniqueFarmsMap.values()));
          console.log(Array.from(uniqueFarmsMap.values()))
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
      <Card sx={{ overflow: 'scroll', height: '40vh' }} >
        <Divider />
        <Table stickyHeader>
        {!farms.length ? <caption>No BCP data present</caption> : <></>}
          <TableHead sx={{ position: 'sticky', top: 0 }}>
            <TableRow>
              <TableCell sx={{ fontWeight: 'bold' ,color: '#000000 !important'}} align="center" colSpan={4}>
                BPC History
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell sx={{color: '#000000 !important'}}>Farm Details</TableCell>
              <TableCell sx={{color: '#000000 !important'}}>Crop Name</TableCell>
              <TableCell sx={{color: '#000000 !important'}}>Updated By</TableCell>
              <TableCell sx={{color: '#000000 !important'}}>Created Date</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {farms && farms.map((farm) => {
              console.log(farm);
              return (
                <TableRow key={farm.id}>
                  <TableCell>{farm.farm_name} ({farm.farm_id})</TableCell>
                  <TableCell>{farm.farm_type}</TableCell>
                  <TableCell>{farm.first_name} {farm.last_name}</TableCell>
                  <TableCell>{farm.bpc_date}</TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </Card>
    </Box>
  );
};
