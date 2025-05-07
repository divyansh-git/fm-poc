'use client'
import { useContext, useEffect, useState, useRef } from "react";
import axios from "axios";
import { Button, Card, Divider, FormControl, InputLabel, OutlinedInput, Table, TableBody, TableCell, TableHead, TableRow } from "@mui/material";
import dayjs from "dayjs";
import { Box, Grid } from "@mui/system";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from '@hookform/resolvers/zod';
import { object, z as zod } from 'zod';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DatePicker } from "@mui/x-date-pickers";

interface Irrigation {
    farm_id: string;
    user_id: string;
    notification_title: string;
    notification_body: string;
    createdAt:string;
    createdAt_ist:string
  }

  const schema = zod.object({
    farmer: zod.string().min(1, { message: 'Farmer Search is required' }),
    start_date: zod.string().min(1, { message: 'start date is required' }),
    end_date: zod.string().min(1, { message: 'end date is required' }),
    currentFarmer: zod.coerce.number().min(1, { message: 'Farmer Selection is required' }).nullable(),
  });

  export type Values = zod.infer<typeof schema>;
  

export default function IrrigationNotifications()
 {

  const [irrigationData, setIrrigationData] = useState<Irrigation[]>([]);
  const [allData, setAllData] = useState<Irrigation[]>([]);

  const { control, watch, reset, formState: { errors } } = useForm<Values>({
    defaultValues: {
      farmer: '',
      start_date:'',
      end_date:''
    },
    resolver: zodResolver(schema)
  });

  function convertToIst(timeStamp:string)
  {
    const utcDate = new Date(timeStamp);
    const istFormatted = utcDate.toLocaleString("en-IN");
    
    return istFormatted;
  }


  useEffect(() => {
    const fetchData = async () => {
       await axios
        .get("https://fdcserver.escortskubota.com/admin/notificationsAdmin/irrigation-notification/", {
          headers: {
            Authorization: `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJlbWFpbCI6ImRpdnlhbnNoLnJhc3RvZ2lAZXNjb3J0c2t1Ym90YS5jb20iLCJkZXBhcnRtZW50IjoiQUdSTyIsImlhdCI6MTcyNDE0MDM2Mn0.P_-Bf1xse3zm6UL6HjQgj1bWVzAVETB4MqSJB7EJcis`,
          },
        })
        .then((response) => {
          console.log(response.data);
          const updatedData = response.data.notifications.map((item:any) => ({
            ...item,
            createdAt_ist: convertToIst(item.createdAt),
          }));
          console.log(updatedData)
          setAllData(updatedData)
          setIrrigationData(updatedData);
        })
        .catch((error) => {
          console.log(error);
        });
    };
    fetchData();
  }, []);
  const parseDate = (dateStr: string): Date => {
    // Extract only the date part (ignoring time)
    const [day, month, year] = dateStr.split(',')[0].split('/');
    return new Date(`${year}-${month}-${day}`);
  };
  
  const fetchFarmer = (query: string, start_date: string, end_date: string) => {
    const trimmedQuery = query.trim();
    console.log(start_date, end_date);
  
    if (start_date.trim() === '' && end_date.trim() === '' && trimmedQuery !== '') {
      const filteredFarmers = allData.filter((farmer) => {
        const userId = farmer.user_id?.toString() ?? "";
        const farmId = farmer.farm_id?.toString() ?? "";
        return userId === trimmedQuery || farmId === trimmedQuery;
      });
      setIrrigationData(filteredFarmers);
    } else if (start_date.trim() !== '' && end_date.trim() !== '' && trimmedQuery !== '') {
      const filteredFarmers = allData.filter((farmer) => {
        const userId = farmer.user_id?.toString() ?? "";
        const farmId = farmer.farm_id?.toString() ?? "";
        return userId === trimmedQuery || farmId === trimmedQuery;
      });
  
      const startDateObj = parseDate(start_date);
      const endDateObj = parseDate(end_date);
      
  
      const filtered = filteredFarmers.filter((notification) => {
        const createdAtDate = parseDate(notification.createdAt_ist);
        console.log(startDateObj,endDateObj,createdAtDate)
        return createdAtDate <= startDateObj && createdAtDate >= endDateObj;
      });
      console.log(filtered)
      setIrrigationData(filtered); // You were missing this line
    }
    else if(start_date.trim() !== '' && end_date.trim()){
      const startDateObj = parseDate(start_date);
      const endDateObj = parseDate(end_date);
      
  
      const filtered = allData.filter((notification) => {
        const createdAtDate = parseDate(notification.createdAt_ist);
        console.log(startDateObj,endDateObj,createdAtDate)
        return createdAtDate <= startDateObj && createdAtDate >= endDateObj;
      });
      console.log(filtered)
      setIrrigationData(filtered); // You were missing this line
    }
  };
  

  const clearFilters = () => {
    reset({
      farmer: '', 
      start_date:'',
      end_date:''
    });
    setIrrigationData(allData);  
  };
  

  return (
<Box sx={{ padding: 2 }}>
      <Grid  container spacing={2} sx={{ display: 'flex' , padding:"20px"}}>
      <Grid size={{ sm: 3, xs: 12 }}>
              <Controller
                name="farmer"
                control={control}
                render={({ field }) => (
                  <FormControl fullWidth variant="outlined">
                    <InputLabel htmlFor="farmer-search">Search  User Id or Farm Id</InputLabel>
                    <OutlinedInput
                      {...field}
                      id="farmer-search"
                      label="Search  User Id or Farm Id"
                    />
                  </FormControl>
                )}
              />
            </Grid>

        

       

                <Grid size={{ sm: 3, xs: 12 }}>
                  <Controller
                    name="end_date"
                    control={control}
                    render={({ field }) => (
                      <LocalizationProvider dateAdapter={AdapterDayjs}>
                        <DatePicker
                          {...field}
                          label="Start Date"
                          onChange={(date) => {
                            if (date && dayjs(date).isValid()) {
                              field.onChange(dayjs(date).format('YYYY-MM-DD'));
                            } else {
                              field.onChange(null);
                            }
                          }}
                          
                          value={field.value ? dayjs(field.value) : null}
                        />
                      </LocalizationProvider>
                    
                    )}
                  />
                  {/* {errors.activity_date && <FormHelperText>{errors.activity_date.message}</FormHelperText>} */}
                </Grid>
                <Grid size={{ sm: 3, xs: 12 }}>
                  <Controller
                    name="start_date"
                    control={control}
                    render={({ field }) => (
                      <LocalizationProvider dateAdapter={AdapterDayjs}>
                      <DatePicker
                        {...field}
                        label="End Date"
                        onChange={(date) => {
                          if (date && dayjs(date).isValid()) {
                            field.onChange(dayjs(date).format('YYYY-MM-DD'));
                          } else {
                            field.onChange(null);
                          }
                        }}
                        
                        value={field.value ? dayjs(field.value) : null}
                      />
                    </LocalizationProvider>

                    )}
                  />
                  {/* {errors.activity_date && <FormHelperText>{errors.activity_date.message}</FormHelperText>} */}
                </Grid>
                <Grid size={{ sm: 1, xs: 12 }}>
        <Button sx={{ marginTop: 1 }} variant="outlined" onClick={() => fetchFarmer(watch('farmer'), watch('start_date'), watch('end_date'))} color="primary">Search</Button>
        </Grid>
        <Grid size={{ sm: 2, xs: 12 }}>
        <Button sx={{ marginTop: 1, marginLeft: 2 }} variant="outlined" onClick={clearFilters} color="secondary">Clear Filters</Button>
        </Grid>

      </Grid>

<Card sx={{ overflow: 'scroll', height: '75vh' }}>
        <Divider />
        <Table stickyHeader>
          <TableHead sx={{ position: 'sticky', top: 0 , zIndex:999}}>
            <TableRow>
              <TableCell sx={{ fontWeight: 'bold' ,color: '#000000 !important'}} align="center" colSpan={5  }>
               Irrigation Notifications
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell sx={{color: '#000000 !important', width:"120px"}}>User ID</TableCell>
              <TableCell sx={{color: '#000000 !important', width:"120px"}}>Farm ID</TableCell>
              <TableCell sx={{color: '#000000 !important', width:"490px"}}>Notification Title</TableCell>
              <TableCell sx={{color: '#000000 !important', width:"420px"}}>Notification Body</TableCell>
              <TableCell sx={{color: '#000000 !important', width:"220"}}>Notify Date</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>

          {irrigationData.map((e) => (
                  <TableRow sx={{zIndex:1}} key={e.createdAt}>
                    <TableCell>{e.user_id}</TableCell>
                    <TableCell>{e.farm_id}</TableCell>
                    <TableCell>{e.notification_title}</TableCell>
                    <TableCell>{e.notification_body}</TableCell>
                    <TableCell>{e.createdAt_ist}</TableCell>
                  </TableRow>))}
          </TableBody>
        </Table>
      </Card>
    </Box>

  );
}



