"use client"
import * as React from 'react';
import { useEffect } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/DeleteOutlined';
import SaveIcon from '@mui/icons-material/Save';
import CancelIcon from '@mui/icons-material/Close';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import { fetchCrops } from '@/lib/apifetch/cropFetch';
import { Crop } from '@/types/crop';
import { saveBPCChilli, fetchOldBpcChilli, fetchBpcChilliDate } from '@/lib/apifetch/bpc';
import Alert from '@mui/material/Alert'
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { fetchCropType } from '@/lib/apifetch/cropFetch';
// import LinearProgress from '@mui/material/LinearProgress';
// import User from '@/types/user'
import '@/styles/rowColors.css';
import {
  GridRowsProp,
  GridRowModesModel,
  GridRowModes,
  DataGrid,
  GridColDef,
  GridToolbarContainer,
  GridActionsCellItem,
  GridEventListener,
  GridRowId,
  GridRowModel,
  GridRowEditStopReasons,
  GridSlots,
  GridToolbarProps,
} from '@mui/x-data-grid';
import {
  randomId,
} from '@mui/x-data-grid-generator';
import { Avatar, Badge, Card, CardHeader, TextField, Typography } from '@mui/material';
import Grid from '@mui/system/Grid';
import { DatePicker, PickersDay, PickersDayProps } from "@mui/x-date-pickers";
import dayjs, { Dayjs } from 'dayjs';
import { Loader } from '@/components/loader/laoder';
import { User } from '@/types/user';
import { authClient } from '@/lib/auth/client';
import { fetchUserFromId } from '@/lib/apifetch/userFetch';
import apiClient from '@/lib/auth/apiClient';
const colorCycle = ['maroon', 'green', 'yellow', 'grey', 'purple'];
interface EditToolbarProps {
  setRows: (newRows: (oldRows: GridRowsProp) => GridRowsProp) => void,
  setRowModesModel: (
    newModel: (oldModel: GridRowModesModel) => GridRowModesModel,
  ) => void,
  rowNumber: number,
  setShowAlert: (val: boolean) => void,
  bpcUser:User
}

function customRows(inputRows: number, rowNumber: number) {
  let temp = []
  for (var i = 0; i < inputRows; i++) {
    const id = randomId();
    temp.push({ id, row_number: rowNumber, number_of_nodes: null, number_of_flowers: null, number_of_leaves: null, number_of_fruits: null, plant_width: null, plant_height: null, backgroundColor: colorCycle[rowNumber % colorCycle.length] })
  }
  return temp;
}
function stringAvatar(name: string) {
  return {
    sx: {
      bgcolor: 'lightblue',
      cursor: 'pointer' 
    },
    children: `${name.split(' ')[0][0]}${name.split(' ')[1][0]}`,
  };
}

function EditToolbar(props: EditToolbarProps) {
  const { setRows, setRowModesModel, rowNumber, setShowAlert,bpcUser } = props;
  console.log(bpcUser);
  const [inputRows, setInputRows] = React.useState<number>(1);
  const handleClick = () => {
    const generatedRows = customRows(inputRows, rowNumber);
    setRows((oldRows) => [...oldRows, ...generatedRows]);
    setRowModesModel((oldModel) => ({
      ...oldModel,
      [generatedRows[0].id]: { mode: GridRowModes.View },
    }));
  };
  return (
    <GridToolbarContainer sx={{ display: 'flex' }}>
      <TextField
        required
        id="outlined-required"
        label="Number of plants in a row"
        defaultValue={1}
        value={inputRows}
        type='number'
        slotProps={{ htmlInput: { min: 1 } }}
        onChange={(e) => setInputRows(parseInt(e.target.value))}
      />
      <Button color="primary" variant="contained" startIcon={<AddIcon />} onClick={handleClick}>Add Data</Button>
      <Button onClick={() => { setShowAlert(true) }} variant="contained" color="primary">Done Row</Button>
      <Typography style={{ marginLeft: 'auto', marginRight: '10px' }}>{`Current Row: ${rowNumber}`}</Typography>
      {bpcUser&&<Avatar alt={`${bpcUser?.first_name} ${bpcUser?.last_name}`}  {...stringAvatar(`${bpcUser?.first_name} ${bpcUser?.last_name}`)} />}
    </GridToolbarContainer>
  );
}
export default function Chilli() {
  const [rows, setRows] = React.useState<GridRowsProp>([]);
  const [cropList, setCropList] = React.useState<Crop[]>([])
  const [crop_id, setCropId] = React.useState<number>();
  const [farm_id, setFarmId] = React.useState<number>();
  const [rowModesModel, setRowModesModel] = React.useState<GridRowModesModel>({});
  const [rowNumber, setRowNumber] = React.useState(1); // To track current color index
  const [showAlert, setShowAlert] = React.useState(false);
  const [showSaveAlert, setSaveShowAlert] = React.useState(false);
  const [date, setDate] = React.useState<Dayjs | null>();
  const [isPending, setIsPending] = React.useState<boolean>();
  const [userId,setUserId] =React.useState<string>();
    const [bpcUser,setBpcUser] = React.useState<User>();
    const [targetDates, setTargetDates] = React.useState<string[]>([])
    const [bpcSaveAlert, setBpcSaveAlert] = React.useState(false);
    const [bpcFailAlert, setBpcFailAlert] = React.useState(false);

  const coloumn: GridColDef[] = [
    {
      field: 'row_number',
      headerName: 'Row No.',
      type: 'number',
      width:100,
      align: 'center',
      headerAlign: 'center',
      editable: true,
      sortable: true
    },
    {
      field: 'number_of_nodes',
      headerName: 'No. of Nodes',
      type: 'number',
      width: 110,
      align: 'center',
      headerAlign: 'center',
      editable: true,
      sortable: false

    },
    {
      field: 'number_of_leaves',
      headerName: 'No. of Leaves',
      type: 'number',
      align: 'center',
      headerAlign: 'center',
      width: 120,
      editable: true,
      sortable: false

    },
    {
      field: 'number_of_flowers',
      headerName: 'No. of Flowers',
      type: 'number',
      align: 'center',
      headerAlign: 'center',
      width: 120,
      editable: true,
      sortable: false

    },
    {
      field: 'number_of_fruits',
      headerName: 'No. of Fruits',
      type: 'number',
      align: 'center',
      headerAlign: 'left',
      width: 105,
      editable: true,
      sortable: false

    },
    {
      field: 'plant_height',
      headerName: 'Plant Height',
      type: 'number',
      width: 115,
      align: 'center',
      headerAlign: 'left',
      editable: true,
      sortable: false

    },
    {
      field: 'plant_width',
      headerName: 'Plant Width',
      type: 'number',
      align: 'center',
      headerAlign: 'center',
      width: 105,
      editable: true,
      sortable: false

    },
    {
      field: 'actions',
      type: 'actions',
      headerName: 'Actions',
      width: 100,
      align: 'center',
      headerAlign: 'center',
      cellClassName: 'actions',
      sortable: false,

      getActions: ({ id }) => {
        const isInEditMode = rowModesModel[id]?.mode === GridRowModes.Edit;
        console.log(id,isInEditMode)
  
        if (isInEditMode) {
          return [
            <GridActionsCellItem
              icon={<SaveIcon />}
              label="Save"
              sx={{
                color: 'primary.main',
              }}
              onClick={handleSaveClick(id)}
            />,
            <GridActionsCellItem
              icon={<CancelIcon />}
              label="Cancel"
              className="textPrimary"
              onClick={handleCancelClick(id)}
              color="inherit"
            />,
  
          ];
        }
  
        return [
          <GridActionsCellItem
            icon={<EditIcon />}
            label="Edit"
            className="textPrimary"
            onClick={handleEditClick(id)}
            color="primary"
          />,
          <GridActionsCellItem
            icon={<DeleteIcon />}
            label="Delete"
            onClick={handleDeleteClick(id)}
            color="primary"
          />,
          <GridActionsCellItem
            icon={<AddIcon />}
            label="AddRow"
            onClick={() => handleAddClick(id)}
            color="primary"
          />,
        ];
      },
    },
  ];

  const handleAddClick = (id: GridRowId) => {
    const index = rows.findIndex(row => row.id === id);
    const newRow = {
      id: randomId(),
      row_number: rows[index]?.row_number,
      number_of_nodes: null,
      number_of_flowers: null,
      number_of_leaves: null,
      number_of_fruits: null,
      plant_width: null,
      plant_height: null
    };

    setRows((oldRows) => {
      const updatedRows = [...oldRows];
      updatedRows.splice(index + 1, 0, newRow); // Insert new row after the current row
      return updatedRows;
    });

    setRowModesModel((oldModel) => ({
      ...oldModel,
      [newRow.id]: { mode: GridRowModes.Edit, fieldToFocus: 'row_number' },
    }));
  };

  const handleRowEditStop: GridEventListener<'rowEditStop'> = (params, event) => {
    if (params.reason === GridRowEditStopReasons.rowFocusOut) {
      event.defaultMuiPrevented = true;
    }
  };

  const handleEditClick = (id: GridRowId) => () => {
    console.log(id);
    setRowModesModel({ ...rowModesModel, [id]: { mode: GridRowModes.Edit } });
  };

  const handleSaveClick = (Id: GridRowId) => () => {
    setRowModesModel({ ...rowModesModel, [Id]: { mode: GridRowModes.View } });
  };


  const handleDeleteClick = (id: GridRowId) => () => {
    setRows(rows.filter((row) => row.id !== id));
  };

  const handleCancelClick = (id: GridRowId) => () => {
    setRowModesModel({
      ...rowModesModel,
      [id]: { mode: GridRowModes.View, ignoreModifications: true },
    });

    const editedRow = rows.find((row) => row.id === id);
    if (editedRow!.isNew) {
      setRows(rows.filter((row) => row.id !== id));
    }
  };

  const processRowUpdate = (newRow: GridRowModel) => {
    const updatedRow = {
      ...newRow,
      isNew: false,
      backgroundColor: colorCycle[Number(newRow.row_number) % colorCycle.length],
    };
    setRows(rows.map((row) => (row.id === newRow.id ? updatedRow : row)));
    return updatedRow;
  };

  const handleRowModesModelChange = (newRowModesModel: GridRowModesModel) => {
    setRowModesModel(newRowModesModel);
  };

  useEffect(() => {
    const fetchCropFunc = async () => {
      const res = await fetchCrops();
      const chiliCrops = res?.crop?.filter((crop: Crop) => crop.crop_name === 'Chilli');
      console.log(chiliCrops)
      console.log(res);
      setCropList(chiliCrops);
      const user =await authClient.getUser();
      setUserId(user.data?.id)
    }
    fetchCropFunc();
  }, [])

  useEffect(() => {
    const fetchOldData = async () => {
      console.log(date, crop_id);
      // setRowNumber(1);
      if (crop_id != undefined && date != undefined) {
        setIsPending(true);
        const crop_type= await fetchCropType(crop_id);
        console.log(crop_type?.data?.crop_type)
        const res = await fetchOldBpcChilli(crop_id, date?.format('DD/MM/YY'));
        let largest = 1;
        const backgroundColorAdded = res?.map((el) => {
          if (el.row_number > largest)
            largest = el.row_number;
          return { ...el, backgroundColor: colorCycle[el?.row_number % colorCycle.length] }
        })
        setRows(backgroundColorAdded?backgroundColorAdded:[]);
        console.log(backgroundColorAdded);
        console.log(largest);
        setRowNumber(largest);
        setIsPending(false);
        if(res.length)
          {
              console.log(res);
              const assing=await fetchUserFromId(res?.at(0)?.Assignee)
              setBpcUser(assing);
              console.log(assing)
          }
      }
    }
    fetchOldData();
  }, [crop_id, date]);

  useEffect(() => {
    const fetchBpcDate = async () => {
      console.log(crop_id);
      if (crop_id != undefined ) {
         const res = await fetchBpcChilliDate(crop_id);
         const date = res.map((item: { bpc_date: string }) => item.bpc_date);
         console.log(res.map((item: { bpc_date: string }) => item.bpc_date))
         setTargetDates(date)
      }
    }
    fetchBpcDate();
  }, [crop_id]);

  const handleSubmitSave = async () => {
    setIsPending(true);
    const bpc_date: string | undefined = date?.format('DD/MM/YY');
    console.log(rows, crop_id, farm_id, bpc_date);
    try {
      if (crop_id && bpc_date) {
        const bpc = rows.map(({ id, backgroundColor, ...rest }) => ({ ...rest, crop_id, farm_id, bpc_date,Assignee:userId  }));
        const res = await saveBPCChilli(bpc);
        console.log("Saved BPC:", res);
                setBpcSaveAlert(true)
                setTimeout(() => setBpcSaveAlert(false), 5000);


      } else {
        console.log("Error: Please select a crop.");
        setBpcFailAlert(true)
                setTimeout(() => setBpcFailAlert(false), 5000);

      }
      
    } catch (error) {
      console.error("Error saving BPC:", error);
    } finally {
      setIsPending(false);
      setSaveShowAlert(false);
    }
  };

  const incrementRowNumber = async () => {
    setRowNumber((prev) => (prev + 1));
    setShowAlert(false);
  }



  const renderDayWithBadge = (
    day: Dayjs,
    selectedDates: Dayjs[] | null,
    props: PickersDayProps<Dayjs>
  ) => {
    const isSpecialDate = targetDates.some((targetDate) =>
      day.isSame(targetDate, "date")
    );

    return (
      <Badge
        badgeContent={isSpecialDate ? "" : null}
        color="primary"
        overlap="circular"
        sx={{
          "& .MuiBadge-badge": {
            fontSize: "0.6rem", 
            height: "10px",
            minWidth: "10px", 
            padding: "0", 
            backgroundColor: "#4FC978",
          },
        }}
      >
        <PickersDay {...props} />
      </Badge>
    );
  };

  return (
    <Box
      sx={{
        height: 500,
        width: '100%',
        '& .actions': {
          color: 'text.secondary',
        },
        '& .textPrimary': {
          color: 'text.primary',
        }
      }}
    >
      <Card>
        <CardHeader
          title="BPC Data"
          subheader="Fill the Bio-Physical Data for the chilli crop"
        />
      </Card>
      <FormControl fullWidth>
        <Grid container spacing={2}>
          <Grid size={{ sm: 6, xs: 6 }}>
            <InputLabel id="demo-simple-select-label">Select farm</InputLabel>
            <Select
              fullWidth
              labelId="demo-simple-select-label"
              id="demo-simple-select"
              value={crop_id}
              label="Crops"
              onChange={(event) => {
                const selectedFarm = cropList.find(crop => crop.id === event.target.value);
                console.log(selectedFarm);
                setCropId(selectedFarm?.id);
                setFarmId(selectedFarm?.farm_id);
              }}>
              {cropList?.length > 0 ? cropList?.map((el) => (
                <MenuItem key={el.id} value={el.id}>{el.farm_name}</MenuItem>
              )) : <MenuItem disabled>No Farmers Available</MenuItem>}
            </Select>
          </Grid>
          <Grid size={{ sm: 6, xs: 6 }}>

      <LocalizationProvider dateAdapter={AdapterDayjs}>
      <DatePicker<Dayjs> 
          sx={{ width: "100%" }}
          label="BPC Date"
          onChange={(newValue) => {
            if (dayjs.isDayjs(newValue) || newValue === null) {
              setDate(newValue);
            }
          }}
          slots={{
            day: (props) => renderDayWithBadge(props.day, null, props),
          }}
        />

      </LocalizationProvider>

          </Grid>
        </Grid>
      </FormControl>

      {showAlert && <Alert severity="success" action={[<Button color="inherit" size="small" onClick={() => setShowAlert(false)}>Decline</Button>, <Button color="inherit" size="small" onClick={incrementRowNumber}>Continue</Button>]}>
        Do you want to add for row {rowNumber + 1} ?
      </Alert>}
      <DataGrid
        rows={rows}
        columns={coloumn}
        editMode="row"
        rowHeight={40}
        columnHeaderHeight={30}
        sx={{ paddingTop: "10px", boxShadow: 2, fontWeight: 'bold', height: '90%' }}
        rowModesModel={rowModesModel}
        onRowModesModelChange={handleRowModesModelChange}
        onRowEditStop={handleRowEditStop}
        processRowUpdate={processRowUpdate}
        showCellVerticalBorder={true}
        showColumnVerticalBorder={true}
        disableColumnMenu
        disableColumnSorting={false}
        disableColumnResize
        slots={{
          toolbar: EditToolbar as React.ComponentType<GridToolbarProps>
        }}
        slotProps={{
          toolbar: { setRows, setRowModesModel, rowNumber, setShowAlert, setRowNumber,bpcUser },
        }}
        getRowClassName={(params) =>
          params.row.backgroundColor
            ? `color-${params.row.backgroundColor}` // apply background class from the color cycle
            : '' // Apply nothing color class
        }
      />
      {showSaveAlert && <Alert severity="success" action={[<Button color="inherit" size="small" onClick={() => setSaveShowAlert(false)}>Decline</Button>, <Button color="inherit" size="small" onClick={handleSubmitSave}>Continue</Button>]}>
        Do you want to submit the data?
      </Alert>}
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', marginTop: 1, marginBottom: 2 }}>
        <Button onClick={() => setSaveShowAlert(true)} variant="contained">Submit</Button>
        {isPending && <Loader />}
      </Box>
                  {bpcSaveAlert&&<Alert color='success'>BPC saved succesfully</Alert>}
                  {bpcFailAlert&&<Alert color='error'>BPC data failed to save</Alert>}
    </Box>
  );
}

