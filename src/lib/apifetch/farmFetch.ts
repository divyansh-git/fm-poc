import apiClient from "../auth/apiClient";

export const fetchfarmer = async (farmer: string) => {
  const authToken = localStorage.getItem('authToken');
  const res = await apiClient.get(`https://fdcserver.escortskubota.com/admin/farmer?search=${farmer}`, {
    headers: {
      'Authorization': `Bearer ${authToken}`
    }
  })
  return res;
}
export const fetchfarm = async (farmer_id: number) => {
  const authToken = localStorage.getItem('authToken');
  const res = await apiClient.get(`https://fdcserver.escortskubota.com/admin/farmer/getdetails/${farmer_id}`, {
    headers: {
      'Authorization': `Bearer ${authToken}`
    }
  })
  console.log(res);
  return res;
}