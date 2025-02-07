'use client';
import * as React from 'react';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Divider from '@mui/material/Divider';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import { Loader } from '@/components/loader/laoder';

import { fetchEnquiry } from '@/lib/apifetch/enquiry';

export interface EnquiryData {
 id:number;
  user_id: number;
  name: string;
  mobile_number: string;
  tractor: string;
  state: string;
  district: string;
  message: string;
  createdAt:string
}






export const Enquiry: React.FC = () => {
  const [enquiry, setEnquiry] = useState<EnquiryData[]>([]);
  const [loading, setLoading] = useState<boolean>(true)
  useEffect(() => {
    const getAllEnquiry = async () => {
      try{
        const res = await fetchEnquiry()
        if(res.status==200){
            console.log(res)
            setEnquiry(res?.data?.data)
            setLoading(false)
        }
      }
      catch(err){
        console.log(err)
      }
    }
    getAllEnquiry()
  },[])

  if (loading) {
    return <Loader />;
  }

  return (
    <Box sx={{ padding: 2 }}>
      <Card sx={{ overflow: 'scroll', height: '87vh' }}>
        <Divider />
        <Table stickyHeader>
          {!enquiry.length ? <caption>No enquiry has been done yet.</caption> : null}
          <TableHead sx={{ position: 'sticky', top: 0 , zIndex:999}}>
            <TableRow>
              <TableCell sx={{ fontWeight: 'bold' ,color: '#000000 !important'}} align="center" colSpan={7}>
                Enquiry Details
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell sx={{color: '#000000 !important'}}>User ID</TableCell>
              <TableCell sx={{color: '#000000 !important'}}>Name</TableCell>
              <TableCell sx={{color: '#000000 !important'}}>Mobile number</TableCell>
              <TableCell sx={{color: '#000000 !important'}}>Tractor</TableCell>
              <TableCell sx={{color: '#000000 !important'}}>State</TableCell>
              <TableCell sx={{color: '#000000 !important'}}>District</TableCell>
              <TableCell sx={{color: '#000000 !important'}}>Message</TableCell>
              <TableCell sx={{color: '#000000 !important'}}>Enquiry date</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>

          {enquiry.map((enquiry) => (
                  <TableRow sx={{zIndex:1}} key={enquiry.id}>
                    <TableCell>{enquiry.user_id}</TableCell>
                    <TableCell>{enquiry.name}</TableCell>
                    <TableCell>{enquiry.mobile_number}</TableCell>
                    <TableCell>{enquiry.tractor}</TableCell>
                    <TableCell>{enquiry.state}</TableCell>
                    <TableCell>{enquiry.district}</TableCell>
                    <TableCell>{enquiry.message}</TableCell>
                    <TableCell>{new Date(new Date(enquiry.createdAt).toLocaleString("en-US", { timeZone: "Asia/Kolkata" })).toLocaleString()}</TableCell>

                  </TableRow>))}
          </TableBody>
        </Table>
      </Card>
    </Box>
  );
};
