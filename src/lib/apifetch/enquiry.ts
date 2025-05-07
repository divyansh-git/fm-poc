import  axios from "axios";


export const fetchEnquiry = async () => {
    const res = await axios.get(`https://fdcserver.escortskubota.com/enquiry`,{
      headers:{
        'Authorization':`Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJudW1iZXIiOiI5OTc1MTg5ODA0IiwiaWQiOiIxNzciLCJpYXQiOjE3Mzg2NDgxMDF9.UqyB12RjN0fhvcUl45y7IW63d3gbEG44nxW_1lsPDfU`
      }
    })
    console.log(res);
    return res;
  }
