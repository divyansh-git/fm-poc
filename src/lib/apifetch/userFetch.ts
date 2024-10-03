import axios from 'axios';
import { User } from '@/types/user';
import { FetchUser } from '@/types/crop';

export const fetchUserFromId=async(id:string)=>{
    const res=await axios.get(`http://localhost:3302/user/${id}`);
    return res?.data?.at(0);
}