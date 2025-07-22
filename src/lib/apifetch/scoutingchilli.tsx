import apiClient from "../auth/apiClient";

export const saveScoutingChilli = async(scoutingdata:object) => {
    const authToken = localStorage.getItem('authToken');
    console.log(scoutingdata);
    const res = await apiClient.post(`https://fdcserver.escortskubota.com/fdc/scouting/chilli`, {
        scoutingdata
    },{
      headers:{
        'Authorization':`bearer ${authToken}`
      }
    })
    console.log(res);
    return res;
  }

  export const fetchScoutingChilli = async (crop_id: string, date: string) =>{
    const authToken = localStorage.getItem('authToken');
    const res = await apiClient.get(`https://fdcserver.escortskubota.com/fdc/scouting/chilli?crop_id=${crop_id}&date=${date}`,{
    headers:{
      'Authorization':`bearer ${authToken}`
    }
  })
  console.log(res);
  return res.data;
  }

  export const fetchAllScoutingData = async ():Promise<any>=>{
    const authToken = localStorage.getItem('authToken');
    const res= await apiClient.get('https://fdcserver.escortskubota.com/fdc/scouting/allScoutingData',{
      headers:{
        'Authorization':`bearer ${authToken}`
      }
    })
    return res.data;
  }

  export const fetchScoutingDataById = async (crop_id: number):Promise<any>=>{
    const authToken = localStorage.getItem('authToken');
    const res= await apiClient.get(`https://fdcserver.escortskubota.com/fdc/scouting/scoutingById?crop_id=${crop_id}`,{
      headers:{
        'Authorization':`bearer ${authToken}`
      }
    })
    return res.data;
  }

  export const fetchScoutingChilliDate = async (crop_id: string):Promise<any>=>{
    const authToken = localStorage.getItem('authToken');
    const res= await apiClient.get(`https://fdcserver.escortskubota.com/fdc/scouting/chilliDate?crop_id=${crop_id}`,{
      headers:{
        'Authorization':`bearer ${authToken}`
      }
    })
    return res.data;
  }

  export const editScoutingChilliData = async(id:number,row_number:number, plant_number:number,ndvi1:number, ndvi2:number, ndvi3:number) => {
    const authToken = localStorage.getItem('authToken');
    console.log(id);
    const res = await apiClient.put(`https://fdcserver.escortskubota.com/fdc/scouting/ChilliEdit/${id}`, {
      row_number, plant_number,ndvi1, ndvi2, ndvi3
    },{
      headers:{
        'Authorization':`bearer ${authToken}`
      }
    })
    console.log(res);
    return res;
  }

  export const deleteScoutingChilliData = async (id: number)=>{
    const authToken = localStorage.getItem('authToken');
    const res= await apiClient.delete(`https://fdcserver.escortskubota.com/fdc/scouting/scoutingChilliDelete/${id}`,{
      headers:{
        'Authorization':`bearer ${authToken}`
      }
    })
    return res;
  }

  
  export const fetchAllScoutingDataById = async (crop_id: string)=>{
    const authToken = localStorage.getItem('authToken');
    const res= await apiClient.get(`https://fdcserver.escortskubota.com/fdc/scouting/chilli/${crop_id}`,{
      headers:{
        'Authorization':`bearer ${authToken}`
      }
    })
    return res;
  }

  export const fetchAllGrapeScoutingDataById = async (crop_id: string)=>{
    const authToken = localStorage.getItem('authToken');
    const res= await apiClient.get(`https://fdcserver.escortskubota.com/fdc/scouting/grape/${crop_id}`,{
      headers:{
        'Authorization':`bearer ${authToken}`
      }
    })
    return res;
  }

 