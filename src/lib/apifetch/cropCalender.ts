import  axios from "axios";


  export const updateSTById = async(id:number, stage:string, tasks:object[], week:number[]|string[]) => {
    const authToken = localStorage.getItem('authToken');
    console.log(id, stage, tasks, week);
    const res = await axios.post(`https://fdcserver.escortskubota.com/cropcalendar/updateTaskST`, {
        id, stage, tasks, week
    },{
      headers:{
         'Authorization': `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJlbWFpbCI6ImRpdnlhbnNoLnJhc3RvZ2lAZXNjb3J0c2t1Ym90YS5jb20iLCJkZXBhcnRtZW50IjoiQUdSTyIsImlhdCI6MTcyNDE0MDM2Mn0.P_-Bf1xse3zm6UL6HjQgj1bWVzAVETB4MqSJB7EJcis`
      }
    })
    console.log(res);
    return res;
  } 

  export const updateLTById = async(id:number, stage:string, tasks:object[], months:number[]|string[]) => {
    const authToken = localStorage.getItem('authToken');
    console.log(id, stage, tasks, months);
    const res = await axios.post(`https://fdcserver.escortskubota.com/cropcalendar/updateTaskLT`, {
        id, stage, tasks, months
    },{
      headers:{
         'Authorization': `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJlbWFpbCI6ImRpdnlhbnNoLnJhc3RvZ2lAZXNjb3J0c2t1Ym90YS5jb20iLCJkZXBhcnRtZW50IjoiQUdSTyIsImlhdCI6MTcyNDE0MDM2Mn0.P_-Bf1xse3zm6UL6HjQgj1bWVzAVETB4MqSJB7EJcis`
      }
    })
    console.log(res);
    return res;
  } 

  export const deleteStageST = async (id: number)=>{
    const authToken = localStorage.getItem('authToken');
    const res= await axios.delete(`https://fdcserver.escortskubota.com/cropcalendar/deleteStageST/${id}`,{
      headers:{
        'Authorization': `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJlbWFpbCI6ImRpdnlhbnNoLnJhc3RvZ2lAZXNjb3J0c2t1Ym90YS5jb20iLCJkZXBhcnRtZW50IjoiQUdSTyIsImlhdCI6MTcyNDE0MDM2Mn0.P_-Bf1xse3zm6UL6HjQgj1bWVzAVETB4MqSJB7EJcis`
      }
    })
    return res;
  }

  export const deleteStageLT = async (id: number)=>{
    const authToken = localStorage.getItem('authToken');
    const res= await axios.delete(`https://fdcserver.escortskubota.com/cropcalendar/deleteStageLT/${id}`,{
      headers:{
        'Authorization': `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJlbWFpbCI6ImRpdnlhbnNoLnJhc3RvZ2lAZXNjb3J0c2t1Ym90YS5jb20iLCJkZXBhcnRtZW50IjoiQUdSTyIsImlhdCI6MTcyNDE0MDM2Mn0.P_-Bf1xse3zm6UL6HjQgj1bWVzAVETB4MqSJB7EJcis`
      }
    })
    return res;
  }

  export const saveStageST = async(crop_name:string|null, stage:string, tasks:object[], week:number[]|string[]) => {
    const authToken = localStorage.getItem('authToken');
    console.log(crop_name, stage, tasks, week);
    const res = await axios.post(`https://fdcserver.escortskubota.com/cropcalendar/createStageST`, {
        crop_name, stage, tasks, week
    },{
      headers:{
         'Authorization': `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJlbWFpbCI6ImRpdnlhbnNoLnJhc3RvZ2lAZXNjb3J0c2t1Ym90YS5jb20iLCJkZXBhcnRtZW50IjoiQUdSTyIsImlhdCI6MTcyNDE0MDM2Mn0.P_-Bf1xse3zm6UL6HjQgj1bWVzAVETB4MqSJB7EJcis`
      }
    })
    console.log(res);
    return res;
  } 

  export const saveStageLT = async(crop_name:string|null, age:number|null, stage:string, tasks:object[], months:number[]|string[]) => {
    const authToken = localStorage.getItem('authToken');
    console.log(crop_name, stage, tasks, months);
    const res = await axios.post(`https://fdcserver.escortskubota.com/cropcalendar/createStageLT`, {
        crop_name, age, stage, tasks, months
    },{
      headers:{
         'Authorization': `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJlbWFpbCI6ImRpdnlhbnNoLnJhc3RvZ2lAZXNjb3J0c2t1Ym90YS5jb20iLCJkZXBhcnRtZW50IjoiQUdSTyIsImlhdCI6MTcyNDE0MDM2Mn0.P_-Bf1xse3zm6UL6HjQgj1bWVzAVETB4MqSJB7EJcis`
      }
    })
    console.log(res);
    return res;
  } 

    export const saveDuplicateDate = async(allIds:number[]) => {
    const authToken = localStorage.getItem('authToken');
    console.log(allIds);
    const res = await axios.post(`https://fdcserver.escortskubota.com/cropcalendar/st/duplicate`, {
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
    const res = await axios.post(`https://fdcserver.escortskubota.com/cropcalendar/updateDuplicateCropName`, {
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
  