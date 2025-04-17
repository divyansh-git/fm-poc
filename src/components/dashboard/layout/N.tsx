import React from 'react';
import { Box, Typography, Divider } from '@mui/material';

interface NProps {
  farm_id: string;
  farmer_id: string;
  notification_title: string;
  notification_body: string;
}

const N: React.FC<NProps> = ({ farm_id, farmer_id, notification_title, notification_body }) => {
  return (
    <Box sx={{ px: 2, py: 1 }}>
      <Typography variant="subtitle1" fontWeight="bold" sx={{
    color: notification_title === 'Weather station started' ? 'green' : 'red',
  }}>
        {notification_title}
      </Typography>
      <Typography variant="body2" color="text.secondary">
        {notification_body}
      </Typography>
      <Typography variant="caption" color="text.secondary">
        Farm ID: {farm_id} | Farmer ID: {farmer_id}
      </Typography>
      <Divider sx={{ mt: 1, mb: 1 }} />
    </Box>
  );
};

export default N;
