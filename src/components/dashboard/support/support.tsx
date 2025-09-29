import { Card, CardContent, Typography, IconButton, Avatar, CardActions, Box, Button, FormControl, InputLabel, OutlinedInput, FormHelperText } from '@mui/material';
import { PlayArrow, Image } from '@mui/icons-material';
import { fetchQueriesData, fetchQueriesDataByAny } from '@/lib/apifetch/queries';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Controller, useForm } from 'react-hook-form';
import { z as zod } from 'zod';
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
  farmer: zod.string().min(1, { message: 'Farmer Search is required' }),
});
export type Values = zod.infer<typeof schema>;

export default function Support() {
  const [loading, setLoading] = useState<boolean>(false);
  const [filteredQueriesData, setFilteredQueriesData] = useState<Query[]>([]);
  const [selectedTeam, setSelectedTeam] = useState<'agro' | 'iot' | 'all'>('all'); 
  const [selectedStatus, setSelectedStatus] = useState<'in progress' | 'completed'>('in progress');
  const { control, watch, formState: { errors } } = useForm<Values>({
    defaultValues: {
      farmer: ''
    },
    resolver: zodResolver(schema)
  });

  const router = useRouter();
  const [queriesData, setQueriesData] = useState<Query[]>([]);

  useEffect(() => {
    setLoading(true);
    allQueriesData();
  }, []);

  const allQueriesData = async () => {
    const res = await fetchQueriesData();
    console.log(res?.data?.queries);
    setQueriesData(res?.data?.queries);
    setFilteredQueriesData(res?.data?.queries);
    setLoading(false);
  };
  
  const fetchFarmer = async (farmer: any) => {
    setLoading(true);
    const res = await fetchQueriesDataByAny(farmer);
    console.log(res?.data?.data);
    if (res?.data?.data?.length > 0) {
      setQueriesData(res?.data?.data);
      setFilteredQueriesData(res?.data?.data); 
    } else {
      console.log('not found');
    }
    setLoading(false);
  };

  const handleTeamToggle = (team: 'agro' | 'iot' | 'all') => {
    setSelectedTeam(team);
    filterQueries(team, selectedStatus);
  };

  const handleStatusToggle = (status: 'in progress' | 'completed') => {
    setSelectedStatus(status);
    filterQueries(selectedTeam, status);
  };

  const filterQueries = (team: 'agro' | 'iot' | 'all', status:  'all'  |'in progress' | 'completed') => {
    let filtered = queriesData;

    if (team !== 'all') {
      filtered = filtered.filter(query => query.concerned_team.toLowerCase() === team);
    }

    if (status !== 'all') {
      filtered = filtered.filter(query => query.current_status.toLowerCase() === status);
    }

    setFilteredQueriesData(filtered);
  };

  const handleClickLoadData = () => {
    setLoading(true);
    allQueriesData();
  };

  if (loading) {
    return <Loader />;
  }

  return (
    <>
      <Typography 
        variant="h4" 
        gutterBottom 
        onClick={handleClickLoadData} 
        sx={{ cursor: 'pointer' }}
      >
        User Queries
      </Typography>
      <Grid container spacing={2} sx={{ display: 'flex' }}>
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
          <Button sx={{ marginTop: 1 }} variant="outlined" onClick={() => fetchFarmer(watch('farmer'))} color="primary">Search</Button>
        </Grid>
      </Grid>

      {/* Toggle Buttons for filtering by Team */}
      <Box sx={{ marginTop: 2, marginBottom: 2 }}>
        <Button
          variant={selectedTeam === 'all' ? 'contained' : 'outlined'}
          color="primary"
          onClick={() => handleTeamToggle('all')}
        >
          All Teams
        </Button>
        <Button
          variant={selectedTeam === 'agro' ? 'contained' : 'outlined'}
          color="primary"
          onClick={() => handleTeamToggle('agro')}
          sx={{ marginLeft: 2 }}
        >
          Agro
        </Button>
        <Button
          variant={selectedTeam === 'iot' ? 'contained' : 'outlined'}
          color="primary"
          onClick={() => handleTeamToggle('iot')}
          sx={{ marginLeft: 2 }}
        >
          IoT
        </Button>
        <Button
          variant={selectedStatus === 'in progress' ? 'contained' : 'outlined'}
          color="primary"
          onClick={() => handleStatusToggle('in progress')}
          sx={{ marginLeft: 2 }}
        >
          In Progress
        </Button>
        <Button
          variant={selectedStatus === 'completed' ? 'contained' : 'outlined'}
          color="primary"
          onClick={() => handleStatusToggle('completed')}
          sx={{ marginLeft: 2 }}
        >
          Completed
        </Button>
      </Box>

      <div style={{ padding: '20px' }}>
        
        <Box display="flex" flexWrap="wrap" gap="20px">
          {filteredQueriesData.map((query) => (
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
                    router?.push(`/dashboard/chatQuery/${query.id}`);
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
