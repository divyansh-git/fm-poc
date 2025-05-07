'use client';
import * as React from 'react';
import { useEffect, useState } from 'react';
import {
  Box, Card, Divider, Table, TableBody, TableCell, TableHead, TableRow,
  IconButton, Typography, Collapse, FormControl, InputLabel, MenuItem, Select, Button,
  TextField
} from '@mui/material';
import { Controller, SubmitHandler, useForm } from 'react-hook-form';
import { z as zod } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import axios from 'axios';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import { deleteStageST, saveStageST, updateSTById } from '@/lib/apifetch/cropCalender';
import { Loader } from '@/components/loader/laoder';

interface CropList {
  crop_name: string;
}

interface TaskData {
  name: string;
  weeks: string[];
  description: string;
  inputs: string[];
  equipments: string[];
}

interface CropCalender {
  id: number;
  stage: string;
  tasks: TaskData[];
  week: number[]|string[];
}

const schema = zod.object({
  currentCrop: zod.coerce.string().min(1, { message: 'Crop Selection is required' }).nullable(),
});

type Values = zod.infer<typeof schema>;

export const CropCalenderShort: React.FC = () => {
  const [cropList, setCropList] = useState<CropList[]>([]);
  const [cropCalender, setCropCalender] = useState<CropCalender[]>([]);
  const [openRows, setOpenRows] = useState<{ [key: number]: boolean }>({});
  const [editRowId, setEditRowId] = useState<number | null>(null);
  const [editedRow, setEditedRow] = useState<Partial<CropCalender>>({});
  const [editedTasksMap, setEditedTasksMap] = useState<{ [key: string]: TaskData }>({});
  const [isLoading, setIsLoading] = React.useState(true);

  const { control, watch } = useForm<Values>({
    defaultValues: { currentCrop: null },
    resolver: zodResolver(schema)
  });

  const getcalender = async() => {
    try{
        const selectedCrop = watch('currentCrop');
        console.log(selectedCrop)
        if (selectedCrop) {
        await axios.get(`https://fdcserver.escortskubota.com/cropcalendar/st/${selectedCrop}`)
            .then(res => {
                setIsLoading(false)
                setCropCalender(res.data.result)})
            .catch(console.error);
        }
    }
    catch(err){
        console.log(err)
    }
  }

  useEffect(() => {
    axios.get("https://fdcserver.escortskubota.com/cropcalendar/list")
    .then(res => {
      if (res?.data?.success) {
        setIsLoading(false)
        setCropList(res.data.shortTermCrops);
      }
    }).catch(console.error);
  }, []);

  useEffect(() => {
    setIsLoading(true)
    getcalender()
  }, [watch('currentCrop')]);

  const handleAddStage = (afterStageId: number) => {
    const newStage: CropCalender = {
      id: 0,
      stage: `New Stage`,
      week: [],
      tasks: [],
    };
  
    const index = cropCalender.findIndex(stage => stage.id === afterStageId);
    if (index === -1) return;
  
    const updatedCalender = [
      ...cropCalender.slice(0, index + 1),
      newStage,
      ...cropCalender.slice(index + 1),
    ];
  
    setCropCalender(updatedCalender);
    setEditedRow(newStage);
    setEditedTasksMap({});
  };
  
  
  

  const handleEditClick = (row: CropCalender) => {
    setEditRowId(row.id);
    setEditedRow({ ...row });

    const taskMap: { [key: string]: TaskData } = {};
    row.tasks.forEach(task => {
      taskMap[task.name] = { ...task };
    });
    setEditedTasksMap(taskMap);
  };

  const handleSaveClick = async() => {
    const updatedStage: CropCalender = {
      ...(editedRow as CropCalender),
      tasks: Object.values(editedTasksMap),
    };
    console.log(updatedStage);


   try{
    setIsLoading(true)
    if(updatedStage.id == 0){
        const crop_name = watch('currentCrop')
        console.log(crop_name)
        const res = await saveStageST(crop_name, updatedStage.stage,updatedStage.tasks,updatedStage.week)
        console.log(res)
        setCropCalender(prev => prev.map(stage =>
            stage.id === updatedStage.id ? updatedStage : stage
          ));
          setEditRowId(null);
          setEditedTasksMap({});
          setIsLoading(false)
          getcalender()
    }
    else{
        const res = await updateSTById(updatedStage.id,updatedStage.stage,updatedStage.tasks,updatedStage.week)
        console.log(res)
        setCropCalender(prev => prev.map(stage =>
            stage.id === updatedStage.id ? updatedStage : stage
          ));
          setEditRowId(null);
          setEditedTasksMap({});
          setIsLoading(false)
    }
   }
   catch(err){
    console.log(err)
    setIsLoading(false)
   }
  };

  const handleTaskChange = (taskName: string, field: keyof TaskData, value: any) => {
    setEditedTasksMap(prev => ({
      ...prev,
      [taskName]: { ...prev[taskName], [field]: value },
    }));
  };


  const handleAddTask = () => {
    const newTaskName = `Task ${Object.keys(editedTasksMap).length + 1}`;
    const newTask: TaskData = {
      name: newTaskName,
      description: '',
      weeks: [],
      equipments: [],
      inputs: [],
    };

    setEditedTasksMap(prev => ({
      ...prev,
      [newTaskName]: newTask
    }));
  };

  const handleDeleteTask = (taskName: string) => {
    setEditedTasksMap(prev => {
      const updated = { ...prev };
      delete updated[taskName];
      return updated;
    });
  };
  
  const handleDeleteClick = async(row: CropCalender) => {
    const confirmDelete = window.confirm(`Are you sure you want to delete stage "${row.stage}"?`);
    if (!confirmDelete) return;
    try{
        console.log(row)
        const res = await deleteStageST(row.id)
        console.log(res)
        setCropCalender(prev => prev.filter(stage => stage.id !== row.id));
      
        // If the deleted row was being edited, reset the edit states
        if (editRowId === row.id) {
          setEditRowId(null);
          setEditedRow({});
          setEditedTasksMap({});
        }
    }
    catch(err){
        console.log(err)
    }
  
  };


  if (isLoading) {
    return <Loader />;
  }
  

  return (
    <Box sx={{ padding: 2 }}>
      <Box display="flex" alignItems="center" gap={2} flexWrap="wrap" mb={3}>
            {/* Crop Dropdown */}
            <FormControl sx={{ minWidth: 250 }} size="small">
                <InputLabel id="crop-select-label">Crop</InputLabel>
                <Controller
                name="currentCrop"
                control={control}
                render={({ field }) => (
                    <Select
                    {...field}
                    labelId="crop-select-label"
                    label="Crop"
                    fullWidth
                    >
                    {cropList.map((el) => (
                        <MenuItem key={el.crop_name} value={el.crop_name}>
                        {el.crop_name}
                        </MenuItem>
                    ))}
                    </Select>
                )}
                />
            </FormControl>


            </Box>



      <Card sx={{ overflow: 'scroll', height: '75vh' }}>
        <Divider />
        <Table stickyHeader>
          <TableHead>
            <TableRow sx={{ position: 'sticky', top: 0, backgroundColor: 'white' ,zIndex:2}}>
              <TableCell />
              <TableCell>Stage</TableCell>
              <TableCell>Weeks</TableCell>
              <TableCell>Tasks</TableCell>
              <TableCell sx={{minWidth:'320px'}}>Action</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {cropCalender.map((e) => (
              <React.Fragment key={e.id}>
                <TableRow>
                  <TableCell>
                    <IconButton size="small" onClick={() => setOpenRows(prev => ({ ...prev, [e.id]: !prev[e.id] }))}>
                      {openRows[e.id] ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
                    </IconButton>
                  </TableCell>
                  <TableCell>
                    {editRowId === e.id ? (
                        <TextField
                        variant="outlined"
                        size="small"
                        slotProps={{
                            input: {
                              style: { fontSize: '0.9rem' }
                            }
                          }}
                        fullWidth
                        value={editedRow.stage || ''}
                        onChange={(e) => setEditedRow({ ...editedRow, stage: e.target.value })}
                        />
                    ) : (
                        e.stage
                    )}
                    </TableCell>

                  <TableCell>
                    {editRowId === e.id ? (
                       <TextField
                      variant="outlined"
                      size="small"
                      slotProps={{
                        input: {
                          style: { fontSize: '0.9rem' }
                        }
                      }}
                      fullWidth value={(editedRow.week || []).join(",")} onChange={e =>
                        setEditedRow({ ...editedRow, week: e.target.value.split(',').map(w => w.trim()) })}
                      />
                    ) : e.week.join(", ")}
                  </TableCell>
                  <TableCell>{e.tasks.length}</TableCell>
                  <TableCell>
                    {editRowId === e.id ? (
                      <Button onClick={handleSaveClick} color="success" variant="contained">Save</Button>
                    ) : (
                      <Button onClick={() => handleEditClick(e)} variant="outlined">Edit</Button>
                    )}
                    <Button sx={{ml:1}} onClick={() => handleDeleteClick(e)} variant="outlined">Delete</Button>
                    <Button
                        variant="contained"
                        color="primary"
                        sx={{
                            textTransform: 'none',
                            height: 40,
                            paddingX: 2,
                            whiteSpace: 'nowrap',
                            ml:1
                        }}
                        onClick={() => handleAddStage(e.id)}
                        >
                        + Add Stage
                        </Button>

                  </TableCell>

                </TableRow>
                <TableRow>
                  <TableCell colSpan={12}  sx={{ backgroundColor: '#daf0ff'}}>
                    <Collapse in={openRows[e.id]} timeout="auto" unmountOnExit>
                      <Box margin={1}>
                        <Typography variant="h6" gutterBottom>Task</Typography>
                        <Table size="small">
                          <TableHead>
                            <TableRow>
                              
                              <TableCell sx={{backgroundColor: '#69849f !important', color: 'white !important'}}>Task Name</TableCell>
                              <TableCell sx={{backgroundColor: '#69849f !important', color: 'white !important'}}>Description</TableCell>
                              <TableCell sx={{backgroundColor: '#69849f !important', color: 'white !important'}}>Weeks</TableCell>
                              <TableCell sx={{backgroundColor: '#69849f !important', color: 'white !important'}}>Equipments</TableCell>
                              <TableCell sx={{backgroundColor: '#69849f !important', color: 'white !important'}}>Inputs</TableCell>
                            </TableRow>
                          </TableHead>
                          <TableBody>
                          {(editRowId === e.id ? Object.values(editedTasksMap) : e.tasks).map(task => (
                              <TableRow key={task.name}>
                               
                                <TableCell>
                                  {editRowId === e.id ? (
                                    <TextField
                                    variant="outlined"
                                    size="small"
                                    slotProps={{
                                        input: {
                                          style: { fontSize: '0.9rem' }
                                        }
                                      }}
                                    fullWidth value={editedTasksMap[task.name]?.name || ''} onChange={e =>
                                      handleTaskChange(task.name, 'name', e.target.value)} />
                                  ) : task.name}
                                </TableCell>
                                <TableCell sx={{width:"450px"}}>
                                {editRowId === e.id ? (
                                <TextField
                                    value={editedTasksMap[task.name]?.description || ''}
                                    onChange={(e) =>
                                    handleTaskChange(task.name, 'description', e.target.value)
                                    }
                                    multiline
                                    minRows={2}
                                    maxRows={4}
                                    fullWidth
                                    slotProps={{
                                        input: {
                                          style: { fontSize: '0.9rem' }
                                        }
                                      }}
                                    variant="outlined"
                                    size="small"
                                />
                                ) : (
                                task.description
                                )}

                                </TableCell>
                                <TableCell sx={{width:"100px"}}>
                                  {editRowId === e.id ? (
                                    <TextField
                                    variant="outlined"
                                    size="small"
                                    slotProps={{
                                        input: {
                                          style: { fontSize: '0.9rem' }
                                        }
                                      }}
                                    fullWidth value={editedTasksMap[task.name]?.weeks?.join(",") || ''} onChange={e =>
                                      handleTaskChange(task.name, 'weeks', e.target.value.split(',').map(w => w.trim()))} />
                                  ) : task.weeks.join(", ")}
                                </TableCell>
                                <TableCell>
                                  {editRowId === e.id ? (
                                   <TextField
                                   variant="outlined"
                                   size="small"
                                   slotProps={{
                                    input: {
                                      style: { fontSize: '0.9rem' }
                                    }
                                  }}
                                   fullWidth value={editedTasksMap[task.name]?.equipments?.join(",") || ''} onChange={e =>
                                    handleTaskChange(task.name, 'equipments', e.target.value.split(',').map(w => w.trim()))} />
                                  ) : (
                                    <ul>{task.equipments.map((input, i) => <li key={i}>{input}</li>)}</ul>
                                  )}
                                </TableCell>
                                <TableCell>
                                  {editRowId === e.id ? (
                                     <TextField
                                     variant="outlined"
                                     size="small"
                                     slotProps={{
                                        input: {
                                          style: { fontSize: '0.9rem' }
                                        }
                                      }}
                                     fullWidth value={editedTasksMap[task.name]?.inputs?.join(",") || ''} onChange={e =>
                                        handleTaskChange(task.name, 'inputs', e.target.value.split(',').map(w => w.trim()))} />
                                  ) : (
                                    <ul>{task.inputs.map((input, i) => <li key={i}>{input}</li>)}</ul>
                                  )}
                                </TableCell>
                                <TableCell>
                                    {editRowId === e.id && (
                                        <Button
                                        color="error"
                                        size="small"
                                        onClick={() => handleDeleteTask(task.name)}
                                        >
                                        Delete
                                        </Button>
                                    )}
                                    </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                        {editRowId === e.id && (
                          <Button
                            variant="outlined"
                            color="primary"
                            onClick={handleAddTask}
                            sx={{ mt: 2 }}
                          >
                            + Add Task
                          </Button>
                        )}
                      </Box>
                    </Collapse>
                  </TableCell>
                </TableRow>
              </React.Fragment>
            ))}
          </TableBody>
        </Table>
      </Card>
    </Box>
  );
};
