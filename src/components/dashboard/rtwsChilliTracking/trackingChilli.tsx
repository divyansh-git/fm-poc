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
import { Button, Dialog, DialogActions, DialogContent, DialogTitle, FormControl, FormHelperText, Grid2, InputLabel, MenuItem, OutlinedInput, Select, Typography } from '@mui/material';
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

interface Alert{
    alert_status: string;
    createdAt: string
    crop_id: string
    crop_name: string
    data_check: string
    date: Date
    dcv: number[]
    disease_matrix_used: string
    disease_name: string
    dsv: string
    id: number
    parameter_used: parameter_used
    days_count: string
    alert_sent: string
    crop_type: string
    crop_stage: string
}

interface parameter_used{
    [key: string]: any;
}

const schema = zod.object({
  farmID: zod.coerce.number().min(1, { message: 'farm ID Selection is required' }).nullable(),
  disease: zod.coerce.string().min(1, { message: 'Crop Selection is required' }).nullable(),
 });

 export type Values = zod.infer<typeof schema>;
export const TrackingChilli: React.FC = () => {
  const [farmerList, setFarmerList] = useState<Farmer[]>([]);
  const [farms, setFarms] = useState<FarmData[]>([]);
  const [userfarms, setUserFarms] = useState<FarmData[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [alertTable, setAlertTable] = useState<Alert[]>([]);
  const [mainAlertTable, setMainAlertTable] = useState<Alert[]>([]);
  const [openModal, setOpenModal] = useState(false);
  const [selectedResponsibleRows, setSelectedResponsibleRows] = useState<Array<any>>([]);
  const [currFarmer, setCurrFarmer] = React.useState<number | null>(null);
  const router = useRouter();
  

  const { control, setValue, watch, formState: { errors } } = useForm<Values>({
    defaultValues: {
    farmID: null,
    disease: 'All'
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
        const response= await apiClient.get(`https://fdcserver.escortskubota.com/rtws/${farmID}`,{
            headers:{
              'Authorization':`bearer ${authToken}`
            }
          })

        if (farmID != null && response?.data?.success==true) {
          console.log(response?.data?.data)
          setAlertTable(response?.data?.data)
          setMainAlertTable(response?.data?.data)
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
    getTrackingID();

  }, [watch('farmID')]);

  useEffect (() => {
    const disease = watch('disease');
    if (disease === 'All') {
        setAlertTable(mainAlertTable);
        return;
    }
    const filteredAlerts = mainAlertTable.filter(a => a.disease_name === disease);
    console.log(filteredAlerts);
    setAlertTable(filteredAlerts);
  }, [watch('disease')]);


  if (loading) {
    return <Loader />;
  }

  const handleOpenModal = (responsibleRows: any) => {
    setSelectedResponsibleRows(responsibleRows);
    setOpenModal(true);
  };

  const handleCloseModal = () => {
    setOpenModal(false);
  };


  const handleDownload = () => {
    const farmID = watch('farmID');
    if (!alertTable || alertTable.length === 0) return;

    const headers = [
      'ID',
      'Crop ID',
      'Crop Name',
      'Alert Status',
      'Date',
      'DSV',
      'DCV',
      'Disease Name',
      'Matrix Used',
      'Parameters',
      'data_check',
      'days_count',
      'alert_sent',
      'crop_type',
      'crop_stage'
    ];

    const rows = alertTable?.map((alert:any) => {
      const dateFormatted = new Date(alert.date).toLocaleDateString('en-GB');

      const paramStr = Object.entries(alert.parameter_used || {})
        .map(([key, val]) => `${key}: ${val}`)
        .join('; ');

        const dcvSum = alert.dcv?.reduce((sum: number, val: number) => sum + val, 0);

      return [
        alert.id,
        alert.crop_id,
        alert.crop_name,
        alert.alert_status,
        dateFormatted,
        alert.dsv,
        dcvSum,
        alert.disease_name,
        alert.disease_matrix_used,
        paramStr,
        alert.data_check,
        alert.days_count,
        alert.alert_sent,
        alert.crop_type,
        alert.crop_stage
      ];
    });

    const csvContent = [headers, ...rows]
      .map(row => row.map((val:any) => `"${String(val).replace(/"/g, '""')}"`).join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${farmID}-${new Date().toLocaleDateString('en-GB')}.csv`);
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
              <MenuItem value={964}>964</MenuItem>
              <MenuItem value={965}>965</MenuItem>
              <MenuItem value={966}>966</MenuItem>
              <MenuItem value={967}>967</MenuItem>
              <MenuItem value={973}>973</MenuItem>
              <MenuItem value={975}>975</MenuItem>
              <MenuItem value={1132}>1132</MenuItem>
              <MenuItem value={1133}>1133</MenuItem>
              <MenuItem value={1134}>1134</MenuItem>
              <MenuItem value={1136}>1136</MenuItem>
              <MenuItem value={1137}>1137</MenuItem>
              <MenuItem value={1138}>1138</MenuItem>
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
              <MenuItem value={"Powdery Mildew"}>Powdery Mildew</MenuItem>
              <MenuItem value={"Bacterial Leaf Spot"}>Bacterial Leaf Spot</MenuItem>
              <MenuItem value={"Cercospora Leaf Spot"}>Cercospora Leaf Spot</MenuItem>
              <MenuItem value={"White Fly"}>White Fly</MenuItem>
              <MenuItem value={"Thrips"}>Thrips</MenuItem>
              <MenuItem value={"Yellow Mite"}>Yellow Mite</MenuItem>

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
        <TableCell sx={{color: '#000000 !important'}}>Disease name</TableCell>
        <TableCell sx={{color: '#000000 !important'}}>DSV</TableCell>
        <TableCell sx={{color: '#000000 !important'}}>DCV</TableCell>
        <TableCell sx={{color: '#000000 !important'}}>Status</TableCell>
        <TableCell sx={{color: '#000000 !important'}}>Disease Matrix Used</TableCell>
        <TableCell sx={{color: '#000000 !important'}}>Parameter Used</TableCell>
        <TableCell sx={{color: '#000000 !important'}}>Data Count</TableCell>
        <TableCell sx={{color: '#000000 !important'}}>Days Count</TableCell>
        <TableCell sx={{color: '#000000 !important'}}>Alert</TableCell>
        <TableCell sx={{color: '#000000 !important'}}>Crop Type</TableCell>
        <TableCell sx={{color: '#000000 !important'}}>Crop Stage</TableCell>

        
        
      </TableRow>
    </TableHead>
    <TableBody>

    {alertTable.map((alert) => (
            <TableRow sx={{zIndex:1}} key={alert.id}>
              <TableCell>
                {new Date(alert.date).toLocaleDateString('en-GB')}
              </TableCell>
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
                                          {key === 'responsible_rows' ? (
                                              <>
                                               <Button key={key} onClick={() => handleOpenModal(alert.parameter_used.responsible_rows)} sx={{textAlign:'left', m:0, padding:0, minWidth:0, color:'#00A9AC'}}>
                                              View Responsible Rows
                                            </Button>
                                              </>
                                            ) : <>
                                            {key !== "message" && (<><strong>{key}</strong>: {parseFloat(value).toFixed(2)}</>)}
                                            </>}
                                            {
                                              key === 'message' && (
                                                <Typography variant="body2"  sx={{marginTop:1}}>
                                                  {value}
                                                </Typography>
                                              )
                                            }
                                        
                                        </li>
                                    ))}
                                    </ul>
                                ) : (
                                    <Typography variant="body2" color="text.secondary">No parameters</Typography>
                                )}
                                </TableCell>
                  <TableCell>{alert.data_check}</TableCell>
              <TableCell>{alert.days_count}</TableCell>
              <TableCell>{alert.alert_sent}</TableCell>
              <TableCell>{alert.crop_type}</TableCell>
              <TableCell>{alert.crop_stage}</TableCell>
            </TableRow>))}
    </TableBody>
  </Table>
</Card>
 {/* Modal to show responsible rows */}
 <Dialog open={openModal} onClose={handleCloseModal}>
          <DialogTitle>Responsible Rows</DialogTitle>
          <DialogContent>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Hour</TableCell>
                  <TableCell>Rain</TableCell>
                  <TableCell>Temp</TableCell>
                  <TableCell>Datetime</TableCell>
                  <TableCell>Humidity</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {selectedResponsibleRows.map((row, index) => (
                  <TableRow key={index}>
                    <TableCell>{row.hour}</TableCell>
                    <TableCell>{row.rain}</TableCell>
                    <TableCell>{row.temp}</TableCell>
                    <TableCell>{row.datetime}</TableCell>
                    <TableCell>{row.humidity}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseModal}>Close</Button>
          </DialogActions>
        </Dialog>

</Box>
</>
  );
};
