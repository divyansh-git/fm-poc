import apiClient from "../auth/apiClient";

export const fetchAllFarmer = async ():Promise<any> => {
  const authToken = localStorage.getItem('authToken');
    const res = await apiClient.get(`https://fdcserver.escortskubota.com/admin/farmer/new`, {
      headers: {
        'Authorization': `Bearer ${authToken}`
      }
    })
    console.log(res);
    return res;
  }

  export const fetchFarmerByID = async (user_id: number):Promise<any> => {
    const authToken = localStorage.getItem('authToken');
    const res = await apiClient.get(`https://fdcserver.escortskubota.com/admin/farmer/new/${user_id}`, {
      headers: {
        'Authorization': `Bearer ${authToken}`
      }
    })
    console.log(res);
    return res;
  }

  export const fetchAllCrops = async ():Promise<any> => {
    const authToken = localStorage.getItem('authToken');
    const res = await apiClient.get(`https://fdcserver.escortskubota.com/admin/farmer/allCrops`, {
      headers: {
        'Authorization': `Bearer ${authToken}`
      }
    })
    console.log(res);
    return res;
  }

    export const fetchAllDevice = async ():Promise<any> => {
      const authToken = localStorage.getItem('authToken');
      const res = await apiClient.get(`https://fdcserver.escortskubota.com/admin/farmer/farm`, {
        headers: {
          'Authorization': `Bearer ${authToken}`
        }
      })
      console.log(res);
      return res;
    }

    export const fetchFarmByID = async (farm_id: number):Promise<any> => {
      const authToken = localStorage.getItem('authToken');
      const res = await apiClient.get(`https://fdcserver.escortskubota.com/admin/farmer/new/farm/${farm_id}`, {
        headers: {
          'Authorization': `Bearer ${authToken}`
        }
      })
      console.log(res);
      return res;
    }


  
    export const fetchcropCalender = async (id: number):Promise<any> => {
      const authToken = localStorage.getItem('authToken');
      const res = await apiClient.get(`https://fdcserver.escortskubota.com/farms/new/${id}`, {
        headers: {
          'Authorization': `Bearer ${authToken}`
        }
      })
      return res;
    }
  

    export const fetchcrop = async (id: number):Promise<any> => {
      const authToken = localStorage.getItem('authToken');
      const res = await apiClient.get(`https://fdcserver.escortskubota.com/farms/new/${id}`, {
        headers: {
          'Authorization': `Bearer ${authToken}`
        }
      })
      return res;
    }