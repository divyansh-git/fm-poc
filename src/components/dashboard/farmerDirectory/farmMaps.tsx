'use client';

import React from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polygon } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import dynamic from "next/dynamic";

const Map = dynamic(() => import("react-leaflet").then((mod) => mod.MapContainer), { ssr: false });
const TileLayerComp = dynamic(() => import("react-leaflet").then((mod) => mod.TileLayer), { ssr: false });
const MarkerComp = dynamic(() => import("react-leaflet").then((mod) => mod.Marker), { ssr: false });
const PopupComp = dynamic(() => import("react-leaflet").then((mod) => mod.Popup), { ssr: false });
const PolylineComp = dynamic(() => import("react-leaflet").then((mod) => mod.Polyline), { ssr: false });


interface MapComponentProps {
  latitude: number;
  longitude: number;
//   polygon?: number[][][]; // Optional farm polygon [[ [lng, lat], [lng, lat], ... ]]
}

const FarmMap: React.FC<MapComponentProps> = ({ latitude, longitude }) => {
  // Convert polygon coordinates from [lng, lat] to [lat, lng] for Leaflet
//   const polygonLatLng = polygon
//     ? polygon.map((ring) => ring.map(([lng, lat]) => [lat, lng] as [number, number]))
//     : undefined;

  return (
<>
    {/* <Map
     center={centerPosition} zoom={15} style={{ height: "500px", width: "100%", marginTop:"20px" }}>
      <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                        url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
                    />

          {position?.length > 1 && (
              <PolylineComp positions={position} color="blue" weight={3} />
          )}
      </Map> */}
    <MapContainer
      center={[latitude, longitude]}
      zoom={15}
      style={{ height: '100%', width: '100%', minHeight: 400 }}
      scrollWheelZoom={true}
    >
      <TileLayer
        attribution='&copy; <a href="https://osm.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      <Marker position={[latitude, longitude]}>
        <Popup>Farm Location</Popup>
      </Marker>

      {/* {polygonLatLng && <Polygon positions={polygonLatLng} color="green" />} */}
    </MapContainer>
    </>
  );
};

export default FarmMap;
