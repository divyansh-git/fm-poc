import axios from "axios";
export const saveFieldActivityChilli = async(fieldactivitydata:object) => {
    const authToken = localStorage.getItem('authToken');
    console.log(fieldactivitydata);
    const res = await axios.post(`http://localhost:3302/farmActivity/chilli`, {
        fieldactivitydata
    },{
      headers:{
        'Authorization':`bearer ${authToken}`
      }
    })
    console.log(res);
    return res;
  }