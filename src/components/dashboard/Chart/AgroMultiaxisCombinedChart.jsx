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


const AgroMultiaxisCombinedChart = ({ farmID1, farmName1, farmID2, farmName2 }) => {
    const [labels, setLabels] = useState(null)
    const [ndviData1, setNdviData1] = useState(null)
    const [ndmiData1, setNdmiData1] = useState(null)
    const [ndviData2, setNdviData2] = useState(null)
    const [ndmiData2, setNdmiData2] = useState(null)
    const [combinedData, setCombinedData] = useState({
        labels: labels,
        datasets: [
            {
                label: 'Avg NDVI values vs time',
                data: ndviData1?.map(value => value[0]),
                fill: false,
                borderColor: 'rgb(75, 192, 192)',
                tension: 0.1,
                yAxisID: 'y'
            },
            {
                label: 'Avg NDMI values vs time',
                data: ndmiData1?.map(value => value[0]),
                fill: false,
                borderColor: 'rgb(192, 75, 75)',
                tension: 0.1,
                yAxisID: 'y'
            },
            {
                label: 'Avg NDVI 02 values vs time',
                data: ndviData2?.map(value => value[0]),
                fill: false,
                borderColor: 'rgba(75, 192, 192, 0.7)',
                tension: 0.1,
                yAxisID: 'y1'
            },
            {
                label: 'Avg NDMI 02 values vs time',
                data: ndmiData2?.map(value => value[0]),
                fill: false,
                borderColor: 'rgba(192, 75, 75, 0.7)',
                tension: 0.1,
                yAxisID: 'y1'
            },
        ]
    })
    const [selectedOption1, setSelectedOption1] = useState({ ...combinedData.datasets[0], yAxisID: 'y' })
    const [selectedOption2, setSelectedOption2] = useState({ ...combinedData.datasets[2], yAxisID: 'y1' })
    useEffect(() => {
        const fetchData = async () => {
            const response = await axios.get(apiUrl, {
                params: { farmID: farmID1, farmName: farmName1, index: "NDVI" },
            });
            console.log(response.data);
            setLabels(response?.data?.dates)
        };
        fetchData()
    }, [])
    useEffect(() => {
        const fetchData = async (farmID, farmName, index, method) => {
            let response = await axios.get(apiUrl, {
                params: { farmID, farmName, index },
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
            { farm_id: farmID1, farm_name: farmName1, index: 'NDVI', method: setNdviData1 },
            { farm_id: farmID1, farm_name: farmName1, index: 'NDMI', method: setNdmiData1 },
            { farm_id: farmID2, farm_name: farmName2, index: 'NDVI', method: setNdviData2 },
            { farm_id: farmID2, farm_name: farmName2, index: 'NDMI', method: setNdmiData2 },
        ];
        getArray.forEach(async (item) => {
            const res = await fetchData(item.farm_id, item.farm_name, item.index, item.method)
            
        })
        // leftIndexHandler("NDVI")
        // rightIndexHandler("NDVI")

    }, [farmID1, farmID2, farmName1, farmName2])


    // useEffect(()=>{
    //     setSelectedOption1({...combinedData.datasets[0], yAxisID: 'y'})
    //     setSelectedOption2({...combinedData.datasets[2], yAxisID: 'y1'})
    // },[combinedData])

    useEffect(() => {
        setCombinedData({
            labels: labels,
            datasets: [
                {
                    label: 'Avg NDVI values vs time',
                    data: ndviData1?.map(value => value[0]),
                    fill: false,
                    borderColor: 'rgb(75, 192, 192)',
                    tension: 0.1,
                    yAxisID: 'y'
                },
                {
                    label: 'Avg NDMI values vs time',
                    data: ndmiData1?.map(value => value[0]),
                    fill: false,
                    borderColor: 'rgb(192, 75, 75)',
                    tension: 0.1,
                    yAxisID: 'y'
                },
                {
                    label: 'Avg NDVI 02 values vs time',
                    data: ndviData2?.map(value => value[0]),
                    fill: false,
                    borderColor: 'rgba(75, 192, 192, 0.4)',
                    tension: 0.1,
                    yAxisID: 'y1'
                },
                {
                    label: 'Avg NDMI 02 values vs time',
                    data: ndmiData2?.map(value => value[0]),
                    fill: false,
                    borderColor: 'rgba(192, 75, 75, 0.4)',
                    tension: 0.1,
                    yAxisID: 'y1'
                },
            ]
        })
        setData({
            labels: combinedData?.labels,
            datasets: [
                selectedOption1,
                selectedOption2
            ]
        })
    }, [labels, ndmiData1, ndviData1, ndmiData2, ndviData2, selectedOption1, selectedOption2])

    const [data, setData] = useState({
        labels: combinedData?.labels,
        datasets: [
            selectedOption1,
            selectedOption2
        ]
    })

    const leftIndexHandler = (index) => {
        switch (index) {
            case "NDVI":
                setSelectedOption1({ ...combinedData.datasets[0], yAxisID: 'y' })
                break;
            case "NDMI":
                setSelectedOption1({ ...combinedData.datasets[1], yAxisID: 'y' })
                break;
            default:
                setSelectedOption1({ ...combinedData.datasets[0], yAxisID: 'y' })
        }
    }
    
    const rightIndexHandler = (index) => {
        switch (index) {
            case "NDVI":
                setSelectedOption2({ ...combinedData.datasets[2], yAxisID: 'y' })
                break;
            case "NDMI":
                setSelectedOption2({ ...combinedData.datasets[3], yAxisID: 'y' })
                break;
            default:
                setSelectedOption2({ ...combinedData.datasets[2], yAxisID: 'y' })
        }
    }

    return (
        <div>
            <div style={{display: 'flex', justifyContent: 'space-evenly'}}>
                <div>
                    <label htmlFor="index-select-1">Index1:</label>
                    <select id="index-select-1" defaultValue="NDVI" onChange={(e) => { leftIndexHandler(e.target.value)}}>
                        <option value="NDVI">NDVI</option>
                        <option value="NDMI">NDMI</option>
                    </select>
                </div>
                <div>
                    <label htmlFor="index-select-2">Index2:</label>
                    <select id="index-select-2" defaultValue="NDVI" onChange={(e) => { rightIndexHandler(e.target.value) }}>
                        <option value="NDVI">NDVI</option>
                        <option value="NDMI">NDMI</option>
                    </select>
                </div>
            </div>
            <div className='chart__wrapper'>
                <Line options={options} data={data} height={'250px'}></Line>
            </div>
        </div>
    )
}

export default AgroMultiaxisCombinedChart