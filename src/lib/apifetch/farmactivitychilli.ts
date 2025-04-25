import axios from "axios";
export const saveFieldActivityChilli = async(fieldactivitydata:object) => {
    const authToken = localStorage.getItem('authToken');
    console.log(fieldactivitydata);
    const res = await axios.post(`https://fdcserver.escortskubota.com/farmActivity/chilli`, {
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
    const res = await axios.post(`https://fdcserver.escortskubota.com/farmActivity/grape`, {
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
    const res= await axios.get('https://fdcserver.escortskubota.com/farmActivity/chilliFieldActivity',{
      headers:{
        'Authorization':`bearer ${authToken}`
      }
    })
    return res.data;
  }

  export const fetchGrapeFieldActivity = async ():Promise<any>=>{
    const authToken = localStorage.getItem('authToken');
    const res= await axios.get('https://fdcserver.escortskubota.com/farmActivity/grapeFieldActivity',{
      headers:{
        'Authorization':`bearer ${authToken}`
      }
    })
    return res.data;
  }

  export const fetchAllFieldActivity = async ():Promise<any>=>{
    const authToken = localStorage.getItem('authToken');
    const res= await axios.get('https://fdcserver.escortskubota.com/farmActivity/allFieldActivity',{
      headers:{
        'Authorization':`bearer ${authToken}`
      }
    })
    return res.data;
  }

  export const deleteGrapeFieldActivity = async (id: number)=>{
    const authToken = localStorage.getItem('authToken');
    const res= await axios.delete(`https://fdcserver.escortskubota.com/farmActivity/deleteFieldActivityGrape/${id}`,{
      headers:{
        'Authorization':`bearer ${authToken}`
      }
    })
    return res;
  }

  export const deleteChilliFieldActivity = async (id: number)=>{
    const authToken = localStorage.getItem('authToken');
    const res= await axios.delete(`https://fdcserver.escortskubota.com/farmActivity/deleteFieldActivityChilli/${id}`,{
      headers:{
        'Authorization':`bearer ${authToken}`
      }
    })
    return res;
  }