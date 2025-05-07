import axios from "axios";

export const fetchNdviNdmi = async (farm_id: number,index:string) => {
  const res = await axios.get(`https://tonwv78p3g.execute-api.us-west-2.amazonaws.com/test1/report/${farm_id}/${index}`)
  return res;
}

export const fetchIoTData = async () => {
  const res = await axios.get(`https://fdcserver.escortskubota.com/cropAndWeatherMonitoring/IotFarms`)
  return res;
}