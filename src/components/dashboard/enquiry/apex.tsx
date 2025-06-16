'use client'
import React, { useEffect, useState } from "react";
import ReactApexChart from "react-apexcharts";
import axios from "axios";
import dayjs from "dayjs";
import customParseFormat from "dayjs/plugin/customParseFormat";
import { ApexOptions } from "apexcharts";
import ApexCharts from "apexcharts";

type ReadingData = {
  obj: {
    reading: number | { [key: string]: number };
    timestamp?: string;
  };
};

type RangeType = { [key: string]: number[] };
type HeadersType = { [key: string]: string };
type LabelType = { [key: string]: string };
type ColorType = { [key: string]: string };

const headers: HeadersType = {
  rain_guage_readings: "Rain Guage",
  battery_voltage_readings: "Battery Voltage",
  atmospheric_tempratrature_readings: "Atmospheric Temperature",
  atmospheric_pressure_redings: "Atmospheric Pressure",
  atmospheric_humidity_readings: "Atmospheric Humidity",
  soil_temprature_readings: "Soil Temperature",
  lux_readings: "Lux Readings",
  wind_speed_readings: "Wind Speed",
  soil_moisture_reading_1: "Soil Moisture 1",
  soil_moistre_readings_2: "Soil Moisture 2",
  soil_humidity_readings: "Soil Humidity",
  leaf_wetness_readings: "Leaf Wetness",
  solar_voltage_readings: "Solar Voltage",
  npk_readings: "NPK Readings",
};

const label: LabelType = {
  rain_guage_readings: "mm",
  battery_voltage_readings: "Voltage",
  atmospheric_tempratrature_readings: "°Celsius",
  atmospheric_pressure_redings: "hPa",
  atmospheric_humidity_readings: "%RH",
  soil_temprature_readings: "°Celsius",
  lux_readings: "w/m²",
  wind_speed_readings: "km/hr",
  soil_moisture_reading_1: "cb",
  soil_moistre_readings_2: "cb",
  soil_humidity_readings: "%RH",
  leaf_wetness_readings: "%RH",
  solar_voltage_readings: "Voltage",
  npk_readings: "NPK Readings",
};

const color: ColorType = {
  rain_guage_readings: "#1f77b4",
  atmospheric_tempratrature_readings: "red",
  atmospheric_pressure_redings: "blue",
  atmospheric_humidity_readings: "lightgreen",
  soil_temprature_readings: "orange",
  lux_readings: "black",
  wind_speed_readings: "gray",
  soil_moisture_reading_1: "brown",
  soil_moistre_readings_2: "brown",
  soil_humidity_readings: "purple",
  leaf_wetness_readings: "green",
  solar_voltage_readings: "pink",
  battery_voltage_readings: "#bcbd22",
  npk_readings: "red",
};

const range: RangeType = {
  rain_guage_readings: [0, 100],
  atmospheric_tempratrature_readings: [0, 60],
  atmospheric_pressure_redings: [850, 1150],
  atmospheric_humidity_readings: [0, 110],
  soil_temprature_readings: [0, 60],
  lux_readings: [0, 50000],
  wind_speed_readings: [0, 20],
  soil_moisture_reading_1: [0, 40],
  soil_moistre_readings_2: [0, 40],
  soil_humidity_readings: [0, 200],
  leaf_wetness_readings: [0, 20],
  solar_voltage_readings: [0, 30],
  battery_voltage_readings: [0, 20],
  npk_readings: [0, 400],
};



const MultiChartDashboard: React.FC = () => {

  let a = new Date();
  let b = new Date();
  b.setDate(a.getDate() - 1);
  const dayjs = require('dayjs');


const startDate = dayjs().subtract(3, 'month').format('YYYY/MM/DD');


  const endDate = dayjs().format('YYYY/MM/DD');
  const farm_id = 539;
  

  const [charts, setCharts] = useState<
    { parameter: string; label: string; data: [number, number][] }[]
  >([]);
  const [selectedTimeline, setSelectedTimeline] = useState<string>("one_day");
  const [zoomRange, setZoomRange] = useState<[number, number] | null>([b.valueOf(), a.valueOf()+19800000]);


  useEffect(() => {
    const fetchAll = async () => {
      const promises = Object.keys(headers).map(async (key) => {
        try {
          const response = await axios.get<{ result: ReadingData[] }>(
            `https://fdcserver.escortskubota.com/admin/farmer/readings/?start_date=${startDate}&end_date=${endDate}&farm_id=${farm_id}&parameter=${key}`
          );
    
          const filtered = response.data.result.filter((item) => {
            const reading = item.obj.reading;
            if (typeof reading === "object") return true;
            return reading <= range[key][1] && reading >= range[key][0];
          });
    
          const readings = filtered.map((item) => {
            const reading = item.obj.reading;
            return typeof reading === "object" ? reading["leaf_humi"] ?? 0 : reading;
          });
    
          const timestamps = filtered.map((item) => {
            const input = item.obj.timestamp || "";
            const parsed = dayjs(input, "YYYY/MM/DD, hh:mm:ss A");
            return isNaN(parsed.valueOf()) ? 0 : parsed.valueOf() + 19800000;
          });
    
          const zipped: [number, number][] = timestamps.map((ts, i) => [ts, Number(readings[i])]);
    
          return {
            parameter: key,
            label: headers[key],
            data: zipped,
          };
        } catch (err) {
          console.error(`Failed fetching ${key}:`, err);
          return null;
        }
      });
    
      const results = await Promise.all(promises);
      setCharts(results.filter(Boolean) as typeof charts);
    };
    
    fetchAll();
  }, []);

  const updateData = (timeline: string) => {
    setSelectedTimeline(timeline); // update timeline state
    console.log(timeline)

    switch (timeline) {
      case "one_day":
         let a = new Date();
         let b = new Date();
        b.setDate(a.getDate() - 1);
        setZoomRange([b.valueOf(), a.valueOf()+19800000]);

        break;    
      case "one_week":
        let c = new Date();
        let d = new Date();
        d.setDate(c.getDate() - 7);
        setZoomRange([d.valueOf(), c.valueOf()]);
        break;

        case "one_month":
        let e = new Date();
        let f = new Date();
        f.setDate(e.getDate() - 30);
        setZoomRange([f.valueOf(), e.valueOf()]);
        break;
      case "all":
        ApexCharts.exec(
          "area-datetime",
          "zoomX",
          new Date("1 May 2024").getTime(),
          endDate
        );
        break;
      default:
        break;
    }
  };
  

  return (
    <>
      <div
        className="toolbar"
        style={{ marginBottom: 20, display: "flex", gap: 10 }}
      >
        {["one_day", "one_week", "one_month", "ytd", "all"].map((key) => (
          <button
            key={key}
            id={key}
            onClick={() => {
              updateData(key);
              console.log(key);
            }}
            
            style={{
              padding: "6px 12px",
              cursor: "pointer",
              backgroundColor: selectedTimeline === key ? "#775DD0" : "#eee",
              color: selectedTimeline === key ? "white" : "black",
              border: "none",
              borderRadius: 4,
            }}
          >
            {key === "one_day"
              ? "1D"
              : key === "one_week"
              ? "1W"
              : key === "one_month"
              ? "1M"
              : key.toUpperCase()}
          </button>
        ))}
      </div>

      <div style={{ padding: "20px" }}>
        {charts.map(({ parameter, label: chartLabel, data }) => {
          const options: ApexOptions = {
            chart: {
              id: `area-datetime-${parameter}`,
              type: "area",
              height: 350,
              zoom: { autoScaleYaxis: true },
              animations: {
                enabled: false
              },
              toolbar: {
                show: true,
                tools: {
                  pan: true,
                  zoom: false,
                  zoomin: true,
                  zoomout: true,
                  reset: false,
                  download: false,
                  selection: false,
                },
                autoSelected: "pan",
              },
            },
            colors: ['#00A877'],
            dataLabels: { enabled: false },
            markers: { size: 0 },
            xaxis: {
              type: "datetime",
              min: zoomRange?.[0],
              max: zoomRange?.[1],
              labels: { show: true },
              tooltip: { enabled: true },
            },
            
            yaxis: {
              // opposite: true,
              labels: {
                formatter: (val) => `${val}`,
                style: {
                  fontWeight: 500,
                },
              },
            },
            tooltip: {
              x: { format: "hh:mm:ss, dd MMM yyyy" },
              y: {
                formatter: (val) => `${val}`,
              },
            },
            fill: {
              type: "gradient",
              gradient: {
                shadeIntensity: 1,
                opacityFrom: 0.7,
                opacityTo: 0.9,
                stops: [0, 100],
              },
            },
          };

          return (
            <div key={parameter} style={{ marginBottom: "50px" }}>
              <h3>{chartLabel}</h3>
              <ReactApexChart
                options={options}
                series={[{ name: chartLabel, data }]}
                type="area"
                height={350}
              />
            </div>
          );
        })}
      </div>
    </>
  );
};

export default MultiChartDashboard;
