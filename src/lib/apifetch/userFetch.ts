import axios from 'axios';

export const fetchUserFromId=async(id:string)=>{
    const authToken=localStorage.getItem('authToken')
    const res=await axios.get(`https://fdcserver.escortskubota.com/fdc/user/${id}`,{
        headers:{
          'Authorization':`bearer ${authToken}`
        }
      });
      console.log(res);
    return res?.data?.data?.at(0);
}