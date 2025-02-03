import axios from "axios";

export const fetchQueriesData = async () => {
  const res = await axios.get(`https://fmserver.escorts.co.in/newQueries/allQueries`, {
    headers: {
      'Authorization': `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJudW1iZXIiOiI5NTgyNzE1ODQzIiwiaWQiOiIyMTQiLCJpYXQiOjE3MzQ0MTM5Mjd9.hyyGtlUBVcpOhvLbCGr6DweNe9-qXj0eguToq-zUO9E`
    }
  })
  return res;
}

export const fetchQueriesDataById = async (id:string) => {
    const res = await axios.get(`https://fmserver.escorts.co.in/newQueries/fdcID/${id}`, {
      headers: {
        'Authorization': `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJudW1iZXIiOiI5NTgyNzE1ODQzIiwiaWQiOiIyMTQiLCJpYXQiOjE3MzQ0MTM5Mjd9.hyyGtlUBVcpOhvLbCGr6DweNe9-qXj0eguToq-zUO9E`
      }
    })
    return res;
  }


  export const fetchQueriesDataByAny = async (search:any) => {
    const res = await axios.get(`https://fmserver.escorts.co.in/newQueries/fdcSearch/${search}`,{
      headers: {
        'Authorization': `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJudW1iZXIiOiI5NTgyNzE1ODQzIiwiaWQiOiIyMTQiLCJpYXQiOjE3MzQ0MTM5Mjd9.hyyGtlUBVcpOhvLbCGr6DweNe9-qXj0eguToq-zUO9E`
      }
    })
    return res;
  }

  export const UpdateQueriesDataByAdmin= async (id:string,chat:any,userId:number) => {
    const res = await axios.post(`https://fmserver.escorts.co.in/newQueries/admin/${id}`,{chat,userId},{
      headers: {
        'Authorization': `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJlbWFpbCI6ImJpcmJhbEBlc2NvcnRza3Vib3RhLmNvbSIsImRlcGFydG1lbnQiOiJJT1QiLCJpYXQiOjE3MzE5OTU3NTN9.faOc6O4TQbLsBV0vjgtPDJ2MTsCCfv_Q2wjPy0wWYpg`
      },
    })
    return res;
  }