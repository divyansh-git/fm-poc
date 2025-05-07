import axios from "axios";

export const fetchQueriesData = async () => {
  const res = await axios.get(`https://fdcserver.escortskubota.com/newQueries/allQueries`, {
    headers: {
      'Authorization': `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJudW1iZXIiOiI5NTgyNzE1ODQzIiwiaWQiOiIyMTQiLCJpYXQiOjE3MzQ0MTM5Mjd9.hyyGtlUBVcpOhvLbCGr6DweNe9-qXj0eguToq-zUO9E`
    }
  })
  return res;
}

export const fetchQueriesDataById = async (id:string) => {
    const res = await axios.get(`https://fdcserver.escortskubota.com/newQueries/fdcID/${id}`, {
      headers: {
        'Authorization': `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJudW1iZXIiOiI5NTgyNzE1ODQzIiwiaWQiOiIyMTQiLCJpYXQiOjE3MzQ0MTM5Mjd9.hyyGtlUBVcpOhvLbCGr6DweNe9-qXj0eguToq-zUO9E`
      }
    })
    return res;
  }


  export const fetchQueriesDataByAny = async (search:any) => {
    const res = await axios.get(`https://fdcserver.escortskubota.com/newQueries/fdcSearch/${search}`,{
      headers: {
        'Authorization': `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJudW1iZXIiOiI5NTgyNzE1ODQzIiwiaWQiOiIyMTQiLCJpYXQiOjE3MzQ0MTM5Mjd9.hyyGtlUBVcpOhvLbCGr6DweNe9-qXj0eguToq-zUO9E`
      }
    })
    return res;
  }

  export const UpdateQueriesDataByAdmin= async (id:string,chat:any,userId:number) => {
    const res = await axios.post(`https://fdcserver.escortskubota.com/newQueries/admin/${id}`,{chat,userId},{
      headers: {
        'Authorization': `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJlbWFpbCI6ImJpcmJhbEBlc2NvcnRza3Vib3RhLmNvbSIsImRlcGFydG1lbnQiOiJJT1QiLCJpYXQiOjE3MzE5OTU3NTN9.faOc6O4TQbLsBV0vjgtPDJ2MTsCCfv_Q2wjPy0wWYpg`
      },
    })
    return res;
  }


  export const markQueryAsCompleted = async (queryId: string) => {
    try {
      const res = await axios.put(
        `https://fdcserver.escortskubota.com/newQueries/${queryId}`, 
        {}, // No body is needed for this request, just the headers.
        {
          headers: {
            'Authorization': `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJudW1iZXIiOiI5OTc1MTg5ODA0IiwiaWQiOiIxNzciLCJpYXQiOjE3Mzg2NDgxMDF9.UqyB12RjN0fhvcUl45y7IW63d3gbEG44nxW_1lsPDfU`
          }
        }
      );
      console.log(res);
      return res;
    } catch (e) {
      console.log(e);
      throw e; // It's often useful to throw the error after logging it, especially for debugging.
    }
  }
  