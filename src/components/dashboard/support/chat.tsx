'use client';

import { Loader } from '@/components/loader/laoder';
import { fetchQueriesDataById, UpdateQueriesDataByAdmin } from '@/lib/apifetch/queries';
import { Avatar, Button, Card, CardActions, CardContent, CardHeader, FormControl, FormHelperText, InputLabel, OutlinedInput, TextField, Typography } from '@mui/material';
import { Box, Grid } from '@mui/system';
import * as React from 'react';



interface QueryIdProps {
    id : string;
  }

  interface ChatMessage {
    text?: string;
    time: string;
    type: 'text' | 'audio' | 'image';
    sender: 'user' | 'admin';
    url?: string;
    duration?: string;
  }
  
  interface Query {
    id:string,
    chat: ChatMessage[];
    concerned_team: string,
    current_status: string,
    user_id: number,
    createdAt: string;
  }


  const Chat: React.FC<QueryIdProps> = ({ id }) => {

    const [queriesData, setQueriesData] = React.useState<Query[]>([])
    const [replyText, setReplyText] = React.useState<string>('');
    const [userId, setUserId] = React.useState<number>(0);
    const [loading, setLoading] = React.useState<boolean>(false);

    const handleReplyChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        setReplyText(event.target.value);
      };


      const handleSendReply = async() => {
        let updatedQueriesData 
        
        if (replyText.trim() !== '') {
          const newMessage: ChatMessage = {
            text: replyText,
            time: new Date().toLocaleString('fr-CA', {
              year: 'numeric',
              month: '2-digit',
              day: '2-digit',
              hour: '2-digit',
              minute: '2-digit',
              hour12: true
            })
              .replace(",", "")
              .replace(/\//g, "-")
              .replace(" h ", ":")
              .replace("p.m.", "pm")
              .replace("a.m.", "am"),
            type: 'text',
            sender: 'admin',
          };
          console.log(newMessage);
          
      
          setQueriesData((prevQueriesData) => {
            if (prevQueriesData && prevQueriesData.length > 0) {
               updatedQueriesData = [...prevQueriesData];
              
              // Ensure the message is added only once and push to the correct query's chat
              updatedQueriesData[0].chat = [
                ...updatedQueriesData[0].chat.filter(
                  (msg) => msg.text !== newMessage.text || msg.time !== newMessage.time
                ), // Prevent duplicates by checking for message text and timestamp
                newMessage
              ];
              
              return updatedQueriesData;
            }
            return prevQueriesData;
          });
          setReplyText('');
          if(updatedQueriesData!=undefined){
            await UpdateQueriesDataByAdmin(id, updatedQueriesData,userId)
          }
          console.log(updatedQueriesData)
        }
      };
      

      let a =1
      React.useEffect(() => {
        setLoading(true)
        const QueryData = async () => {
          const res = await fetchQueriesDataById(id);
          console.log(res?.data?.data);
          setQueriesData([res?.data?.data]);
          setLoading(false)
          setUserId(res?.data?.data?.user_id)
        };
      
        let isMounted = true; // Flag to check if component is mounted
        if (isMounted) {
          QueryData();
        }
      
        return () => {
          isMounted = false; // Cleanup to avoid setting state on unmounted component
        };
      }, [id]); // Adding `id` as a dependency ensures it runs only when `id` changes
      
      if (loading) {
        return <Loader />;
      }


      return (
        <>
           
        <div style={{ padding: '20px' }}>
      <Typography variant="h4" gutterBottom>
        User Queries
      </Typography>
      <Box display="flex" flexWrap="wrap" gap="20px">
        {queriesData.map((query) => (
          <Card key={query.id} sx={{ width: '100%', borderRadius: 2 }}>
            <CardHeader
              title={`Query ID: ${query.id}`}
              subheader={`Status: ${query.current_status} | Team: ${query.concerned_team.toLowerCase() === 'agro' ? 'Agro' : 'IoT'} | farmar ID : ${query.user_id}`}
              />
            <CardContent>
              <Typography variant="body2" color="text.secondary">
                Created At: {new Date(query.createdAt).toLocaleString()}
              </Typography>
            </CardContent>
            <CardActions>
              <Box sx={{ flex: 1, padding: 1 }}>
                {query.chat.map((message, index) => (
                  <Box key={index} sx={{ marginBottom: 2 }}>
                    <Box display="flex" alignItems="center">
                      <Avatar sx={{ bgcolor: message.sender === 'user' ? 'blue' : 'gray', mr: 1 }}>
                        {message.sender === 'user' ? 'U' : 'A'}
                      </Avatar>
                      <Typography variant="body2" color="text.primary" sx={{ flex: 1 }}>
                        <strong>{message.sender === 'user' ? 'User' : 'Admin'}:</strong> {message.text}
                      </Typography>
                    </Box>
                    
                    
                    {message.type === 'audio' && message.url && (
                      <Box mt={1}>
                        <audio controls>
                          <source src={message.url} type="audio/mp3" />
                        </audio>
                      </Box>
                    )}
                    <Typography variant="caption" color="text.secondary">{message.time}</Typography>
                    
                  
                    {message.type === 'image' && message.url && (
                      <Box mt={1}>
                        <img src={message.url} alt="image" style={{ width: '100%', maxWidth: '200px' }} />
                      </Box>
                    )}
                  </Box>
                ))}
              </Box>
            </CardActions>
          </Card>
        ))}
      </Box>
      <Box mt={2} sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        <TextField
            value={replyText}
            onChange={handleReplyChange}
            label="Message"
            variant="outlined"
            fullWidth
            multiline
            rows={4}
            sx={{ flexGrow: 1 }}
            />
        <Button variant="contained" color="primary" onClick={handleSendReply}>
            Send Reply
        </Button>
        </Box>

    </div>
            </>
      );
}

export default Chat;
