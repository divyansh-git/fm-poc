

import { Values } from "@/components/dashboard/cropRegister/registerCrop";
import { SaveCropResponse,FetchCropTypeResponse } from "@/types/crop";
import apiClient from "../auth/apiClient";

export const fetchcrops = async () => {
    const authToken=localStorage.getItem('authToken')
    const res = await apiClient.get(`https://fdcserver.escortskubota.com/fdc/dropdown/crops`,{
      headers:{
        'Authorization':`bearer ${authToken}`
      }
    })
    console.log(res);
    return res;
  }
  
  export const fetchvariety = async (crop: string) => {
    const authToken=localStorage.getItem('authToken')
    const res = await apiClient.get(`https://fdcserver.escortskubota.com/fdc/dropdown/variety/${crop}`,{
      headers:{
        'Authorization':`bearer ${authToken}`
      }
    })
    console.log(res);
    return res;
  }
  
  export const saveCrop = async (data: Values):Promise<SaveCropResponse> => {
    const authToken=localStorage.getItem('authToken')
    console.log(data);
    const res = await apiClient.post(`https://fdcserver.escortskubota.com/fdc/crop`, {
      farmer_id: data?.currentFarmer,
      farm_id: data?.currentFarm,
      crop_name: data?.crop,
      variety: data?.variety,
      sowing_date: data?.sowing,
      plantation_date: data?.transplanting,
      pruning_date: data?.pruning,
      age_of_crop: data?.ageofcrop,
      number_of_rows: data?.rows,
      number_of_plants: data?.plants,
      row_spacing: data?.spacing_plant,
      plant_spacing: data?.spacing_row,
      avg_yield: null,
      harvesting_date: null,
      pest_incidents: null,
      farm_name: data?.farmName,
      type: data?.type,
      planting_type: data?.planting_type
    },{
      headers:{
        'Authorization':`bearer ${authToken}`
      }
    })
    console.log(res);
    return res;
  }
  export const fetchCrops = async () => {
    const authToken=localStorage.getItem('authToken')
    try{
      const res = await apiClient.get(`https://fdcserver.escortskubota.com/fdc/crop`,{
        headers:{
          'Authorization':`bearer ${authToken}`
        }
      })
      console.log(res?.data);
      return  res?.data;
    }
    catch(err)
    {
      return err;
    }
  }

  export const fetchCropById = async (crop_id:number)=> {
    const authToken=localStorage.getItem('authToken')
      const res = await apiClient.get(`https://fdcserver.escortskubota.com/fdc/crop/${crop_id}`,{
        headers:{
          'Authorization':`bearer ${authToken}`
        }
      })
      console.log(res?.data);
      return  res?.data;
  }


  export const fetchCropType=async(crop_id:number):Promise<FetchCropTypeResponse>=>{
    const authToken=localStorage.getItem('authToken');
      const res = await apiClient.get(`https://fdcserver.escortskubota.com/fdc/crop/cropType/${crop_id}`,{
        headers:{
          'Authorization':`bearer ${authToken}`
        }
      })
      console.log(res);
      return res;
  }

  export const fetchAllCropsInFD = async () => {
    const authToken=localStorage.getItem('authToken')
    try{
      const res = await apiClient.get(`https://fdcserver.escortskubota.com/fdc/crop/allCropFdc`,{
        headers:{
          'Authorization':`bearer ${authToken}`
        }
      })
      console.log(res?.data);
      return  res?.data;
    }
    catch(err)
    {
      return err;
    }
  }

  export const fetchAllCropId = async (farm_id:number) => {
    const authToken=localStorage.getItem('authToken')
    try{
      const res = await apiClient.get(`https://fdcserver.escortskubota.com/fdc/crop/allcropIDofFarm/${farm_id}`,{
        headers:{
          'Authorization':`bearer ${authToken}`
        }
      })
      console.log(res);
      return  res;
    }
    catch(err)
    {
      return err;
    }
  }