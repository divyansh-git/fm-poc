import axios from "axios";
import apiClient from "../auth/apiClient";

export const fetchAllIoTData = async (farm_id: number):Promise<any> => {
  const authToken = localStorage.getItem('authToken');
    const res = await apiClient.get(`https://fdcserver.escortskubota.com/admin/farmer/farm/${farm_id}`, {
      headers: {
        'Authorization': `Bearer ${authToken}`
      }
    })
    console.log(res);
    return res;
  }

