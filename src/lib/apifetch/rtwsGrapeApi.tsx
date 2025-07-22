
// export const saveFieldActivityChilli = async(fieldactivitydata:object) => {
//     const authToken = localStorage.getItem('authToken');
//     console.log(fieldactivitydata);
//     const res = await apiClient.post(`https://fdcserver.escortskubota.com/fdc/farmActivity/chilli`, {
//         fieldactivitydata
//     },{
//       headers:{
//         'Authorization':`bearer ${authToken}`
//       }
//     })
//     console.log(res);
//     return res;
//   }

import apiClient from "../auth/apiClient";


  

  export const fetchAlertInterval = async ():Promise<any>=>{
    const authToken = localStorage.getItem('authToken');
    const res= await apiClient.get('https://fdcserver.escortskubota.com/rtws/all-alert-intervals',{
      headers:{
        'Authorization':`bearer ${authToken}`
      }
    })
    return res.data;
  }

  export const fetchDiseaseMatrix = async ():Promise<any>=>{
    const authToken = localStorage.getItem('authToken');
    const res= await apiClient.get('https://fdcserver.escortskubota.com/rtws/DiseaseMatrix',{
      headers:{
        'Authorization':`bearer ${authToken}`
      }
    })
    return res.data;
  }

  export const fetchTracking = async ():Promise<any>=>{
    const authToken = localStorage.getItem('authToken');
    const res= await apiClient.get('https://fdcserver.escortskubota.com/rtws/tracking',{
      headers:{
        'Authorization':`bearer ${authToken}`
      }
    })
    return res.data;
  }




