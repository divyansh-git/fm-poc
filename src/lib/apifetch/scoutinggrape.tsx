import apiClient from "../auth/apiClient";

export const saveScoutingGrape = async(scoutingdata:object) => {
    const authToken = localStorage.getItem('authToken');
    console.log(scoutingdata);
    const res = await apiClient.post(`https://fdcserver.escortskubota.com/fdc/scouting/grape`, {
        scoutingdata
    },{
      headers:{
        'Authorization':`bearer ${authToken}`
      }
    })
    console.log(res);
    return res;
  }

  export const fetchScoutingGrape=async(crop_id:string,date:string)=>{
    const authToken = localStorage.getItem('authToken');
    const res = await apiClient.get(`https://fdcserver.escortskubota.com/fdc/scouting/grape?crop_id=${crop_id}&date=${date}`,{
    headers:{
      'Authorization':`bearer ${authToken}`
    }
  })
  console.log(res);
  return res.data;
  }


  export const fetchScoutingGrapeDate = async (crop_id: string):Promise<any>=>{
    const authToken = localStorage.getItem('authToken');
    const res= await apiClient.get(`https://fdcserver.escortskubota.com/fdc/scouting/GrapeDate?crop_id=${crop_id}`,{
      headers:{
        'Authorization':`bearer ${authToken}`
      }
    })
    return res.data;
  }

  export const editScoutingGrapeData = async(id:number,row_number:number, plant_number:number,ndvi1:number, ndvi2:number, ndvi3:number) => {
    const authToken = localStorage.getItem('authToken');
    console.log(id);
    const res = await apiClient.put(`https://fdcserver.escortskubota.com/fdc/scouting/GrapeEdit/${id}`, {
      row_number, plant_number,ndvi1, ndvi2, ndvi3
    },{
      headers:{
        'Authorization':`bearer ${authToken}`
      }
    })
    console.log(res);
    return res;
  }

  export const deleteScoutingGrapeData = async (id: number)=>{
    const authToken = localStorage.getItem('authToken');
    const res= await apiClient.delete(`https://fdcserver.escortskubota.com/fdc/scouting/scoutingGrapeDelete/${id}`,{
      headers:{
        'Authorization':`bearer ${authToken}`
      }
    })
    return res;
  }
