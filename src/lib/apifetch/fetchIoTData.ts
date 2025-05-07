import axios from "axios";

export const fetchAllIoTData = async (farm_id: number):Promise<any> => {
    const res = await axios.get(`https://fdcserver.escortskubota.com/admin/farmer/farm/${farm_id}`, {
      headers: {
        'Authorization': `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJlbWFpbCI6ImRpdnlhbnNoLnJhc3RvZ2lAZXNjb3J0c2t1Ym90YS5jb20iLCJkZXBhcnRtZW50IjoiQUdSTyIsImlhdCI6MTcyNDE0MDM2Mn0.P_-Bf1xse3zm6UL6HjQgj1bWVzAVETB4MqSJB7EJcis`
      }
    })
    console.log(res);
    return res;
  }

