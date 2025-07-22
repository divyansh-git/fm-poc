import apiClient from "../auth/apiClient";

export const fetchNdviNdmi = async (farm_id: number,index:string) => {
  const res = await apiClient.get(`https://tonwv78p3g.execute-api.us-west-2.amazonaws.com/test1/report/${farm_id}/${index}`)
  return res;
}

export const fetchIoTData = async () => {
  const res = await apiClient.get(`https://fdcserver.escortskubota.com/cropAndWeatherMonitoring/IotFarms`)
  return res;
}