'use client';

import { Card, CardContent, Typography, IconButton, Avatar, CardActions, Box, Button, FormControl, InputLabel, OutlinedInput, FormHelperText } from '@mui/material';
import { PlayArrow, Image } from '@mui/icons-material';
import { supported } from 'mapbox-gl';
import { fetchQueriesData, fetchQueriesDataByAny } from '@/lib/apifetch/queries';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Controller, useForm } from 'react-hook-form';
import internal from 'stream';
import { z } from 'zod';
import { z as zod } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod';
import { Grid } from '@mui/system';
import { Loader } from '@/components/loader/laoder';

interface ChatMessage {
  text?: string;
  time: string;
  type: 'text' | 'audio' | 'image';
  sender: 'user' | 'admin';
  url?: string;
  duration?: string;
}

interface Query {
  id: string;
  chat: ChatMessage[];
  current_status: string;
  concerned_team: string;
  createdAt: string;
}

const schema = zod.object({
  farmer: z.string().min(1, { message: 'Farmer Search is required' }),
});
export type Values = zod.infer<typeof schema>;

export default function Support(){
  const [loading, setLoading] = useState<boolean>(false);

  const { control, watch, formState: { errors } } = useForm<Values>({
    defaultValues: {
      farmer: ''
    }, resolver: zodResolver(schema)
    });

  const router = useRouter();
  const [queriesData, setQueriesData] = useState<Query[]>([])

  useEffect(() => {
    setLoading(true)
    const allQueriesData = async () => {
      const res = await fetchQueriesData()
      console.log(res?.data?.queries)
      setQueriesData(res?.data?.queries)
      setLoading(false)
      
    };
    allQueriesData();
  },[]);

  const fetchFarmer = async (farmer: any) => {
    setLoading(true)
    const res = await fetchQueriesDataByAny(farmer);
    console.log(res?.data?.data)
    if(res?.data?.data?.length>0){
      setQueriesData(res?.data?.data)
    }
    else{
      console.log('not found')
    }
    setLoading(false)
  };
  if (loading) {
    return <Loader />;
  }


  return (
    <>
    <Grid container spacing={2} sx={{

      display:'flex'  
    }}>
        <Grid size={{ sm: 10, xs: 12 }}>
        <Controller
        name="farmer"
        control={control}
        render={({ field }) => (
          <FormControl fullWidth>
        <InputLabel>Query Id, Farmar Id, Name or Phone number</InputLabel>
        <OutlinedInput {...field} label="Search Farmer" />
        {errors.farmer && <FormHelperText>{errors.farmer.message}</FormHelperText>}
        </FormControl>
        )}
        />
        </Grid>
        <Grid size={{ sm: 2, xs: 12 }}>
        <Button sx={{marginTop:1}} variant="outlined" onClick={() => fetchFarmer(watch('farmer'))} color="primary">Search</Button>
        </Grid>
    </Grid>
    <div style={{ padding: '20px' }}>
      <Typography variant="h4" gutterBottom>
        User Queries
      </Typography>
      <Box display="flex" flexWrap="wrap" gap="20px">
        {queriesData.map((query) => (
          <Card key={query.id} sx={{ width: 300, borderRadius: 2 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Query ID: {query.id}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Status: {query.current_status}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Concerned Team: <span style={{ fontWeight: 'bold' }}>{query.concerned_team.toLowerCase() === 'agro' ? 'Agro' : 'IoT'}</span>
              </Typography>


              <Typography variant="body2" color="text.secondary">
                Created At: {query.chat[0].time}
              </Typography>
              <Button
                        onClick={() => {
                          router.push(`/dashboard/chatQuery/${query.id}`);
                        }}
                        variant="contained"
                        size="small"
                        sx={{
                          fontSize: '0.8rem', 
                          marginTop: '8px',
                          marginBottom: '8px',
                          float: 'right',
                        }}
                        >
                        Chat
                      </Button>
            </CardContent>
          </Card>
        ))}
      </Box>
    </div>
        </>
  );
};


