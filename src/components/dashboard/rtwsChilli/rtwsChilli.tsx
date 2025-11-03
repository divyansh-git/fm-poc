'use client';

import * as React from 'react';
import { useState, useEffect } from 'react';
import {
  Box,
  Stack,
  Typography,
  IconButton,
  Button,
  Collapse,
  Card,
  Divider,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
} from '@mui/material';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import axios from 'axios';
import { fetchAlertInterval, fetchDiseaseMatrix, fetchTracking } from '@/lib/apifetch/rtwsGrapeApi';
import { Loader } from '@/components/loader/laoder';
import apiClient from '@/lib/auth/apiClient';

type InputData = {
  [key: string]: number | string | (number | string)[];
};

type OutputData = {
  [key: string]: any;
};


interface AlertInterval {
  crop_name: string;
  disease_name: string;
  alert_interval: string;
  dcv: string;
  id: number;
}

interface DiseaseMatrix {
  id: number;
  crop_name: string;
  disease_name: string;
  primary_high: DiseaseMatrixSub;
  primary_medium: DiseaseMatrixSub;
  primary_low: DiseaseMatrixSub;
  secondary_high: DiseaseMatrixSub;
  secoundary_medium: DiseaseMatrixSub;
  secondary_low: DiseaseMatrixSub;
  tertiary_high: DiseaseMatrixSub;
  tertiary_medium: DiseaseMatrixSub;
  tertiary_low: DiseaseMatrixSub;
}

interface Tracking{
  column_name: string
  createdAt: Date
  from: DiseaseMatrixSub | string
  id: number
  record_id: number
  table_name: string
  to: DiseaseMatrixSub | string
  updatedAt: Date
  user_id: string
}

interface DiseaseMatrixSub {
  [key: string]: any;
}

export default function RtwsChilli() {
  const [alertIntervals, setAlertIntervals] = useState<AlertInterval[]>([]);
  const [diseaseMatrix, setDiseaseMatrix] = useState<DiseaseMatrix[]>([]);
  const [openRows, setOpenRows] = useState<{ [key: number]: boolean }>({});
  const [userId, setUserId] = useState<number | null>(null);
  const [tracking, setTracking] = useState<Tracking[]>([])
    const [isLoading, setIsLoading] = React.useState(true); // Loading state
    const [ids, setIds] = useState<number[]>([]);

  const [edit, setEdit] = useState<{ [entryId: number]: { [stageLevel: string]: boolean } }>({});
  const [editedSubData, setEditedSubData] = useState<{
    [entryId: number]: {
      [stage_level: string]: string;
    };
  }>({});

  const stages = ['primary', 'secondary', 'tertiary'];
  const levels = ['high', 'medium', 'low'];


  const fetchUserId = async () => {
    try {
      const authResp = await apiClient.post(`https://fdcserver.escortskubota.com/fdc/authenticate`, {
          token: localStorage.getItem('authToken'),
        });

      if (authResp.data.success === true) {
        console.log('User ID fetched successfully:', authResp.data.data[0].id);
        setUserId(authResp.data.data[0].id)
      }
    }
    catch (err) {
      console.log('Error fetching user ID:', err);
    }
  };
  
  

  const fetchAlertIntervals = async () => {
    try {
      const res = await fetchAlertInterval();
      if (res.success === true) {
        console.log(res.data)
        const chilliIntervals = res.data.filter(
          (item:any) => item.crop_name === "Chilli"
        );
        const chilliIds = chilliIntervals.map((item:any) => Number(item.id));
        console.log(chilliIds)
        setIds(chilliIds)
        console.log('Alert Intervals:', chilliIntervals);
        setAlertIntervals(chilliIntervals);
      } else {
        console.log('Failed to fetch alert intervals:', res.data.message);
      }
    } catch (err) {
      console.log('Error fetching alert intervals:', err);
    }
  };

  const fetchDisease = async () => {
    try {
      const resp = await fetchDiseaseMatrix();
      if (resp.success === true) {
        console.log('Disease Matrix:', resp.data);
        const chilliDiseaseMatrix = resp.data.filter(
          (item:any) => item.crop_name === "Chilli"
        );
        setDiseaseMatrix(chilliDiseaseMatrix);
      } else {
        console.log('Failed to fetch disease matrix:', resp.data.message);
      }
    } catch (err) {
      console.log('Error fetching disease matrix:', err);
    }
  };

  const fetchTrackingData = async () => {
    try {
      
      const resp = await fetchTracking();
      if (resp.success === true) {
        console.log( resp.data);
        const idSet = new Set(ids.map(Number));
        const filteredData =  resp.data.filter((item: any) => idSet.has(Number(item.record_id)));
        console.log('Filtered Tracking Data:', filteredData);
        setTracking(filteredData);
      } else {
        console.log('Failed to fetch tracking:', resp.data.message);
      }
    } catch (err) {
      console.log('Error fetching traking:', err);
    }
    finally {
      setTimeout(() => {
        setIsLoading(false);
      }, 3000); 
    }
    
  };

  useEffect(() => {
    setIsLoading(true)
    fetchAlertIntervals();
    fetchDisease();
    fetchUserId();
  }, []);

  useEffect(() => {
    if (ids.length === 0) return;
    setIsLoading(true);
    fetchTrackingData();
  }, [ids]);

  const getSubObject = (entry: DiseaseMatrix, stage: string, level: string) => {
    return entry[`${stage}_${level}` as keyof DiseaseMatrix] as DiseaseMatrixSub;
  };

  function parseMultilineToObject(input: string): Record<string, number | number[]> {
    const result: Record<string, number | number[]> = {};
  
    input.split('\n').forEach(line => {
      const [key, ...rest] = line.split(':');
      if (!key || rest.length === 0) return;
  
      const value = rest.join(':').trim();
      const trimmedKey = key.trim();
  
      // If the value contains commas, treat it as a number array
      if (value.includes(',')) {
        result[trimmedKey] = value
          .split(',')
          .map(v => parseFloat(v.trim()))
          .filter(v => !isNaN(v));
      } else {
        const num = parseFloat(value);
        result[trimmedKey] = isNaN(num) ? 0 : num;
      }
    });
  
    return result;
  }
  

  const handleSubTextareaChange = (entryId: number, stage: string, level: string, text: string) => {
    const key = `${stage}_${level}`;
    setEditedSubData((prev) => ({
      ...prev,
      [entryId]: {
        ...(prev[entryId] || {}),
        [key]: text,
      },
    }));
  };

  const columns: GridColDef<(typeof alertIntervals)[number]>[] = [
    {
      field: 'id',
      headerName: 'Table ID',
      width: 150,
    },
    {
      field: 'disease_name',
      headerName: 'Disease Name',
      width: 150,
    },
    {
      field: 'alert_interval',
      headerName: 'Alert Interval',
      width: 120,
      editable: true,
    },
    {
      field: 'dcv',
      headerName: 'DCV',
      width: 100,
      editable: true,
    },
    {
      field: 'actions',
      headerName: 'Actions',
      width: 80,
      renderCell: (params) => (
        <Stack direction="row" spacing={1}>
          <Button
            variant="contained"
            color="primary"
            size="small"
            sx={{ mt: 1 }}
            onClick={() => handleDiseaseAlertEdit(params.row)}
          >
            Save
          </Button>
        </Stack>
      ),
    },
  ];

  const getChangedFields = (oldData: Record<string, any>, newData: Record<string, any>) => {
    const changedFields: string[] = [];
    for (const key in newData) {
      if (newData[key] !== oldData[key]) {
        changedFields.push(key);
      }
    }
    return changedFields;
  };

  const handleDiseaseAlertEdit = async (row: AlertInterval) => {
    setIsLoading(true)
    try {
      const foundItem = alertIntervals.find((item) => item.id === row.id);
      if (!foundItem) return;

      const changed = getChangedFields(foundItem, row);
      const changedData = changed[0];
      const changedValue = row[changedData as keyof AlertInterval];

      const authResp = await apiClient.post(`https://fdcserver.escortskubota.com/fdc/authenticate`, {
        token: localStorage.getItem('authToken'),
      });

      const body = {
        id: row.id,
        column_name: changedData,
        new_value: changedValue,
        user_id: userId
      };

      console.log(body)

      const response = await apiClient.put(`https://fdcserver.escortskubota.com/rtws/update-alert-interval`, body, {
        headers: {
          Authorization: `bearer ${localStorage.getItem('authToken')}`,
        },
      });

      if (response.data.success === true) {
        console.log(response)
        fetchAlertIntervals();
        fetchTrackingData();
        setIsLoading(false)
      }
    } catch (err) {
      console.log(err);
      setIsLoading(false)
    }
  };



  const handleDiseaseMatrix = async (disease_name:string, crop_name:string, stageLevelKey:string, savedText:string) => {
    setIsLoading(true)
    try {

    const newData = parseMultilineToObject(savedText)
      const body = {
        "disease_name":disease_name,
        "crop_name":crop_name,
        "column_name":stageLevelKey,
        "new_value":newData,
        "user_id":userId

      }
      console.log(body)

      const response = await apiClient.put(`https://fdcserver.escortskubota.com/rtws/update-disease-matrix`, body, {
        headers: {
          Authorization: `bearer ${localStorage.getItem('authToken')}`,
        },
      });

      if (response.data.success === true) {
        console.log(response)
        fetchDisease()
        fetchTrackingData();
      }

    } catch (err) {
      console.log(err);
    }
  };

    if (isLoading) {
      return <Loader />;
    }

  return (
    <>
      <Box
      sx={{
        display: 'flex',
        flexDirection: { xs: 'column', md: 'row' },   
        gap: 2,
      }}
    >

      <Box  sx={{
          flex: { xs: 'none', md: 0.3 },
          width: { xs: '100%', md: 'auto' },
          height: '40vh',
          marginBottom: '40px',
        }}>
        <Box
          sx={{
            marginTop: '4px',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            border: '1px solid gray',
            padding: '8px 16px',
            borderRadius: '8px',
          }}
        >
          <Typography variant="h6" fontWeight="bold">
            Alert Interval
          </Typography>
        </Box>
        <DataGrid
          rows={alertIntervals}
          columns={columns}
          getRowId={(row) => row.id}
          initialState={{ pagination: { paginationModel: { pageSize: 100 } } }}
          pageSizeOptions={[100]}
          sx={{ backgroundColor: 'white' }} 
        />
      </Box>

        <Box  sx={{
          flex: { xs: 'none', md: 0.7 },
          width: { xs: '100%', md: 'auto' },
        }}>
        <Typography sx={{position: 'sticky', top: 0,variant:"h6" ,fontWeight:"bold", border: '1px solid gray', padding: '6px', marginTop:"5px", borderRadius:"8px", display:'flex',justifyContent:'center'}}>
            Disease Matrix
          </Typography>
        <Card sx={{ overflow: 'auto',height: '40vh' , borderRadius:'8px'}}>
        <Divider />
        <Table stickyHeader >
          <TableHead>
            <TableRow sx={{ position: 'sticky', top: 0, backgroundColor: 'white', zIndex:1 }}>
              <TableCell />
              <TableCell>Crop</TableCell>
              <TableCell>Disease</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {diseaseMatrix.map((entry) => (
              <React.Fragment key={entry.id}>
                <TableRow>
                  <TableCell>
                    <IconButton size="small" onClick={() => setOpenRows((prev) => ({ ...prev, [entry.id]: !prev[entry.id] }))}>
                      {openRows[entry.id] ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
                    </IconButton>
                  </TableCell>
                  <TableCell>{entry.crop_name}</TableCell>
                  <TableCell>{entry.disease_name}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell colSpan={12} sx={{ backgroundColor: '#f0f6ff' }}>
                    <Collapse in={openRows[entry.id]} timeout="auto" unmountOnExit>
                      <Box margin={1}>
                        <Table>
                          <TableHead>
                            <TableRow>
                              <TableCell>Stage</TableCell>
                              <TableCell>Severity</TableCell>
                              <TableCell>Details</TableCell>
                              <TableCell>Action</TableCell>
                            </TableRow>
                          </TableHead>
                          <TableBody>
                            {stages.map((stage) =>
                              levels.map((level) => {
                                const sub = getSubObject(entry, stage, level);
                                const stageLevelKey = `${stage}_${level}`;
                                return (
                                  <TableRow key={stageLevelKey}>
                                    <TableCell>{stage.charAt(0).toUpperCase() + stage.slice(1)}</TableCell>
                                    <TableCell>{level.charAt(0).toUpperCase() + level.slice(1)}</TableCell>
                                    <TableCell>
                                      {!edit[entry.id]?.[stageLevelKey] ? (
                                        Object.entries(sub || {}).length > 0 ? (
                                          <ul style={{ paddingLeft: '1.2em', margin: 0 }}>
                                            {Object.entries(sub).map(([key, value]) => (
                                              <li key={key}>
                                                <strong>{key}</strong>: {String(value)}
                                              </li>
                                            ))}
                                          </ul>
                                        ) : (
                                          <Typography variant="body2" color="text.secondary">
                                            No data
                                          </Typography>
                                        )
                                      ) : 
                                        <Box style={{ paddingLeft: '1.2em', margin: 0 }}>
                                          <textarea
                                            rows={Object.keys(sub || {}).length + 1}
                                            style={{ width: '100%' }}
                                            value={
                                              editedSubData[entry.id]?.[stageLevelKey] ??
                                              Object.entries(sub || {})
                                                .map(([key, value]) => `${key}: ${String(value)}`)
                                                .join('\n')
                                            }
                                            onChange={(e) =>
                                              handleSubTextareaChange(entry.id, stage, level, e.target.value)
                                              
                                            }
                                          />
                                        </Box>

                                      }
                                      
                                    </TableCell>
                                    <TableCell>
                                    <Button
                                        variant="contained"
                                        color={edit[entry.id]?.[stageLevelKey] ? 'success' : 'primary'}
                                        size="small"
                                        onClick={() => {
                                          if (edit[entry.id]?.[stageLevelKey]) {
                                            // We are currently editing, so this click means Save
                                            const savedText = editedSubData[entry.id]?.[stageLevelKey];
                                            if(savedText){
                                              console.log(entry.disease_name, entry.crop_name, stageLevelKey, savedText);
                                              handleDiseaseMatrix(entry.disease_name, entry.crop_name, stageLevelKey, savedText)
                                            }
                                          }
                                          // Toggle edit mode
                                          setEdit((prev) => ({
                                            ...prev,
                                            [entry.id]: {
                                              ...(prev[entry.id] || {}),
                                              [stageLevelKey]: !prev[entry.id]?.[stageLevelKey],
                                            },
                                          }));
                                        }}
                                      >
                                        {edit[entry.id]?.[stageLevelKey] ? 'Save' : 'Edit'}
                                      </Button>

                                    </TableCell>
                                  </TableRow>
                                );
                              })
                            )}
                          </TableBody>
                        </Table>
                      </Box>
                    </Collapse>
                  </TableCell>
                </TableRow>
              </React.Fragment>
            ))}
          </TableBody>
        </Table>
      </Card>
        </Box>
      </Box>
      <Box >
        <Typography sx={{position: 'sticky', top: 0,variant:"h6" ,fontWeight:"bold", border: '1px solid gray', padding: '6px', marginTop:"20px", borderRadius:"8px", display:'flex',justifyContent:'center'}}>
            Tracking Table
          </Typography>
        <Card sx={{ overflow: 'auto',height: '40vh' , borderRadius:'8px'}}>
        <Divider />
        <Table stickyHeader >
          <TableHead>
            <TableRow sx={{ position: 'sticky', top: 0, backgroundColor: 'white', zIndex:1 }}>

              <TableCell>User ID</TableCell>
              <TableCell>Table Name</TableCell>
              <TableCell>Table ID</TableCell>
              <TableCell>Column Name</TableCell>
              <TableCell>From</TableCell>
              <TableCell>To</TableCell>
              <TableCell>Date</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {tracking.map((entry) => (
              <React.Fragment key={entry.id}>
                <TableRow>
                  <TableCell>{entry.user_id}</TableCell>
                  <TableCell>{entry.table_name}</TableCell>
                  <TableCell>{entry.record_id}</TableCell>
                  <TableCell>{entry.column_name}</TableCell>
                  <TableCell>
                        {typeof entry.from === 'string' && entry.from.trim().startsWith('{') ? (
                          (() => {
                            try {
                              const parsed = JSON.parse(entry.from);
                              return Object.keys(parsed).length > 0 ? (
                                <ul style={{ paddingLeft: '1.2em', margin: 0 }}>
                                  {Object.entries(parsed).map(([key, value]) => (
                                    <li key={key}>
                                      <strong>{key}</strong>: {String(value)}
                                    </li>
                                  ))}
                                </ul>
                              ) : (
                                <Typography variant="body2" color="text.secondary">
                                  No data
                                </Typography>
                              );
                            } catch (err) {
                              return (
                                <Typography color="error">
                                  Invalid JSON format
                                </Typography>
                              );
                            }
                          })()
                        ) : typeof entry.from === 'string' ? (
                          <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
                            {entry.from.replace(/^"(.*)"$/, '$1')}
                          </Typography>
                        ) : (
                          <Typography variant="body2" color="text.secondary">
                            No data
                          </Typography>
                        )}
                      </TableCell>



                      <TableCell>
                        {typeof entry.to === 'string' && entry.to.trim().startsWith('{') ? (
                          (() => {
                            try {
                              const parsed = JSON.parse(entry.to);
                              return Object.keys(parsed).length > 0 ? (
                                <ul style={{ paddingLeft: '1.2em', margin: 0 }}>
                                  {Object.entries(parsed).map(([key, value]) => (
                                    <li key={key}>
                                      <strong>{key}</strong>: {String(value)}
                                    </li>
                                  ))}
                                </ul>
                              ) : (
                                <Typography variant="body2" color="text.secondary">
                                  No data
                                </Typography>
                              );
                            } catch (err) {
                              return (
                                <Typography color="error">
                                  Invalid JSON format
                                </Typography>
                              );
                            }
                          })()
                        ) : typeof entry.to === 'string' ? (
                          <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
                            {entry.to.replace(/^"(.*)"$/, '$1')}
                          </Typography>
                        ) : (
                          <Typography variant="body2" color="text.secondary">
                            No data
                          </Typography>
                        )}
                      </TableCell>
                      <TableCell>
                      {new Date(entry.updatedAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}
                    </TableCell>



                </TableRow>
                
              </React.Fragment>
            ))}
          </TableBody>
        </Table>
      </Card>
        </Box>
    </>
  );
}
