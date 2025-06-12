// import React, { useEffect } from "react";
// import ReactApexChart from "react-apexcharts";
// import ApexCharts, { ApexOptions } from "apexcharts";
// import dayjs from "dayjs";
// import axios from "axios";
// import customParseFormat from "dayjs/plugin/customParseFormat";

// type RangeType = {
//   [key: string]: number[];
// };

// type ReadingData = {
//   obj: {
//     reading: number | { [key: string]: number };
//     timestamp?: string;
//   };
// };

// const range: RangeType = {
//   rain_guage_readings: [0, 2],
//   atmospheric_tempratrature_readings: [0, 60],
//   atmospheric_pressure_redings: [850, 1150],
//   atmospheric_humidity_readings: [0, 110],
//   soil_temprature_readings: [0, 60],
//   lux_readings: [0, 50000],
//   wind_speed_readings: [0, 20],
//   soil_moisture_reading_1: [0, 40],
//   soil_moistre_readings_2: [0, 40],
//   soil_humidity_readings: [0, 200],
//   leaf_wetness_readings: [0, 20],
//   solar_voltage_readings: [0, 30],
//   battery_voltage_readings: [0, 20],
//   npk_readings: [0, 400],
// };

// const ApexChart: React.FC = () => {
//   const [data, setData] = React.useState<[number, number][]>([]);
//   const [state, setState] = React.useState<{
//     series: {name: string; data: [number, number][] }[];
//     options: ApexOptions;
//     selection: string;
//   }>({
//     series: [
//       {
//         name : "birbal",
//         data: data,
//       },
//     ],
//     options: {
//       chart: {
//         id: "area-datetime",
//         type: "area",
//         height: 350,
//         zoom: {
//           autoScaleYaxis: true,
//         },
//         toolbar: {
//           show: true,
//           tools: {
//             download: false,
//             selection: false,
//             // zoom: false,
//             // zoomin: false,
//             // zoomout: false,
//             // pan: false,
//             // reset: false,
//           },
//           autoSelected: "pan",
//         },
//       },
      
//       annotations: {
//         yaxis: [
//           {
//             y: 30,
//             borderColor: "#999",
//             label: {
              
//               style: {
//                 color: "#fff",
//                 background: "#00E396",
//               },
//             },
//           },
//         ],
//         xaxis: [
//           {
//             x: new Date("14 Nov 2012").getTime(),
//             borderColor: "#999",
//             label: {
//               text: "Rally",
//               style: {
//                 color: "#fff",
//                 background: "#775DD0",
//               },
//             },
//           },
//         ],
//       },
//       dataLabels: {
//         enabled: false,
//       },
//       markers: {
//         size: 0,
//       },
//       xaxis: {
//         type: "datetime",
//         min: new Date("01 Mar 2025").getTime(),
//         tickAmount: 6,
//       },
//       tooltip: {
//         x: {
//           format: "hh:mm:ss, dd MMM yyyy",
//         },
//       },
//       fill: {
//         type: "gradient",
//         gradient: {
//           shadeIntensity: 1,
//           opacityFrom: 0.7,
//           opacityTo: 0.9,
//           stops: [0, 100],
//         },
//       },
//     },
//     selection: "one_year",
//   });

//   useEffect(() => {
//     setState((prev) => ({
//       ...prev,
//       series: [{ name: "birbal", data }],
//     }));
//   }, [data]);
  
//   useEffect(() => {
//     const fetchData = async () => {
//       const startDate = "2025/01/01";
//       const endDate = "2025/06/11";
//       const farm_id = 539;
//       const Parameter = "atmospheric_tempratrature_readings";

//       try {
//         const response = await axios.get<{ result: ReadingData[] }>(
//           https://fdcserver.escortskubota.com/admin/farmer/readings/?start_date=${startDate}&end_date=${endDate}&farm_id=${farm_id}&parameter=${Parameter}
//         );

//         const filteredData = response.data.result.filter((item) => {
//           if (typeof item.obj.reading === "object") {
//             // If reading is object, you might want to filter differently or just include all for now
//             return true; 
//           } else {
//             return (
//               item.obj.reading <= range[Parameter][1] &&
//               range[Parameter][0] <= item.obj.reading
//             );
//           }
//         });

//         const Readings = filteredData.map((item) => {
//           if (typeof item.obj.reading === "object") {
//             return item.obj.reading["leaf_humi"] ?? 0; // fallback 0 if undefined
//           } else {
//             return item.obj.reading;
//           }
//         });

//         dayjs.extend(customParseFormat);

//         const Timestamps = filteredData.map((item) => {
//           const input = item.obj.timestamp || "";
//           const parsed = dayjs(input, "YYYY/MM/DD, hh:mm:ss A");
//           const timestampMs = parsed.valueOf();

//           if (isNaN(timestampMs)) {
//             console.warn("Invalid timestamp:", input);
//             return 0;
//           }
//           return timestampMs;
//         });

//         const zipped: [number, number][] = Timestamps.map((ts, i) => [
//           ts,
//           Number(Readings[i]),
//         ]);

//         setData(zipped);
//       } catch (error) {
//         console.error("Error fetching data:", error);
//       }
//     };

//     fetchData();
//   }, []);

//   const updateData = (timeline: string) => {
//     setState((prev) => ({
//       ...prev,
//       selection: timeline,
//     }));

//     switch (timeline) {
//       case "one_month":
//         ApexCharts.exec(
//           "area-datetime",
//           "zoomX",
//           new Date("28 May 2025").getTime(),
//           new Date("27 Jun 2025").getTime()
//         );
//         break;
//       case "six_months":
//         ApexCharts.exec(
//           "area-datetime",
//           "zoomX",
//           new Date("27 Jan 2025").getTime(),
//           new Date("27 Jun 2025").getTime()
//         );
//         break;
//       case "one_year":
//         ApexCharts.exec(
//           "area-datetime",
//           "zoomX",
//           new Date("27 Feb 2012").getTime(),
//           new Date("27 Feb 2013").getTime()
//         );
//         break;
//       case "ytd":
//         ApexCharts.exec(
//           "area-datetime",
//           "zoomX",
//           new Date("01 Jan 2013").getTime(),
//           new Date("27 Feb 2013").getTime()
//         );
//         break;
//       case "all":
//         ApexCharts.exec(
//           "area-datetime",
//           "zoomX",
//           new Date("23 Jan 2024").getTime(),
//           new Date("27 Jun 2025").getTime()
//         );
//         break;
//       default:
//         break;
//     }
//   };

//   return (
//     <div>
//       <div id="chart">
//         <div
//           className="toolbar"
//           style={{ marginBottom: 20, display: "flex", gap: 10 }}
//         >
//           {["one_month", "six_months", "one_year", "ytd", "all"].map((key) => (
//             <button
//               key={key}
//               id={key}
//               onClick={() => updateData(key)}
//               className={state.selection === key ? "active" : ""}
//               style={{
//                 padding: "6px 12px",
//                 cursor: "pointer",
//                 backgroundColor: state.selection === key ? "#775DD0" : "#eee",
//                 color: state.selection === key ? "white" : "black",
//                 border: "none",
//                 borderRadius: 4,
//               }}
//             >
//               {key === "one_month"
//                 ? "1M"
//                 : key === "six_months"
//                 ? "6M"
//                 : key === "one_year"
//                 ? "1Y"
//                 : key.toUpperCase()}
//             </button>
//           ))}
//         </div>

//         <div id="chart-timeline">
//           <ReactApexChart
//             options={state.options}
//             series={state.series}
//             type="area"
//             height={350}
//           />
//         </div>
//       </div>
//       <div id="html-dist"></div>
//     </div>
//   );
// };

// export default ApexChart;


