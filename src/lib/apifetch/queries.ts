import apiClient from "../auth/apiClient";

export const fetchQueriesData = async () => {
  const authToken = localStorage.getItem('authToken');
  const res = await apiClient.get(`https://fdcserver.escortskubota.com/newQueries/allQueries`, {
    headers: {
      'Authorization': `Bearer ${authToken}`
    }
  })
  return res;
}

export const fetchQueriesDataById = async (id:string) => {
  const authToken = localStorage.getItem('authToken');
    const res = await apiClient.get(`https://fdcserver.escortskubota.com/newQueries/fdcID/${id}`, {
      headers: {
        'Authorization': `Bearer  ${authToken}`
      }
    })
    return res;
  }


  export const fetchQueriesDataByAny = async (search:any) => {
    const authToken = localStorage.getItem('authToken');
    const res = await apiClient.get(`https://fdcserver.escortskubota.com/newQueries/fdcSearch/${search}`,{
      headers: {
        'Authorization': `Bearer ${authToken}`
      }
    })
    return res;
  }

  export const UpdateQueriesDataByAdmin= async (id:string,chat:any,userId:number) => {
    const authToken = localStorage.getItem('authToken');
    const res = await apiClient.post(`https://fdcserver.escortskubota.com/newQueries/admin/${id}`,{chat,userId},{
      headers: {
        'Authorization': `Bearer ${authToken}`
      },
    })
    return res;
  }


  export const markQueryAsCompleted = async (queryId: string) => {
    const authToken = localStorage.getItem('authToken');
    try {
      const res = await apiClient.put(
        `https://fdcserver.escortskubota.com/newQueries/${queryId}`, 
        {}, // No body is needed for this request, just the headers.
        {
          headers: {
            'Authorization': `Bearer ${authToken}`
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
  