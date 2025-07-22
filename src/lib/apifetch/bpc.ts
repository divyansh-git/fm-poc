
import { GridRowsProp, GridValidRowModel } from "@mui/x-data-grid";
import  axios from "axios";
import apiClient from "../auth/apiClient";

export const saveBPCChilli = async(bpc:object) => {
    const authToken = localStorage.getItem('authToken');
    console.log(bpc);
    const res = await apiClient.post(`https://fdcserver.escortskubota.com/fdc/bpc/chilli`, {
        bpc
    },{
      headers:{
        'Authorization':`bearer ${authToken}`
      }
    })
    console.log(res);
    return res;
  }
  
  export const saveBPCGrape = async(bpc:object) => {
    const authToken = localStorage.getItem('authToken');
    console.log(bpc);
    const res = await apiClient.post(`https://fdcserver.escortskubota.com/fdc/bpc/grape`, {
        bpc
    },{
      headers:{
        'Authorization':`bearer ${authToken}`
      }
    })
    console.log(res);
    return res;
  }
  
export const fetchOldBpcChilli=async(crop_id:number,date:string):Promise<GridRowsProp>=>{
  const authToken = localStorage.getItem('authToken');
  const res = await apiClient.get(`https://fdcserver.escortskubota.com/fdc/bpc/chilli?crop_id=${crop_id}&bpc_date=${date}`,{
  headers:{
    'Authorization':`bearer ${authToken}`
  }
})
console.log(res.data?.bpc);
return res.data?.bpc;
}

export const fetchOldBpcGrape=async(crop_id:number,date:string):Promise<GridRowsProp>=>{
  const authToken = localStorage.getItem('authToken');
  const res = await apiClient.get(`https://fdcserver.escortskubota.com/fdc/bpc/grape?crop_id=${crop_id}&bpc_date=${date}`,{
  headers:{
    'Authorization':`bearer ${authToken}`
  }
})
console.log(res.data?.bpc);
return res.data?.bpc;
}

export const fetchAllCropBPC = async ():Promise<any>=>{
  const authToken = localStorage.getItem('authToken');
  const res= await apiClient.get('https://fdcserver.escortskubota.com/fdc/bpc',{
    headers:{
      'Authorization':`bearer ${authToken}`
    }
  })
  return res.data;
}
export const fetchOldPrimaryData=async(crop_id:number|undefined):Promise<GridRowsProp>=>{
  const authToken = localStorage.getItem('authToken');
  const res = await apiClient.get(`https://fdcserver.escortskubota.com/fdc/bpc/grape/primary?crop_id=${crop_id}`,{
  headers:{
    'Authorization':`bearer ${authToken}`
  }
})
console.log(res.data?.bpc);
return res.data?.bpc;
}

export const fetchBpcChilliDate=async(crop_id:number)=>{
  const authToken = localStorage.getItem('authToken');
  const res = await apiClient.get(`https://fdcserver.escortskubota.com/fdc/bpc/chilliDate?crop_id=${crop_id}`,{
  headers:{
    'Authorization':`bearer ${authToken}`
  }
})
console.log(res.data?.bpc);
return res.data?.bpc;
}

export const fetchBpcGrapeDate=async(crop_id:number)=>{
  const authToken = localStorage.getItem('authToken');
  const res = await apiClient.get(`https://fdcserver.escortskubota.com/fdc/bpc/GrapeDate?crop_id=${crop_id}`,{
  headers:{
    'Authorization':`bearer ${authToken}`
  }
})
console.log(res.data?.bpc);
return res.data?.bpc;
}