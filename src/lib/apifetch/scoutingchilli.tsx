import axios from "axios";
export const saveScoutingChilli = async(scoutingdata:object) => {
    const authToken = localStorage.getItem('authToken');
    console.log(scoutingdata);
    const res = await axios.post(`https://fdcserver.escortskubota.com/scouting/chilli`, {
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
    const res = await axios.get(`https://fdcserver.escortskubota.com/scouting/chilli?crop_id=${crop_id}&date=${date}`,{
    headers:{
      'Authorization':`bearer ${authToken}`
    }
  })
  console.log(res);
  return res.data;
  }

  export const fetchAllScoutingData = async ():Promise<any>=>{
    const authToken = localStorage.getItem('authToken');
    const res= await axios.get('https://fdcserver.escortskubota.com/scouting/allScoutingData',{
      headers:{
        'Authorization':`bearer ${authToken}`
      }
    })
    return res.data;
  }

  export const fetchScoutingDataById = async (crop_id: number):Promise<any>=>{
    const authToken = localStorage.getItem('authToken');
    const res= await axios.get(`https://fdcserver.escortskubota.com/scouting/scoutingById?crop_id=${crop_id}`,{
      headers:{
        'Authorization':`bearer ${authToken}`
      }
    })
    return res.data;
  }

  export const fetchScoutingChilliDate = async (crop_id: string):Promise<any>=>{
    const authToken = localStorage.getItem('authToken');
    const res= await axios.get(`https://fdcserver.escortskubota.com/scouting/chilliDate?crop_id=${crop_id}`,{
      headers:{
        'Authorization':`bearer ${authToken}`
      }
    })
    return res.data;
  }


