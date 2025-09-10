'use client';
import * as React from 'react';
import { useEffect, useState } from 'react';
import {
  Box, Card, Divider, Table, TableBody, TableCell, TableHead, TableRow,
  IconButton, Typography, Collapse, FormControl, InputLabel, MenuItem, Select, Button,
  TextField,
  Alert
} from '@mui/material';
import { Controller, SubmitHandler, useForm } from 'react-hook-form';
import { z as zod } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import axios from 'axios';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import { Grid } from '@mui/system';
import { deleteStageLT, saveDuplicateCropNameLT, saveDuplicateDataLT, saveStageLT, updateLTById } from '@/lib/apifetch/cropCalender';
import { Loader } from '@/components/loader/laoder';
import apiClient from '@/lib/auth/apiClient';
import { v4 as uuidv4 } from 'uuid';

interface CropList {
  crop_name: string;
}

interface TaskData {
  id:string;
  name: string;
  months: string[];
  description: string;
  inputs: string[];
  equipments: string[];
}

interface CropCalender {
  id: number;
  stage: string;
  tasks: TaskData[];
  months: number[]|string[];
}

const schema = zod.object({
  currentCrop: zod.coerce.string().min(1, { message: 'Crop Selection is required' }).nullable(),
  age: zod.coerce.number().min(1, { message: 'age Selection is required' }).nullable(),
    newCropName: zod.coerce.string().optional().nullable(),
    newCropAge: zod.coerce.number().optional().nullable(),
});

type Values = zod.infer<typeof schema>;

export const CropCalenderLong: React.FC = () => {
  const [cropList, setCropList] = useState<CropList[]>([]);
  const [cropCalender, setCropCalender] = useState<CropCalender[]>([]);
  const [openRows, setOpenRows] = useState<{ [key: number]: boolean }>({});
  const [editRowId, setEditRowId] = useState<number | null>(null);
  const [editedRow, setEditedRow] = useState<Partial<CropCalender>>({});
  const [editedTasksMap, setEditedTasksMap] = useState<{ [key: string]: TaskData }>({});
  const [isLoading, setIsLoading] = React.useState(true);
  const [allIds, setAllIds] = useState<number[]>([])
  const [SaveDuplicateAlert, setSaveDuplicateAlert] = React.useState(false);
  const [SaveAlert, setSaveAlert] = React.useState(false);
  const { control, watch, setValue,
    reset,
    handleSubmit,
    formState: { isSubmitSuccessful } } = useForm<Values>({
    defaultValues: { currentCrop: '' ,age: null, newCropName: '', newCropAge: null},
    resolver: zodResolver(schema)
  });

        useEffect(() => {
          if (isSubmitSuccessful) {
            reset({
              newCropName: '',
              newCropAge: null
            });
          }
        }, [isSubmitSuccessful, reset]);

  const getcalender = async() => {
    try{
        setIsLoading(true)
        const selectedCrop = watch('currentCrop');
        const selectedAge = watch('age')
        if (selectedCrop && selectedAge) {
            console.log("i m running")
            apiClient.get(`https://fdcserver.escortskubota.com/cropcalendar/lt/${selectedAge}/${selectedCrop}`)
            .then(res => {
                if(res?.data?.success==true){
                    setIsLoading(false)
                    const allIds = res?.data?.result?.map((item:any) => item.id);
                    setAllIds(allIds)
                    setCropCalender(res.data.result)
    
                }
            })
            .catch(console.error);
        }
        else{
            setIsLoading(false)
            console.log("select age and crop")
        }
    }
    catch(err){
        console.log(err)
    }
  }

  const fetchCropList = async() => {
    apiClient.get("https://fdcserver.escortskubota.com/cropcalendar/list")
    .then(res => {
      if (res?.data?.success) {
        setIsLoading(false)
        const sortedCrops = res?.data?.longTermCrops?.sort((a:any, b:any) =>
          a?.crop_name?.trim().localeCompare(b?.crop_name?.trim(), undefined, { sensitivity: 'base' })
        );

        console.log(sortedCrops);
        console.log(res.data.longTermCrops)
        setCropList(res.data.longTermCrops);
      }
    }).catch(console.error);
  }



  useEffect(() => {
    fetchCropList();
  }, []);

  useEffect(() => {
    getcalender()
  }, [watch('currentCrop'), watch('age')]);

  const handleAddStage = (afterStageId: number) => {
    const newStage: CropCalender = {
      id: 0,
      stage: `New Stage`,
      months: [],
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
  
    // Initialize the tasks properly
    const taskMap: { [key: string]: TaskData } = {};
    row.tasks.forEach(task => {
      const taskWithId = {
        ...task,
        id: task?.id ?? uuidv4(), // Use existing id or generate a new one
      };
      taskMap[taskWithId.id] = taskWithId; // Use task.id as the key instead of task.name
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
        const age = watch('age')
        console.log(age)
        const res = await saveStageLT(crop_name, age, updatedStage.stage,updatedStage.tasks,updatedStage.months)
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
        const res = await updateLTById(updatedStage.id,updatedStage.stage,updatedStage.tasks,updatedStage.months)
        console.log(res)
        setCropCalender(prev => prev.map(stage =>
            stage.id === updatedStage.id ? updatedStage : stage
        ));
        setIsLoading(false)
        setEditRowId(null);
        setEditedTasksMap({});
    }
   }
   catch(err){
    console.log(err)
    setIsLoading(false)
   }
  };

  const handleTaskChange = (taskID: string, field: keyof TaskData, value: any) => {
    setEditedTasksMap(prev => ({
      ...prev,
      [taskID]: { ...prev[taskID], [field]: value },
    }));
  };

  const handleDuplicate = async() => {
    setIsLoading(true)
    try{
      console.log(allIds)
      const res = await saveDuplicateDataLT(allIds)
      fetchCropList()
      setIsLoading(false)
      if(res?.data?.success == true){
        setSaveDuplicateAlert(true)
        setTimeout(() => setSaveDuplicateAlert(false), 5000);
      }
    }
    catch(err){
      console.log(err)
      setIsLoading(false)
    }
  };

  const handleAddTask = () => {
    const newTaskName = `Task ${Object.keys(editedTasksMap).length + 1}`;
    const newTask: TaskData = {
      id: uuidv4(), // Unique ID for each task
      name: newTaskName,
      description: '',
      months: [],
      equipments: [],
      inputs: [],
    };

    setEditedTasksMap(prev => ({
      ...prev,
      [newTask.id]: newTask
    }));
  };

  const handleDeleteTask = (taskID: string) => {
    setEditedTasksMap(prev => {
      const updated = { ...prev };
      delete updated[taskID];
      return updated;
    });
  };
  
  const handleDeleteClick = async(row: CropCalender) => {
    const confirmDelete = window.confirm(`Are you sure you want to delete stage "${row.stage}"?`);
    if (!confirmDelete) return;
    try{
        console.log(row)
        const res = await deleteStageLT(row.id)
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
  
  const onSubmit = async(data: Values) => {
    console.log(data)
    setIsLoading(true)
    console.log(allIds)
   
  
   try{
    if(data?.newCropName!=''){
      const newCropName = data?.newCropName?.trim();
      const newCropAge= data?.newCropAge
      console.log(newCropAge,newCropName)
  
      const res = await saveDuplicateCropNameLT(allIds, newCropName,newCropAge)
      console.log(res)
      fetchCropList()
      setCropCalender([])
      setIsLoading(false)
      if(res?.data?.success == true){
          setSaveAlert(true)
          setTimeout(() => setSaveAlert(false), 5000);
        }
      console.log("save")
    }
    else{
      console.log("not save")
    }
   }
   catch(err){
      console.log(err)
      setIsLoading(false)
  
   }
    
  };

  return (
    <Box sx={{ padding: 2 }}>
      <Box display="flex" alignItems="center" gap={2} flexWrap="wrap" mb={3}>
            {/* Crop Dropdown */}
            <FormControl sx={{ minWidth: 350 }} size="small">
                <Grid sx={{display:'flex'}}>
                <InputLabel id="crop-select-label">Crop</InputLabel>
                <Controller
                name="currentCrop"
                // defaultValue=""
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

                <Grid sx={{ml:1}} size={{ sm: 6, xs: 12}}>
                    <Controller
                    name="age"
                    control={control}
                    render={({ field }) => (
                    <TextField slotProps={{htmlInput:{min:1}}} {...field} label="Age" type="number" fullWidth value={field.value ?? ''} />
                    )}
                    />
                    
                    </Grid>
                </Grid>
            </FormControl>

              {/* Button aligned to right */}
                      <Button
                        variant="outlined"
                        color="primary"
                        size="medium"
                        onClick={handleDuplicate}
                        sx={{ ml: 'auto' }} // Pushes button to the right
                      >
                        Duplicate
                      </Button>

            </Box>

            <form onSubmit={handleSubmit(onSubmit)}>
                  <Box display="flex" gap={2} flexWrap="wrap" mt={2} mb={2}>
                    
                      <div>
                        <Controller
                        name="newCropName"
                        control={control}
                        render={({ field }) => (
                          <TextField
                            {...field}
                            label="New crop name"
                            fullWidth
                            value={field.value ?? ''}
                            type='string'
                          />
                        )}
                      />
                      </div>
                    
            
                    
                      <div>
                        <Controller
                        name="newCropAge"
                        control={control}
                        render={({ field }) => (
                          <TextField
                            {...field}
                            label="New Crop Age"
                            fullWidth
                            value={field.value ?? ''}
                            type="number" 
                          />
                        )}
                      />
                      </div>
             
                      <div style={{marginTop:7}}>
                        <Button type="submit" variant="contained" color="primary">
                        Save
                      </Button>
                      </div>
            
                      
            
                  </Box>
                </form>
            <div>   
              {SaveAlert&&<Alert color='success'>Saved succesfully</Alert>}
                  {SaveDuplicateAlert&&<Alert color='success'>Duplicate succesfully</Alert>}</div>

      <Card sx={{ overflow: 'scroll', height: '75vh' }}>
        <Divider />
        <Table stickyHeader>
          <TableHead>
            <TableRow sx={{ position: 'sticky', top: 0, backgroundColor: 'white' }}>
              <TableCell />
              <TableCell>Stage</TableCell>
              <TableCell>Weeks</TableCell>
              <TableCell>Tasks</TableCell>
              <TableCell sx={{minWidth:'320px'}} >Action</TableCell>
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
                      fullWidth value={(editedRow.months || []).join(",")} onChange={e =>
                        setEditedRow({ ...editedRow, months: e.target.value.split(',').map(w => w.trim()) })}
                      />
                    ) : e.months.join(", ")}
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
                  <TableCell colSpan={12} sx={{ backgroundColor: '#daf0ff'}}>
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
                              <TableRow key={task.id}>
  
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
                                    fullWidth value={editedTasksMap[task.id]?.name || ''} onChange={e =>
                                      handleTaskChange(task.id, 'name', e.target.value)} />
                                  ) : task.name}
                                </TableCell>
                                <TableCell sx={{width:"450px"}}>
                                {editRowId === e.id ? (
                                <TextField
                                    value={editedTasksMap[task.id]?.description || ''}
                                    onChange={(e) =>
                                    handleTaskChange(task.id, 'description', e.target.value)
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
                                    fullWidth value={editedTasksMap[task.id]?.months?.join(",") || ''} onChange={e =>
                                      handleTaskChange(task.id, 'months', e.target.value.split(',').map(w => w.trim()))} />
                                  ) : task?.months?.join(", ")}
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
                                   fullWidth value={editedTasksMap[task.id]?.equipments?.join(",") || ''} onChange={e =>
                                    handleTaskChange(task.id, 'equipments', e.target.value.split(',').map(w => w.trim()))} />
                                  ) : (
                                    <ul>{task?.equipments?.map((input, i) => <li key={i}>{input}</li>)}</ul>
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
                                     fullWidth value={editedTasksMap[task.id]?.inputs?.join(",") || ''} onChange={e =>
                                        handleTaskChange(task.id, 'inputs', e.target.value.split(',').map(w => w.trim()))} />
                                  ) : (
                                    <ul>{task?.inputs?.map((input, i) => <li key={i}>{input}</li>)}</ul>
                                  )}
                                </TableCell>
                                <TableCell>
                                    {editRowId === e.id && (
                                        <Button
                                        color="error"
                                        size="small"
                                        onClick={() => handleDeleteTask(task.id)}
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
