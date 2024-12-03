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