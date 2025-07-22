import apiClient from "../auth/apiClient";

export const saveFieldActivityChilli = async(fieldactivitydata:object) => {
    const authToken = localStorage.getItem('authToken');
    console.log(fieldactivitydata);
    const res = await apiClient.post(`https://fdcserver.escortskubota.com/fdc/farmActivity/chilli`, {
        fieldactivitydata
    },{
      headers:{
        'Authorization':`bearer ${authToken}`
      }
    })
    console.log(res);
    return res;
  }

  export const saveFieldActivityGrape = async(fieldactivitydata:object) => {
    const authToken = localStorage.getItem('authToken');
    console.log(fieldactivitydata);
    const res = await apiClient.post(`https://fdcserver.escortskubota.com/fdc/farmActivity/grape`, {
        fieldactivitydata
    },{
      headers:{
        'Authorization':`bearer ${authToken}`
      }
    })
    console.log(res);
    return res;
  }
  

  export const fetchChilliFieldActivity = async ():Promise<any>=>{
    const authToken = localStorage.getItem('authToken');
    const res= await apiClient.get('https://fdcserver.escortskubota.com/fdc/farmActivity/chilliFieldActivity',{
      headers:{
        'Authorization':`bearer ${authToken}`
      }
    })
    return res.data;
  }

  export const fetchGrapeFieldActivity = async ():Promise<any>=>{
    const authToken = localStorage.getItem('authToken');
    const res= await apiClient.get('https://fdcserver.escortskubota.com/fdc/farmActivity/grapeFieldActivity',{
      headers:{
        'Authorization':`bearer ${authToken}`
      }
    })
    return res.data;
  }

  export const fetchAllFieldActivity = async ():Promise<any>=>{
    const authToken = localStorage.getItem('authToken');
    const res= await apiClient.get('https://fdcserver.escortskubota.com/fdc/farmActivity/allFieldActivity',{
      headers:{
        'Authorization':`bearer ${authToken}`
      }
    })
    return res.data;
  }

  export const deleteGrapeFieldActivity = async (id: number)=>{
    const authToken = localStorage.getItem('authToken');
    const res= await apiClient.delete(`https://fdcserver.escortskubota.com/fdc/farmActivity/deleteFieldActivityGrape/${id}`,{
      headers:{
        'Authorization':`bearer ${authToken}`
      }
    })
    return res;
  }

  export const deleteChilliFieldActivity = async (id: number)=>{
    const authToken = localStorage.getItem('authToken');
    const res= await apiClient.delete(`https://fdcserver.escortskubota.com/fdc/farmActivity/deleteFieldActivityChilli/${id}`,{
      headers:{
        'Authorization':`bearer ${authToken}`
      }
    })
    return res;
  }