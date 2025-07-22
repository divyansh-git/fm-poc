import  axios from "axios";
import apiClient from "../auth/apiClient";


export const fetchEnquiry = async () => {
  const authToken = localStorage.getItem('authToken');
    const res = await apiClient.get(`https://fdcserver.escortskubota.com/enquiry`,{
      headers:{
        'Authorization':`Bearer ${authToken}`
      }
    })
    console.log(res);
    return res;
  }
