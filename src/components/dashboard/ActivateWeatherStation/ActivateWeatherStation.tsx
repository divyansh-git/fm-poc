'use client'
import React, { useState } from "react";
import axios, { AxiosRequestConfig } from "axios";
import { Box, Button, TextField, Snackbar, Alert, Typography } from "@mui/material";
import apiClient from "@/lib/auth/apiClient";

const WeatherStationActivator: React.FC = () => {
  const [farmId, setFarmId] = useState("");
  const [loading, setLoading] = useState(false);
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success',
  });

  const handleActivate = async () => {
    if (!farmId.trim()) {
      setSnackbar({ open: true, message: "Farm ID is required!", severity: "error" });
      return;
    }

    setLoading(true);

    const axiosConfig: AxiosRequestConfig = {
      headers: {
        Authorization: `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJlbWFpbCI6ImRpdnlhbnNoLnJhc3RvZ2lAZXNjb3J0c2t1Ym90YS5jb20iLCJkZXBhcnRtZW50IjoiQUdSTyIsImlhdCI6MTcyNDE0MDM2Mn0.P_-Bf1xse3zm6UL6HjQgj1bWVzAVETB4MqSJB7EJcis`,
      },
    };

    try {
      const res = await apiClient.post<{ message: string }>(
        `https://fdcserver.escortskubota.com/cropAndWeatherMonitoring/register/${farmId}`,
        null,
        axiosConfig
      );
      setSnackbar({ open: true, message: res.data.message, severity: "success" });
      setFarmId("");
    } catch (error) {
      console.error("Error:", error);
      setSnackbar({ open: true, message: "An error occurred during registration.", severity: "error" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      display="flex"
      flexDirection="column"
      alignItems="center"
      justifyContent="center"
      gap={2}
      p={4}
      sx={{ maxWidth: 400, mx: "auto" }}
    >
      <Typography variant="h6">Activate Weather Station</Typography>
      <TextField
        label="Farm ID"
        variant="outlined"
        fullWidth
        value={farmId}
        onChange={(e) => setFarmId(e.target.value)}
      />
      <Button variant="contained" color="primary" onClick={handleActivate} disabled={loading}>
        {loading ? "Activating..." : "Activate"}
      </Button>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      >
        <Alert severity={snackbar.severity} onClose={() => setSnackbar({ ...snackbar, open: false })}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default WeatherStationActivator;
