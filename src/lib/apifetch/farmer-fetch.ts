    import axios from "axios";
    import { Farmer } from "@/components/dashboard/overview/crop-initialisation";
    import { Values } from "@/components/dashboard/overview/crop-initialisation";
    export const fetchfarmer= async(farmer:string)=>{
        const res= await axios.get(`https://fmserver.escorts.co.in/admin/farmer?search=${farmer}`,{headers: {
            'Authorization': `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJlbWFpbCI6ImRpdnlhbnNoLnJhc3RvZ2lAZXNjb3J0c2t1Ym90YS5jb20iLCJkZXBhcnRtZW50IjoiQUdSTyIsImlhdCI6MTcyNDE0MDM2Mn0.P_-Bf1xse3zm6UL6HjQgj1bWVzAVETB4MqSJB7EJcis`
          }})
        return res;
    }
    export const fetchfarm= async(farmer_id:number)=>{
      const res= await axios.get(`https://fmserver.escorts.co.in/admin/farmer/getdetails/${farmer_id}`,{headers: {
        'Authorization': `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJlbWFpbCI6ImRpdnlhbnNoLnJhc3RvZ2lAZXNjb3J0c2t1Ym90YS5jb20iLCJkZXBhcnRtZW50IjoiQUdSTyIsImlhdCI6MTcyNDE0MDM2Mn0.P_-Bf1xse3zm6UL6HjQgj1bWVzAVETB4MqSJB7EJcis`
      }})
      console.log(res);
    return res;
    }

    export const fetchcrops= async()=>{
      const res= await axios.get(`http://localhost:3302/dropdown/crops`)
      console.log(res);
      return res;
    }

    export const fetchvariety = async(crop:string)=>{
      const res= await axios.get(`http://localhost:3302/dropdown/variety/${crop}`)
      console.log(res);
      return res;
    }

    export const saveCrop = async(data:Values)=>{
      const res= await axios.post(`http://localhost:3302/crop`,{
        farmer_id:data?.currentFarmer,
        farm_id:data?.currentFarm,
        crop_name:data?.crop,
        variety:data?.variety,
        sowing_date:data?.sowing,
        plantation_date:data?.transplanting,
        pruning_date:data?.pruning,
        age_of_crop:data?.ageofcrop,
        number_of_rows:data?.rows,
        number_of_plants:data?.plants,
        row_spacing:data?.spacing_plant,
        plant_spacing:data?.spacing_row,
        avg_yield:null,
        harvesting_date:null,
        pest_incidents:null
      })
      console.log(res);
      return res;
    }