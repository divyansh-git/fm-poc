'use client';

import * as React from 'react';
import Avatar from '@mui/material/Avatar';
import Badge from '@mui/material/Badge';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import { Bell as BellIcon } from '@phosphor-icons/react/dist/ssr/Bell';
import { List as ListIcon } from '@phosphor-icons/react/dist/ssr/List';
import { MagnifyingGlass as MagnifyingGlassIcon } from '@phosphor-icons/react/dist/ssr/MagnifyingGlass';
import { Users as UsersIcon } from '@phosphor-icons/react/dist/ssr/Users';

import { usePopover } from '@/hooks/use-popover';
import Popper from '@mui/material/Popper';
import PopupState, { bindToggle, bindPopper } from 'material-ui-popup-state';
import Fade from '@mui/material/Fade';
import Paper from '@mui/material/Paper';
import { MobileNav } from './mobile-nav';
import { UserPopover } from './user-popover';
import { useUser } from '@/hooks/use-user';
import { Button, Card, CardContent, CircularProgress, Typography } from '@mui/material';
import axios from 'axios';
import { typography } from '@mui/system';
import N from './N';
import { useRouter } from 'next/navigation';
import { SideNav } from './side-nav';

interface NotificationItem {
  farm_id: string;
  farmer_id: string;
  notification_title: string;
  notification_body: string;
}

export function MainNav(): React.JSX.Element {
  const [openNav, setOpenNav] = React.useState<boolean>(false);
  const [notifications, setNotifications] = React.useState<NotificationItem[]>([]);
    const [activeNav, setActiveNav] = React.useState<'nav1' | 'nav2'>('nav1');
  

  const [loading, setLoading] = React.useState(true);
    const router = useRouter();


    const fetchData = async () => {
       await axios.get("https://fdcserver.escortskubota.com/admin/notificationsAdmin/admin_notification", {
          headers: {
            Authorization: `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJlbWFpbCI6ImRpdnlhbnNoLnJhc3RvZ2lAZXNjb3J0c2t1Ym90YS5jb20iLCJkZXBhcnRtZW50IjoiQUdSTyIsImlhdCI6MTcyNDE0MDM2Mn0.P_-Bf1xse3zm6UL6HjQgj1bWVzAVETB4MqSJB7EJcis`,
          },
        })
        .then((response) => {
          setLoading(false);  
          console.log(response.data.notifications);
          setNotifications(response.data.notifications);

        })
        .catch((error) => {
          console.log(error);
        });
     
    };
   


  const userPopover = usePopover<HTMLDivElement>();
  function stringAvatar(name: string) {
    return {
      sx: {
        bgcolor: 'lightgreen',
        cursor: 'pointer' 
      },
      children: `${name.split(' ')[0][0]}${name.split(' ')[1][0]}`,
    };
  }
  const {user} = useUser();
  return (
    <React.Fragment>
      <Box
        component="header"
        sx={{
          borderBottom: '1px solid var(--mui-palette-divider)',
          backgroundColor: 'var(--mui-palette-background-paper)',
          position: 'sticky',
          top: 0,
          zIndex: 'var(--mui-zIndex-appBar)',
        }}
      >
        <Stack
          direction="row"
          spacing={2}
          sx={{ alignItems: 'center', justifyContent: 'space-between', minHeight: '64px', px: 2 }}
        >
          <Stack sx={{ alignItems: 'center' }} direction="row" spacing={2}>
            <IconButton
              onClick={(): void => {
                setOpenNav(true);
              }}
              sx={{ display: { lg: 'none' } }}
            >
              <ListIcon />
            </IconButton>
             <Box sx={{marginLeft:1}}>
         {/* Nav1 and Nav2 Toggle Buttons */}
                <Stack direction="row" spacing={1}>
                  <Button
                    variant={activeNav === 'nav1' ? 'contained' : 'outlined'}
                    onClick={() => {setActiveNav('nav1');
                      router.push(`/dashboard`);}
                    }
                    size="small"
                     sx={{
                      
                      color: '#C9C9C9',
                      borderColor: '#C9C9C9',
                      ...(activeNav === 'nav1' && {
                        backgroundColor: '#00A9AC',
                        color: 'white',
                        borderColor: '#00A9AC',
                      }), 
                    }}
                  >
                    FDC
                  </Button>
                  <Button 
                variant={activeNav === 'nav2' ? 'contained' : 'outlined'}
                onClick={() => {
                  setActiveNav('nav2');
                    router.push(`/dashboard/farmerDirectory`);
                }}
          size="small"
              sx={{
               
              color: '#C9C9C9',
              borderColor: '#C9C9C9',
              ...(activeNav === 'nav2' && {
                backgroundColor: '#00A9AC',
                color: 'white',
                borderColor: '#00A9AC',
              }),
            }}

                >
                FM App
              </Button>

                </Stack>
              </Box>
            {/* <Tooltip title="Search">
              <IconButton>
                <MagnifyingGlassIcon />
              </IconButton>
            </Tooltip> */}
          </Stack>
          <Stack sx={{ alignItems: 'center' }} direction="row" spacing={2}>
            {/* <Tooltip title="Contacts">
              <IconButton>
                <UsersIcon />
              </IconButton>
            </Tooltip> */}
            <PopupState variant="popper" popupId="demo-popup-popper">
                {(popupState: any) => (
                  <div>
                    <Tooltip title="Notifications">
                      <Badge badgeContent={4} color="success" variant="dot">
                      <IconButton
                        {...bindToggle(popupState)}
                        onClick={(event) => {
                          bindToggle(popupState).onClick(event); // give it the event it needs
                          fetchData(); // your custom logic
                        }}
                      >
                        <BellIcon />
                      </IconButton>


                      </Badge>
                    </Tooltip>
                    <Popper {...bindPopper(popupState)} transition={false} sx={{ position: 'relative', zIndex: 1300, bgcolor: 'background.paper' }}>
                    <Paper sx={{ p: 2, zIndex: 1300, bgcolor: '#f0f0f0' }}>
                      <Card sx={{ minWidth: 400, maxWidth: 400, minHeight: 800, maxHeight: 800, overflowY: 'auto', bgcolor: 'white' }}>
                        <CardContent>
                          {loading ? (
                            <CircularProgress />
                          ) : notifications.length !== 0 ? (
                            notifications.map((value, index) => (
                              <N
                                key={value.farm_id + index}
                                farm_id={value.farm_id}
                                farmer_id={value.farmer_id}
                                notification_body={value.notification_body}
                                notification_title={value.notification_title}
                              />
                            ))
                          ) : (
                            <Typography variant="body2" color="text.secondary">
                              No notifications
                            </Typography>
                          )}
                        </CardContent>
                      </Card>
                    </Paper>
                  </Popper>

                  </div>
                )}
              </PopupState>
            {/* <Tooltip title="Notifications">
              <Badge badgeContent={4} color="success" variant="dot">
                <IconButton>
                  <BellIcon/>
                </IconButton>
              </Badge>
              </Tooltip> */}
              {/* <Avatar
                onClick={userPopover.handleOpen}
                ref={userPopover.anchorRef}
                // src="/assets/avatar.png"
                sx={{ cursor: 'pointer' }}
              /> */}
            <Avatar  onClick={userPopover.handleOpen}
              ref={userPopover.anchorRef}
              {...stringAvatar(`${user?.first_name} ${user?.last_name}`)} />
          </Stack>
        </Stack>
      </Box>
      <UserPopover anchorEl={userPopover.anchorRef.current} onClose={userPopover.handleClose} open={userPopover.open} />
      <MobileNav
        onClose={() => {
          setOpenNav(false);
        }}
        open={openNav}
        activeNavData={activeNav}
      />
      <SideNav  activeNavData={activeNav}/>
    </React.Fragment>
  );
}
