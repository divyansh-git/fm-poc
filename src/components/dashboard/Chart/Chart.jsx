import React, { useState, useEffect, useRef } from "react";
import "./Chart.css";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { Line } from "react-chartjs-2";
import axios from "axios";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

export default function Chart({ iot, farmId }) {
  console.log(iot);
  ChartJS.defaults.font.size = 10;
  console.log("hi iot data", iot);
  const initailLabel = iot?.readings?.atmospheric_humidity_readings?.map(
    (element) => element.timestamp.toString().split(', ')[1]
  );
  const [labels, setLabels] = useState(initailLabel?.filter((item, index) => ((index % 4) === 0)));

  const iotDataSet = [
    {
      label: "Air Temperature",
      data: iot?.readings?.atmospheric_tempratrature_readings?.map(
        (data) => data.reading
      ).filter((item, index) => ((index % 4) === 0)),
      borderColor: "rgb(243, 58, 29)",
      backgroundColor: "rgba(243, 58, 29,0.5)",
    },
    {
      label: "Air Pressure",
      data: iot?.readings?.atmospheric_pressure_redings?.map(
        (data) => data.reading
      ).filter((item, index) => ((index % 4) === 0)),
      borderColor: "rgb(30, 179, 55)",
      backgroundColor: "rgba(30, 179, 55,0.5)",
    },
    {
      label: "Air Humidity",
      data: iot?.readings?.atmospheric_humidity_readings?.map(
        (data) => data.reading
      ).filter((item, index) => ((index % 4) === 0)),
      borderColor: "rgb(202, 76, 207)",
      backgroundColor: "rgba(202, 76, 207,0.5)",
    },
    {
      label: "Leaf Wetness",
      data: iot?.readings?.leaf_wetness_readings?.map((data) => data.reading).filter((item, index) => ((index % 4) === 0)),
      borderColor: "rgb(222, 217, 89)",
      backgroundColor: "rgba(222, 217, 89,0.5)",
    },
    {
      label: "Canopy Temperature",
      data: iot?.readings?.canopy_temparture_readings?.map(
        (data) => data.reading
      ).filter((item, index) => ((index % 4) === 0)),
      borderColor: "rgb(156, 155, 152)",
      backgroundColor: "rgba(156, 155, 152,0.5)",
    },
    {
      label: "Soil Moisture_1",
      data: iot?.readings?.soil_moisture_reading_1?.map((data) => data.reading).filter((item, index) => ((index % 4) === 0)),
      borderColor: "rgb(243, 141, 46)",
      backgroundColor: "rgba(243, 141, 46,0.5)",
    },
    {
      label: "Precipitation",
      data: iot?.readings?.rain_guage_readings?.map((data) => data.reading).filter((item, index) => ((index % 4) === 0)),
      borderColor: "rgb(53, 122, 212)",
      backgroundColor: "rgba(53, 122, 212,0.5)",
    },
  ];

  const [selectedOption, setSelectedOption] = useState(iotDataSet);
  const startDate = useRef()
  const endDate = useRef()
  const selectedField = useRef()
  const [data, setData] = useState({
    labels,
    datasets: selectedOption,
  });
  const [isDateEnabled, setIsDateEnabled] = useState(false);
  const handleSelectChange = (e) => {
    const selectedValue = e.target.value;
    console.log(selectedValue)
    console.log(selectedField.current.value)
    const selectedObject = iotDataSet.find(
      (dataSet) => dataSet?.label === selectedValue
    );
    console.log("%chey buddy", "color: green; font-size: larger", selectedObject);
    if (selectedValue === "all") {
      setSelectedOption(iotDataSet);
      setIsDateEnabled(false)
      setData({
        labels,
        datasets: iotDataSet,
      });
    } else {
      setSelectedOption(selectedObject);
      setIsDateEnabled(true)
      setData({
        labels,
        datasets: [selectedObject],
      });
    }
  };

  console.log("hey option", selectedOption);

  console.log(data);
  const options = {
    tension: 0.3,
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "bottom",
        labels: {
          font: {
            size: 10,
          }
        }
      },
      scales: {
        y: {
          ticks: {
            font: {
              size: 10,
            }
          }
        }
      },
      title: {
        display: false,
        text: "Chart.js Line Chart",
      },
    },
  };
  const dateRangeHanlder = (e) => {
    e.preventDefault()
    console.log(startDate.current.value)
    console.log(endDate.current.value)
    if(!startDate.current.value || !endDate.current.value) {
      alert("Please select both the dates")
    } else {
      const fetchRangeData = async () => {
        const res = await axios.get(`https://fmserver.escorts.co.in/admin/farmer/readings?parameter=rain_guage_readings&start_date=${startDate.current.value}&end_date=${endDate.current.value}&farm_id=${farmId}`)
        console.log(res)
      }
      fetchRangeData()
    }
  }
  return (
    <>
      {iot ? <>
        <div className="chart__wrapper">
          <Line options={options} data={data} className="chart_chart" style={{ height: "250px" }} />
        </div>
        <div className="chart__controller__inputs">
          <div className="chart__dropdown">
            <select ref={selectedField} onChange={handleSelectChange} className="chart__select">
              <option key="all" value="all">
                All Values
              </option>
              {iotDataSet.map((dataSet) => (
                <option key={dataSet.label} value={dataSet.label}>
                  {dataSet.label}
                </option>
              ))}
            </select>
          </div>
          {isDateEnabled && <form className="dateRange__form" onSubmit={dateRangeHanlder}>
            <div className="chart__daterange__input">
              <input ref={startDate} type="date" placeholder="Date From" title="Date from" />
            </div>
            <div className="chart__daterange__input">
              <input ref={endDate} type="date" placeholder="Date upto" title="Date upto" />
            </div>
            <button type="submit">Submit</button>
          </form>}
        </div>
      </> :
        <h2>Select farm to show data chart</h2>
      }
    </>
  );
}
