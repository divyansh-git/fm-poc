import axios from "axios";
export const saveScoutingGrape = async(scoutingdata:object) => {
    const authToken = localStorage.getItem('authToken');
    console.log(scoutingdata);
    const res = await axios.post(`https://fdcserver.escortskubota.com/scouting/grape`, {
        scoutingdata
    },{
      headers:{
        'Authorization':`bearer ${authToken}`
      }
    })
    console.log(res);
    return res;
  }

  export const fetchCropStageGrape=async(crop_id:string,date:string)=>{
    const authToken = localStorage.getItem('authToken');
    const res = await axios.get(`https://fdcserver.escortskubota.com/scouting/grape?crop_id=${crop_id}&date=${date}`,{
    headers:{
      'Authorization':`bearer ${authToken}`
    }
  })
  console.log(res);
  return res.data;
  }