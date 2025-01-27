import axios from "axios";

export const fetchQueriesData = async () => {
  const res = await axios.get(`http://localhost:3301/newQueries/allQueries`, {
    headers: {
      'Authorization': `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJudW1iZXIiOiI5NTgyNzE1ODQzIiwiaWQiOiIyMTQiLCJpYXQiOjE3MzQ0MTM5Mjd9.hyyGtlUBVcpOhvLbCGr6DweNe9-qXj0eguToq-zUO9E`
    }
  })
  return res;
}

export const fetchQueriesDataById = async (id:string) => {
    const res = await axios.get(`http://localhost:3301/newQueries/fdcID/${id}`, {
      headers: {
        'Authorization': `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJudW1iZXIiOiI5NTgyNzE1ODQzIiwiaWQiOiIyMTQiLCJpYXQiOjE3MzQ0MTM5Mjd9.hyyGtlUBVcpOhvLbCGr6DweNe9-qXj0eguToq-zUO9E`
      }
    })
    return res;
  }


  export const fetchQueriesDataByAny = async (search:any) => {
    const res = await axios.get(`http://localhost:3301/newQueries/fdcSearch/${search}`,{
      headers: {
        'Authorization': `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJudW1iZXIiOiI5NTgyNzE1ODQzIiwiaWQiOiIyMTQiLCJpYXQiOjE3MzQ0MTM5Mjd9.hyyGtlUBVcpOhvLbCGr6DweNe9-qXj0eguToq-zUO9E`
      }
    })
    return res;
  }

  export const UpdateQueriesDataByAdmin= async (id:string,chat:any) => {
    const res = await axios.post(`http://localhost:3301/newQueries/admin/${id}`,{chat},{
      headers: {
        'Authorization': `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJudW1iZXIiOiI5NTgyNzE1ODQzIiwiaWQiOiIyMTQiLCJpYXQiOjE3MzQ0MTM5Mjd9.hyyGtlUBVcpOhvLbCGr6DweNe9-qXj0eguToq-zUO9E`
      },
    })
    return res;
  }