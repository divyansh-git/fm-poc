import axios from "axios";
import apiClient from "../auth/apiClient";

export const fetchLocationData = async (lat: number, lon: number): Promise<any> => {
  try {
    const res = await apiClient.get(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lon}`);
    console.log(res);
    return res.data;
  } catch (error) {
    console.error('Error fetching location:', error);
    throw new Error('Error fetching location');
  }
}
