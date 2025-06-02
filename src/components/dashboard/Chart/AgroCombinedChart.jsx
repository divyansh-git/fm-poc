import React, { useEffect, useState } from 'react';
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
import axios from 'axios';
import { Line } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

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
        text: "Combined data",
      },
    },
  };

  const apiUrl = 'https://tonwv78p3g.execute-api.us-west-2.amazonaws.com/test1/fmcc';

  const fields = [
    {index: 'NDVI', label: 'NDVI'},
    {index: 'NDMI', label: 'NDMI'},
    {index: 'NDVI', label: 'NDVI 02'},
    {index: 'NDMI', label: 'NDMI 02'},
  ]

const AgroCombinedChart = ({farmID1, farmName1, farmID2, farmName2}) => {
  ChartJS.defaults.font.size = 10;

    const [labels, setLabels] = useState(null)
    const [ndviData1, setNdviData1] = useState(null)
    const [ndmiData1, setNdmiData1] = useState(null)
    const [ndviData2, setNdviData2] = useState(null)
    const [ndmiData2, setNdmiData2] = useState(null)
    useEffect(()=>{
        const fetchData = async () => {
            const response = await axios.get(apiUrl, {
              params: {farmID:  farmID1, farmName: farmName1, index: "NDVI" },
            });
            console.log(response.data);
            setLabels(response?.data?.dates)
            
        };
        fetchData()
    },[])

    useEffect(()=>{
        const fetchData = async (farmID, farmName, index, method) => {
            let response = await axios.get(apiUrl, {
                params: { farmID, farmName, index},
              });
              console.log(response?.data?.avg_index_values)
              method(response?.data?.avg_index_values)
            //   if(index == 'NDVI') {
            //     setCombinedData(prev => {
            //         return ({...prev, labels: ndviData1?.dates})
            //     })
            //   }
            return response.data
        }
        const getArray = [
            {farm_id: farmID1, farm_name: farmName1, index: 'NDVI', method: setNdviData1},
            {farm_id: farmID1, farm_name: farmName1, index: 'NDMI', method: setNdmiData1},
            {farm_id: farmID2, farm_name: farmName2, index: 'NDVI', method: setNdviData2},
            {farm_id: farmID2, farm_name: farmName2, index: 'NDMI', method: setNdmiData2},
        ];
        getArray.forEach(async (item) => {
            const res = await fetchData(item.farm_id, item.farm_name, item.index, item.method)
            // console.log(res.data)
            // item.method(res.data)
        })
        // setNdviData1(fetchData(farmID1, farmName1, 'NDVI'))
        // setNdmiData1(fetchData(farmID1, farmName1, 'NDMI'))
        // setNdviData2(fetchData(farmID2, farmName2, 'NDVI'))
        // setNdmiData2(fetchData(farmID2, farmName2, 'NDMI'))

    },[farmID1, farmID2, farmName1, farmName2])

    const [combinedData, setCombinedData] = useState({
        labels: labels,
        datasets: [
            {
                label: 'Avg NDVI values vs time',
                data: ndviData1?.map(value => value[0]),
                fill: false,
                borderColor: 'rgb(75, 192, 192)',
                tension: 0.1,
            },
            {
                label: 'Avg NDMI values vs time',
                data: ndmiData1?.map(value => value[0]),
                fill: false,
                borderColor: 'rgb(192, 75, 75)',
                tension: 0.1,
            },
            {
                label: 'Avg NDVI 02 values vs time',
                data: ndviData2?.map(value => value[0]),
                fill: false,
                borderColor: 'rgba(75, 192, 192, 0.7)',
                tension: 0.1,
            },
            {
                label: 'Avg NDMI 02 values vs time',
                data: ndmiData2?.map(value => value[0]),
                fill: false,
                borderColor: 'rgba(192, 75, 75, 0.7)',
                tension: 0.1,
            },
        ]
    })

    console.log(combinedData)

    useEffect(()=>{
        setCombinedData({
            labels: labels,
            datasets: [
                {
                    label: 'Avg NDVI values vs time',
                    data: ndviData1?.map(value => value[0]),
                    fill: false,
                    borderColor: 'rgb(75, 192, 192)',
                    tension: 0.1,
                },
                {
                    label: 'Avg NDMI values vs time',
                    data: ndmiData1?.map(value => value[0]),
                    fill: false,
                    borderColor: 'rgb(192, 75, 75)',
                    tension: 0.1,
                },
                {
                    label: 'Avg NDVI 02 values vs time',
                    data: ndviData2?.map(value => value[0]),
                    fill: false,
                    borderColor: 'rgba(75, 192, 192, 0.4)',
                    tension: 0.1,
                },
                {
                    label: 'Avg NDMI 02 values vs time',
                    data: ndmiData2?.map(value => value[0]),
                    fill: false,
                    borderColor: 'rgba(192, 75, 75, 0.4)',
                    tension: 0.1,
                },
            ]
        })
        setData(combinedData)
    },[labels, ndmiData1, ndviData1, ndmiData2, ndviData2])
    // useEffect(()=>{
    //     const fetchData = async () => {
    //         const response = await axios.get(apiUrl, {
    //           params: { farmID1, farmName1, index: 'NDVI'},
    //         });
    //         setCombinedData(prev => ({...prev, labels: response.data?.dates}))
    //         console.log("AVG INDEX VALUES -----  ", response.data);
    //       };
    //       fetchData()
    // },[farmID1])

    const [data, setData] = useState(combinedData)
    console.log(data) // To show data (filtered)
    const [index, setIndex] = useState('all')
    const handleIndexChange = (e) => {
        setIndex(e.target.value)
        console.log(e.target.value)
    }
    useEffect(()=>{
        switch(index){
            case 'all':
                setData(combinedData)
                break;
            case 'NDVI':
                console.log(index)
                console.log(combinedData.datasets)
                setData(prev => ({...prev, datasets: [combinedData.datasets[0]] }))
                break;
            case 'NDMI': 
                setData(prev => ({...prev, datasets: [combinedData.datasets[1]] }))
                break;
            case 'NDVI-02':
                setData(prev => ({...prev, datasets: [combinedData.datasets[2]] }))
                break;
            case 'NDMI-02': 
                setData(prev => ({...prev, datasets: [combinedData.datasets[3]] }))
                break;
            default: 
                setData(combinedData)
                break;
        }
    }, [index])
  return (
    <div>
        <div>
          <label htmlFor="index-select">Index:</label>
          <select id="index-select" value={index} onChange={handleIndexChange}>
            <option value="all">All values</option>
            <option value="NDVI">NDVI</option>
            <option value="NDMI">NDMI</option>
            <option value="NDVI-02">NDVI 02</option>
            <option value="NDMI-02">NDMI 02</option>
          </select>
        </div>
        {/* {console.log("yes2 -----  ", Dates, Avg_index_values)} */}
        <div className='chart__wrapper'>
            <Line options={options} data={data} height={'250px'}></Line>
        </div>
    </div>
  )
}

export default AgroCombinedChart