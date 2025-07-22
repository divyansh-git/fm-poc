'use client';
import React, { useEffect, useState } from 'react';
import Plotly from 'plotly.js-dist-min';
import axios from 'axios';
import apiClient from '@/lib/auth/apiClient';

type HeadersType = {
  [key: string]: string;
};

const headers: HeadersType = {
  atmospheric_tempratrature_readings: "Atmospheric Temperature",
  atmospheric_pressure_redings: "Atmospheric Pressure",
  atmospheric_humidity_readings: "Atmospheric Humidity",
  soil_temprature_readings: "Soil Temperature",
  lux_readings: "Lux Readings",
  rain_guage_readings: "Precipitation",
  wind_speed_readings: "Wind Speed",
  soil_moisture_reading_1: "Soil Moisture 1",
  soil_moistre_readings_2: "Soil Moisture 2",
  soil_humidity_readings: "Soil Humidity",
  leaf_wetness_readings: "Leaf Wetness",
  npk_readings: "NPK Readings",
  solar_voltage_readings: "Solar Voltage",
  battery_voltage_readings: "Battery Voltage",
};

type ChartData = {
  key: string;
  label: string;
  x: string[];
  y: number[];
};

const PlotlyChart: React.FC = () => {
  const [chartData, setChartData] = useState<ChartData[]>([]);
  const [fullChartData, setFullChartData] = useState<ChartData[]>([]);

  // Fetch full dataset once
  useEffect(() => {
    const fetchAll = async () => {
      const results: ChartData[] = [];
      const start = "2025/01/01";
      const end = "2025/06/23";

      for (const key in headers) {
        try {
          const resp = await apiClient.get(
            `https://fdcserver.escortskubota.com/admin/farmer/readings/?start_date=${start}&end_date=${end}&farm_id=539&parameter=${key}`
          );

          const result = resp.data.result;
          const x: string[] = result.map((d: any) =>
            new Date(d.obj.timestamp).toISOString()
          );

          if (key === 'leaf_wetness_readings') {
            const subKeys = ['leaf_humi', 'leaf_temp'];
            const subLabels: any = {
              leaf_humi: 'Leaf Wetness',
              leaf_temp: 'Canopy Temperature',
            };
            for (const subKey of subKeys) {
              const y = result.map((d: any) =>
                parseFloat(d.obj.reading[subKey])
              );
              results.push({
                key: `${key}-${subKey}`,
                label: subLabels[subKey],
                x,
                y,
              });
            }
          } else if (key === 'npk_readings') {
            const subKeys = ['N', 'P', 'K'];
            const subLabels: any = {
              N: 'Nitrogen',
              P: 'Phosphorus',
              K: 'Potassium',
            };
            for (const subKey of subKeys) {
              const y = result.map((d: any) =>
                parseFloat(d.obj.reading[subKey])
              );
              results.push({
                key: `${key}-${subKey}`,
                label: subLabels[subKey],
                x,
                y,
              });
            }
          } else {
            const y = result.map((d: any) =>
              parseFloat(d.obj.reading)
            );
            results.push({ key, label: headers[key], x, y });
          }
        } catch (err) {
          console.error(`Failed to fetch data for ${key}`, err);
        }
      }

      setChartData(results);
      setFullChartData(results); // Store full dataset
    };

    fetchAll();
  }, []);

  // Render Plotly charts
  useEffect(() => {
    chartData.forEach(({ key, label, x, y }) => {
      const divId = `chart-${key}-plot`;

      Plotly.newPlot(
        divId,
        [
          {
            x,
            y,
            type: 'scatter',
            mode: 'lines+markers',
            marker: { color: '#00A877', size: 6 },
          },
        ],
        {
          title: { text: label },
          dragmode: 'pan',
          xaxis: {
            title: { text: 'Timestamp' },
            type: 'date',
            fixedrange: false,
          },
          yaxis: {
            title: { text: 'Value' },
            fixedrange: true,
          },
          margin: { t: 40 },
        },
        {
          responsive: true,
          displaylogo: false,
          modeBarButtonsToRemove: [
            'zoomIn2d',
            'autoScale2d',
            'lasso2d',
            'select2d',
            'toImage',
          ],
        }
      );
    });
  }, [chartData]);

  // Handle zoom buttons
  const handleZoomRange = (days: number) => {
    const end = new Date();
    const start = new Date();
    start.setDate(end.getDate() - days);

    fullChartData.forEach(({ key }) => {
      const divId = `chart-${key}-plot`;
      Plotly.relayout(divId, {
        'xaxis.range': [start.toISOString(), end.toISOString()],
      });
    });
  };

  return (
    <div style={{ padding: '20px' }}>
      {/* Zoom Buttons */}
      <div style={{ marginBottom: '20px' }}>
        <button
          onClick={() => handleZoomRange(1)}
          style={{
            marginRight: '10px',
            backgroundColor: '#00A877',
            color: '#fff',
            padding: '8px 12px',
            border: 'none',
            borderRadius: '4px',
          }}
        >
          1 Day
        </button>
        <button
          onClick={() => handleZoomRange(7)}
          style={{
            backgroundColor: '#0073e6',
            color: '#fff',
            padding: '8px 12px',
            border: 'none',
            borderRadius: '4px',
          }}
        >
          1 Week
        </button>
      </div>

      {/* Charts */}
      {chartData.map(({ key, label }) => (
        <div key={key} style={{ marginBottom: '50px' }}>
          <h3>{label}</h3>
          <div
            id={`chart-${key}-plot`}
            style={{ width: '100%', height: '400px' }}
          />
        </div>
      ))}
    </div>
  );
};

export default PlotlyChart;
