import apiClient from "../auth/apiClient";

  export const updateSTById = async(id:number, stage:string, tasks:object[], week:number[]|string[]) => {
    const authToken = localStorage.getItem('authToken');
    console.log(id, stage, tasks, week);
    const res = await apiClient.post(`https://fdcserver.escortskubota.com/cropcalendar/updateTaskST`, {
        id, stage, tasks, week
    },{
      headers:{
         'Authorization': `Bearer ${authToken}`
      }
    })
    console.log(res);
    return res;
  } 

  export const updateLTById = async(id:number, stage:string, tasks:object[], months:number[]|string[]) => {
    const authToken = localStorage.getItem('authToken');
    console.log(id, stage, tasks, months);
    const res = await apiClient.post(`https://fdcserver.escortskubota.com/cropcalendar/updateTaskLT`, {
        id, stage, tasks, months
    },{
      headers:{
         'Authorization': `Bearer ${authToken}`
      }
    })
    console.log(res);
    return res;
  } 

  export const deleteStageST = async (id: number)=>{
    const authToken = localStorage.getItem('authToken');
    const res= await apiClient.delete(`https://fdcserver.escortskubota.com/cropcalendar/deleteStageST/${id}`,{
      headers:{
        'Authorization': `Bearer ${authToken}`
      }
    })
    return res;
  }

  export const deleteStageLT = async (id: number)=>{
    const authToken = localStorage.getItem('authToken');
    const res= await apiClient.delete(`https://fdcserver.escortskubota.com/cropcalendar/deleteStageLT/${id}`,{
      headers:{
        'Authorization': `Bearer ${authToken}`
      }
    })
    return res;
  }

  export const saveStageST = async(crop_name:string|null, stage:string, tasks:object[], week:number[]|string[]) => {
    const authToken = localStorage.getItem('authToken');
    console.log(crop_name, stage, tasks, week);
    const res = await apiClient.post(`https://fdcserver.escortskubota.com/cropcalendar/createStageST`, {
        crop_name, stage, tasks, week
    },{
      headers:{
         'Authorization': `Bearer ${authToken}`
      }
    })
    console.log(res);
    return res;
  } 

  export const saveStageLT = async(crop_name:string|null, age:number|null, stage:string, tasks:object[], months:number[]|string[]) => {
    const authToken = localStorage.getItem('authToken');
    console.log(crop_name, stage, tasks, months);
    const res = await apiClient.post(`https://fdcserver.escortskubota.com/cropcalendar/createStageLT`, {
        crop_name, age, stage, tasks, months
    },{
      headers:{
         'Authorization': `Bearer ${authToken}`
      }
    })
    console.log(res);
    return res;
  } 

    export const saveDuplicateDate = async(allIds:number[]) => {
    const authToken = localStorage.getItem('authToken');
    console.log(allIds);
    const res = await apiClient.post(`https://fdcserver.escortskubota.com/cropcalendar/st/duplicate`, {
        allIds
    },{
      headers:{
        'Authorization':`bearer ${authToken}`
      }
    })
    console.log(res);
    return res;
  }

  export const saveDuplicateDataLT = async(allIds:number[]) => {
    const authToken = localStorage.getItem('authToken');
    console.log(allIds);
    const res = await apiClient.post(`https://fdcserver.escortskubota.com/cropcalendar/lt/duplicate`, {
        allIds
    },{
      headers:{
        'Authorization':`bearer ${authToken}`
      }
    })
    console.log(res);
    return res;
  }
  
    export const saveDuplicateCropName = async(allIds:number[],newCropName:string|undefined, newTypeName:string|undefined, newPlantingTypeName:string|undefined) => {
    const authToken = localStorage.getItem('authToken');
    console.log(allIds);
    const res = await apiClient.post(`https://fdcserver.escortskubota.com/cropcalendar/updateDuplicateCropName`, {
        allIds,
        newCropName,
        newTypeName,
        newPlantingTypeName
    },{
      headers:{
        'Authorization':`bearer ${authToken}`
      }
    })
    console.log(res);
    return res;
  }

  export const saveDuplicateCropNameLT = async(allIds:number[],newCropName:string|undefined, newCropAge:number|undefined|null) => {
    const authToken = localStorage.getItem('authToken');
    console.log(allIds);
    const res = await apiClient.post(`https://fdcserver.escortskubota.com/cropcalendar/updateDuplicateCropNameLT`, {
        allIds,
        newCropName,
        newCropAge
    },{
      headers:{
        'Authorization':`bearer ${authToken}`
      }
    })
    console.log(res);
    return res;
  }
  