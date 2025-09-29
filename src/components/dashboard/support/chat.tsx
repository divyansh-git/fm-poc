'use client';
import { Loader } from '@/components/loader/laoder';
import { fetchQueriesDataById, markQueryAsCompleted, UpdateQueriesDataByAdmin } from '@/lib/apifetch/queries';
import { Alert, Avatar, Button, Card, CardActions, CardContent, CardHeader, Dialog, DialogContent, FormControl, FormHelperText, InputLabel, OutlinedInput, TextField, Typography } from '@mui/material';
import { Box, Grid } from '@mui/system';
import * as React from 'react';

interface QueryIdProps {
  id: string;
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
  id: string;
  chat: ChatMessage[];
  concerned_team: string;
  current_status: string;
  user_id: number;
  createdAt: string;
}

const Chat: React.FC<QueryIdProps> = ({ id }) => {
  const [queriesData, setQueriesData] = React.useState<Query[]>([]);
  const [replyText, setReplyText] = React.useState<string>('');
  const [currentstatus, setCurrentstatus] = React.useState<string>();
  const [userId, setUserId] = React.useState<number>(0);
  const [loading, setLoading] = React.useState<boolean>(false);
  const [showSaveAlert, setSaveShowAlert] = React.useState(false);
  const [open, setOpen] = React.useState(false);
  const [selectedImage, setSelectedImage] = React.useState<string>('');

  const handleReplyChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setReplyText(event.target.value);
  };

  const handleImageClick = (url: string) => {
    setSelectedImage(url); // Set the clicked image URL
    setOpen(true); // Open the modal when an image is clicked
  };

  const handleClose = () => {
    setOpen(false); // Close the modal
  };

  const handleSendReply = async () => {
    let updatedQueriesData;

    if (replyText.trim() !== '') {
      const newMessage: ChatMessage = {
        text: replyText,
        time: new Date().toLocaleString('fr-CA', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
          hour12: true,
        })
          .replace(',', '')
          .replace(/\//g, '-')
          .replace(' h ', ':')
          .replace('p.m.', 'pm')
          .replace('a.m.', 'am'),
        type: 'text',
        sender: 'admin',
      };

      console.log(newMessage);

      setQueriesData((prevQueriesData) => {
        if (prevQueriesData && prevQueriesData.length > 0) {
          updatedQueriesData = [...prevQueriesData];

          updatedQueriesData[0].chat = [
            ...updatedQueriesData[0].chat.filter(
              (msg) => msg.text !== newMessage.text || msg.time !== newMessage.time
            ),
            newMessage,
          ];

          return updatedQueriesData;
        }
        return prevQueriesData;
      });
      setReplyText('');
      if (updatedQueriesData !== undefined) {
        await UpdateQueriesDataByAdmin(id, updatedQueriesData, userId);
      }
      console.log(updatedQueriesData);
    }
  };

  const handleChangeStatus = async () => {
    let updatedQueriesData;

    if (queriesData.length > 0) {
      updatedQueriesData = [...queriesData];
      updatedQueriesData[0].current_status = 'Completed'; 
      setQueriesData(updatedQueriesData); 
      setCurrentstatus('Completed')
      setSaveShowAlert(false)
      await markQueryAsCompleted(id)
      console.log(updatedQueriesData)
    }
  };

  React.useEffect(() => {
    setLoading(true);
    const QueryData = async () => {
      const res = await fetchQueriesDataById(id);
      console.log(res?.data?.data);
      setQueriesData([res?.data?.data]);
      setCurrentstatus(res?.data?.data?.current_status)
      setLoading(false);
      setUserId(res?.data?.data?.user_id);
    };

    let isMounted = true; // Flag to check if component is mounted
    if (isMounted) {
      QueryData();
    }

    return () => {
      isMounted = false; // Cleanup to avoid setting state on unmounted component
    };
  }, [id]);

  if (loading) {
    return <Loader />;
  }

  return (
    <>
     <div style={{ padding: '20px', paddingBottom: '0' }}>
        <Typography variant="h4" gutterBottom>
          User Queries
        </Typography>
        <Box sx={{ height:'67vh' }} display="flex" flexWrap="wrap" gap="20px">
          {queriesData.map((query) => (
            <Card key={query.id} sx={{ width: '100%', borderRadius: 2 }}>
              <CardHeader
                title={`Query ID: ${query.id}`}
                subheader={
                  <>
                    <Typography variant="body2" color="text.secondary">
                      Status: {query.current_status} | Team: {query.concerned_team.toLowerCase() === 'agro' ? 'Agro' : 'IoT'} | Farmer ID: {query.user_id}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Created At: {new Date(query.createdAt).toLocaleString()}
                    </Typography>
                  </>
                }
              />
              <CardActions>
                <Box sx={{height:'44vh', overflowY: 'auto', flex: 1, padding: 1 }}>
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
                          <img 
                            src={message.url} 
                            alt="image" 
                            style={{ width: '100%', maxWidth: '200px' }}   
                            onClick={() => message.url && handleImageClick(message.url)} // Ensure URL is a valid string before calling the function
                          />
                        </Box>    
                      )}

                    </Box>
                  ))}
                </Box>
              </CardActions>

              {/* Button to change status */}
              {query.current_status !== 'Completed' && (
                <Box sx={{ padding: 2 }}>
                  <Button variant="contained" color="secondary" onClick={() => setSaveShowAlert(true)}>
                    Mark as Completed
                  </Button>
                </Box>
              )}
            </Card>
          ))}
        </Box>
        {showSaveAlert && <Alert sx={{'@media (max-width: 600px)': { mt: 2 }}} severity="success" action={[<Button color="inherit" size="small" onClick={() => setSaveShowAlert(false)}>Decline</Button>, <Button color="inherit" size="small" onClick={handleChangeStatus}>Continue</Button>]}>
        Do you want to complete this query?
      </Alert>}
        {currentstatus!='Completed' ? <Box mt={2} sx={{ display: 'flex', alignItems: 'center', gap: 2 ,'@media (max-width: 600px)': { mt: 3 },}}>
          <TextField 
            value={replyText}
            onChange={handleReplyChange}
            label="Message"
            variant="outlined"
            fullWidth
            multiline
            rows={4}
            sx={{ flexGrow: 1,        }}
          />
          <Button variant="contained" color="primary" onClick={handleSendReply}>
            Reply
          </Button>
        </Box>:<></>}
      </div>
      <Dialog open={open} onClose={handleClose}>
        <DialogContent>
          <img src={selectedImage} alt="Selected" style={{ width: '100%' }} />
        </DialogContent>
      </Dialog>
    </>
  );
};

export default Chat;
