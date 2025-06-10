import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Line } from 'react-chartjs-2';

const options = {
    responsive: true,
    interaction: {
      mode: 'index',
      intersect: false,
    },
    maintainAspectRatio: false,
    tension: 0.4,
    stacked: true,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          font: {
            size: 10,
          },
        },
      },
      title: {
        display: true,
        text: 'Multi Axis Line Chart',
      },
    },
    scales: {
      y: {
        type: 'linear',
        display: true,
        position: 'left',
      },
      y1: {
        type: 'linear',
        display: true,
        position: 'right',
        // grid: {
        //   drawOnChartArea: false,
        // },
      },
    },
  };
  const apiUrl = 'https://tonwv78p3g.execute-api.us-west-2.amazonaws.com/test1/fmcc';

const AgroMultiChart = ({farmID, farmName}) => {
    const [ndviData, setNdviData] = useState('')
    const [ndmiData, setNdmiData] = useState('')
    const [data, setData] = useState(null);
    const [index, setIndex] = useState('NDVI');
  
    useEffect(() => {
      const fetchData = async () => {
        const response = await axios.get(apiUrl, {
          params: { farmID, farmName, index: 'NDVI' },
        });
        setNdviData(response.data);
        console.log("AVG INDEX VALUES 1 -----  ", response.data);
        const res = await axios.get(apiUrl, {
          params: { farmID, farmName, index: 'NDMI' },
        });
        setNdmiData(res.data);
        console.log("AVG INDEX VALUES 2 -----  ", response.data);
        setData(true)
      };
      fetchData();
    }, [farmID, farmName, index]);
  
    if (!data) return <div>Loading...</div>;
  
  //   const { Dates, Avg_index_values } = data;
    // const Dates = data.dates;
    // const numbers = data.avg_index_values;
  
  
    // const Avg_index_values = numbers.map(myFunction);
    //   function myFunction(value) {
    //       return value[0];
    //   }
  
  
  
    const chartData = {
      labels: ndviData?.dates ?? ndmiData?.dates,
      datasets: [
        {
          label: `Avg NDVI Values vs Time`,
          data: ndviData?.avg_index_values?.map(value => value[0]),
          fill: false,
          borderColor: 'rgb(75, 192, 192)',
          tension: 0.1,
          yAxisID: 'y'
        },
        {
          label: `Avg NDMI Values vs Time`,
          data: ndmiData?.avg_index_values?.map(value => value[0]),
          fill: false,
          borderColor: 'rgb(192, 75, 75)',
          tension: 0.1,
          yAxisID: 'y1'
        }
      ],
    };
    
  
    const handleIndexChange = (e) => {
      setIndex(e.target.value);
    };
  
    return (
      <div className='agro-chart-div'>
        {/* <div>
          <label htmlFor="index-select">Index:</label>
          <select id="index-select" value={index} onChange={handleIndexChange}>
            <option value="NDVI">NDVI</option>
            <option value="NDMI">NDMI</option>
            
          </select>
        </div> */}
        {/* {console.log("yes2 -----  ", Dates, Avg_index_values)} */}
        <div className='chart__wrapper'>
            <Line options={options} data={chartData} height={'250px'}></Line>
        </div>
      </div>
    );
  };

export default AgroMultiChart