
import { GridRowsProp, GridValidRowModel } from "@mui/x-data-grid";
import  axios from "axios";

export const saveBPC = async(bpc:object) => {
    const authToken = localStorage.getItem('authToken');
    console.log(bpc);
    const res = await axios.post(`http://localhost:3302/bpc`, {
        bpc
    },{
      headers:{
        'Authorization':`bearer ${authToken}`
      }
    })
    console.log(res);
    return res;
  }
  
export const fetchOldBpc=async(crop_id:number,date:string):Promise<GridRowsProp>=>{
  const authToken = localStorage.getItem('authToken');
  const res = await axios.get(`http://localhost:3302/bpc?crop_id=${crop_id}&bpc_date=${date}`,{
  headers:{
    'Authorization':`bearer ${authToken}`
  }
})
console.log(res.data?.bpc);
return res.data?.bpc;
}