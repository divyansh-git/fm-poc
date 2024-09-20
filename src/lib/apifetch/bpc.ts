
import  axios from "axios";
import { Values } from "@/app/dashboard/cropRegister/page";

  
  export const saveBPC = async(data:object) => {
    console.log(data);
    const res = await axios.post(`http://35.85.216.76:3302/bpc`, {
        data
    })
    console.log(res);
    return res;
  }