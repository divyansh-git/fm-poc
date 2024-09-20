
import  axios from "axios";
import { Values } from "@/app/dashboard/cropRegister/page";
import { SaveCropResponse } from "@/types/crop";

export const fetchcrops = async () => {
    const res = await axios.get(`http://35.85.216.76:3302/dropdown/crops`)
    console.log(res);
    return res;
  }
  
  export const fetchvariety = async (crop: string) => {
    const res = await axios.get(`http://35.85.216.76:3302/dropdown/variety/${crop}`)
    console.log(res);
    return res;
  }
  
  export const saveCrop = async (data: Values):Promise<SaveCropResponse> => {
    console.log(data);
    const res = await axios.post(`http://35.85.216.76:3302/crop`, {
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
      farm_name: data?.farmName
    })
    console.log(res);
    return res;
  }
  export const fetchCrops = async () => {
    try{
      const res = await axios.get(`http://35.85.216.76:3302/crop/`)
      console.log(res?.data?.crop);
      return  res?.data?.crop;
    }
    catch(err)
    {
      return err;
    }
  }