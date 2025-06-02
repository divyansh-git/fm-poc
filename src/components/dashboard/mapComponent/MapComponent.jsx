import React, { useEffect, useState ,useRef} from 'react'
import "./mapComponent.css"
import "leaflet/dist/leaflet.css"
import { MapContainer, TileLayer, Marker, useMap, Popup, LayersControl, ImageOverlay,Polygon, GeoJSON } from 'react-leaflet'
import markerLink from "leaflet/dist/images/marker-icon.png"
import L from 'leaflet'
import axios from 'axios'
import Histogram from '../Chart/Histogram'
import { useLocation } from 'react-router-dom'
import { useMapEvents } from 'react-leaflet/hooks'
import {ndvi_data} from "./ndvi.js";

const MyIcon = L.icon({
    iconUrl: markerLink,
})


function ChangeView({ center, zoom }) {
    const map = useMap();
    map.setView(center, zoom);
    return null;
}
const MapComponent = ({ mapCenter, locationsArray, currentFarm }) => {
    // const location = useLocation();
    console.log(location.pathname)
    console.log(mapCenter)
    console.log(locationsArray)
    console.log(currentFarm)

    const [centerMap, setCenterMap] = useState(mapCenter)
    console.log(centerMap)
    const [bounds, setBounds] = useState([])
    const [NDVI, setNDVI] = useState('')
    // const [IOT, setIot] = useState(iot);
    const [NDMI, setNDMI] = useState('')

    const fetchCoordinateDetails = async () => {
        const res = await axios.get(`https://tonwv78p3g.execute-api.us-west-2.amazonaws.com/test1/metadata?farmID=${currentFarm?.id}&farmName=${currentFarm?.farm_name}`)
        setBounds(res?.data?.imageoverlaycoords)
        const data = res?.data?.fieldboundary
        const regex = /\d+\.\d+/g; // matches all numbers in the string
        const numbers = data.match(regex).map(Number); // extracts and converts numbers to numbers

        const arrays = [];
        for (let i = 0; i < numbers.length; i += 2) {
            arrays.push([numbers[i + 1], numbers[i]]); // reverse the numbers within each subarray
        }

        console.log(arrays);
        setBounds(arrays);
        // setMapCenter(res?.data?.imageoverlaycoords[0])
        // setMapCenter([res?.data?.imageoverlaycoords[0][1],res?.data?.imageoverlaycoords[0][0]])
        setCenterMap([res?.data?.imageoverlaycoords[0][1], res?.data?.imageoverlaycoords[0][0]]) // we have added the 0.0023 & 0.001 value just to get the bounds within the limit of mao container view, its just a hit and trail value and its done for temporay purpose, there has to be a good way to do it.
        console.log([res?.data?.imageoverlaycoords[0][1], res?.data?.imageoverlaycoords[0][0]])
        console.log(res.data)
    }
    console.log(bounds)
     // const boundses = new LatLngBounds(bounds)
     let yourDate = new Date();
     yourDate=yourDate.toISOString().split('T')[0]
     function formatDate(yourDate) {
       var d = new Date(yourDate),
           month = '' + (d.getMonth() + 1),
           day = '' + d.getDate(),
           year = d.getFullYear();
 
       if (month.length < 2) 
           month = '0' + month;
       if (day.length < 2) 
           day = '0' + day;
 
       return [year, month, day].join('-');
     }
     const fDate=formatDate(yourDate);
     console.log(fDate)
     const [index,setIndex]=useState("")
     // const [date,setDate] =useState("");
     const [date, setDate] = useState(fDate);
     const [coordinates, setCoordinates] = useState([]);

    useEffect(() => {
        if (currentFarm?.id) {
            fetchCoordinateDetails()
            fetchImageOverlay()
            setIndex(""); // whenever the new location of farm is selected, the historam should dissappear and it should wait for the again selection of NDMI and NDVI values
        }
    }, [currentFarm])

    useEffect(() => {
        if (currentFarm?.id) {
            fetchCoordinateDetails()
            fetchImageOverlay()
        }
    }, [date])

  


    console.log(ndvi_data.ndvi)
    return (
      
        <div className={`map__component_${currentFarm?"addedClass":""}`}>
            {(location.pathname==="/agro"&&currentFarm)?<input onChange={event => setDate(event.target.value)} value={date} type="date" />:<></>}  
            {/* condition is added just to make sure date selection option must not appear on overview page, if map is selected i.e IOT and AGRO page the only date option must appear. */}
            {centerMap ?? mapCenter ?
                <MapContainer key={centerMap?.toString()} center={centerMap ?? mapCenter} zoom={5} scrollWheelZoom={false}>
                    <ChangeView center={centerMap ?? mapCenter} zoom={currentFarm?.id ? 20 : 5} />
                    <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                        url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
                    />
                            

                    {locationsArray ?
                        locationsArray?.map((locObj, index) => {
                            return (
                                <Marker key={index + locObj} position={locObj?.geocode} icon={greenIcon}  >
                                    <Popup>
                                        {locObj?.popup}
                                    </Popup>
                                </Marker>
                            )
                        })
                        :
                        <></>
                    }
                   
                    <Polygon pathOptions={{color:"yellow",fill:false}} positions={bounds} />
                </MapContainer>
                :
                <></>
            }
        </div>
    )
}

export default MapComponent;