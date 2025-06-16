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
import { User } from '@/types/user';
import { saveBPCGrape, fetchOldBpcGrape, fetchBpcGrapeDate } from '@/lib/apifetch/bpc';
import { DatePicker, PickersDay, PickersDayProps } from "@mui/x-date-pickers";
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
    GridColumnGroupingModel
} from '@mui/x-data-grid';
import {
    randomId,
} from '@mui/x-data-grid-generator';
import { Avatar, Badge, Card, CardHeader, TextField, Typography } from '@mui/material';
import Grid from '@mui/system/Grid';
import dayjs, { Dayjs } from 'dayjs';
import { Loader } from '@/components/loader/laoder';
import { authClient } from '@/lib/auth/client';
import { fetchUserFromId } from '@/lib/apifetch/userFetch';
import RegisterGrape from './grape-primary';
const colorCycle = ['maroon', 'green', 'yellow', 'grey', 'purple'];
interface EditToolbarProps {
    setRows: (newRows: (oldRows: GridRowsProp) => GridRowsProp) => void,
    setRowModesModel: (
        newModel: (oldModel: GridRowModesModel) => GridRowModesModel,
    ) => void,
    rowNumber: number,
    plantNumber: number,
    setShowAlert: (val: boolean) => void,
    setShowPlantAddAlert: (val: boolean) => void,
    bpcUser:User
}

function customRows(rowNumber: number, plantNumber: number) {
    let temp = []
    for (var i = 0; i < 5; i++) {
        const id = randomId();
        temp.push({ id, row_number: rowNumber, plant_number: plantNumber, cane_number: i + 1, number_of_leaves: null, l1_length: null, l1_width: null, l2_length: null, l2_width: null, l3_length: null, l3_width: null, l4_length: null, l4_width: null, l5_length: null, l5_width: null, cluster_number: i + 1, number_of_berries: null, backgroundColor: colorCycle[plantNumber % colorCycle.length] })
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
    const { setRows, setRowModesModel, rowNumber, setShowAlert, plantNumber, setShowPlantAddAlert,bpcUser } = props;
    return (
        <GridToolbarContainer sx={{ display: 'flex' }}>
            {/* <TextField
        required
        id="outlined-required"
        label="Number of plants in a row"
        defaultValue={1}
        value={inputRows}
        type='number'
        slotProps={{ htmlInput: { min: 1 } }}
        onChange={(e) => setInputRows(parseInt(e.target.value))}
      /> */}
            <Button onClick={() => { setShowPlantAddAlert(true) }} color="primary" variant="contained" startIcon={<AddIcon />}>Add plant</Button>
            {/* <Button onClick={() => { setShowPlantAddAlert(true) }} variant="contained" color="primary">Done Plant</Button> */}
            <Button onClick={() => { setShowAlert(true) }} variant="contained" color="primary">Done Row</Button>
            <Typography style={{ marginLeft: 'auto', marginRight: '10px' }}>{`Current Row: ${rowNumber}`}</Typography>
            <Typography style={{ marginLeft: 'auto', marginRight: '10px' }}>{`Current Plant: ${plantNumber }`}</Typography>
            {bpcUser&&<Avatar alt={`${bpcUser?.first_name} ${bpcUser?.last_name}`}  {...stringAvatar(`${bpcUser?.first_name} ${bpcUser?.last_name}`)} />}
        </GridToolbarContainer>
    );
}
export default function Grape() {
    const [rows, setRows] = React.useState<GridRowsProp>([]);
    const [cropList, setCropList] = React.useState<Crop[]>([])
    const [crop_id, setCropId] = React.useState<number>();
    const [farm_id, setFarmId] = React.useState<number>();
    const [rowModesModel, setRowModesModel] = React.useState<GridRowModesModel>({});
    const [rowNumber, setRowNumber] = React.useState(1); // To track current color index
    const [plantNumber, setPlantNumber] = React.useState(0); // To track current color index
    const [showAlert, setShowAlert] = React.useState(false);
    const [showSaveAlert, setSaveShowAlert] = React.useState(false);
    const [showPlantAddAlert, setShowPlantAddAlert] = React.useState(false);
    const [date, setDate] = React.useState<Dayjs | null>();
    const [isPending, setIsPending] = React.useState<boolean>();
    const [userId,setUserId] =React.useState<string>();
    const [bpcUser,setBpcUser] = React.useState<User>();
    const [modal, setModal] = React.useState(false);
    const [primarySaveAlert, setPrimarySaveAlert] = React.useState(false);
    const [primaryFailAlert, setPrimaryFailAlert] = React.useState(false);
    const [bpcSaveAlert, setBpcSaveAlert] = React.useState(false);
    const [bpcFailAlert, setBpcFailAlert] = React.useState(false);
    const [targetDates, setTargetDates] = React.useState<string[]>([])
    const coloumn: GridColDef[] = [
        {
            field: 'row_number',
            headerName: 'Row No.',
            type: 'number',
            width: 70,
            align: 'center',
            headerAlign: 'center',
            editable: true,
            sortable: true

        },
        {
            field: 'plant_number',
            headerName: 'Plant No. ',
            type: 'number',
            width: 75,
            align: 'center',
            headerAlign: 'center',
            editable: true,
      sortable: false

        },
        {
            field: 'cane_number',
            headerName: 'Cane No.',
            type: 'number',
            align: 'center',
            headerAlign: 'center',
            width: 80,
            editable: true,
      sortable: false

        },
        {
            field: 'number_of_leaves',
            headerName: 'No. of Leaves',
            type: 'number',
            align: 'center',
            headerAlign: 'center',
            width: 110,
            editable: true,
      sortable: false

        },
        {
            field: 'l1_length',
            headerName: 'Length',
            type: 'number',
            align: 'center',
            headerAlign: 'left',
            width: 70,
            editable: true,
      sortable: false

        },
        {
            field: 'l1_width',
            headerName: 'Width ',
            type: 'number',
            width: 70,
            align: 'center',
            headerAlign: 'left',
            editable: true,
      sortable: false

        },
        {
            field: 'l2_length',
            headerName: 'Length',
            type: 'number',
            align: 'center',
            headerAlign: 'left',
            width: 70,
            editable: true,
      sortable: false

        },
        {
            field: 'l2_width',
            headerName: 'Width ',
            type: 'number',
            width: 70,
            align: 'center',
            headerAlign: 'left',
            editable: true,
      sortable: false

        },
        {
            field: 'l3_length',
            headerName: 'Length',
            type: 'number',
            align: 'center',
            headerAlign: 'left',
            width: 70,
            editable: true,
      sortable: false

        },
        {
            field: 'l3_width',
            headerName: 'Width ',
            type: 'number',
            width: 70,
            align: 'center',
            headerAlign: 'left',
            editable: true,
      sortable: false

        },
        {
            field: 'l4_length',
            headerName: 'Length',
            type: 'number',
            align: 'center',
            headerAlign: 'left',
            width: 70,
            editable: true,
      sortable: false

        },
        {
            field: 'l4_width',
            headerName: 'Width ',
            type: 'number',
            width: 70,
            align: 'center',
            headerAlign: 'left',
            editable: true,
      sortable: false

        },
        {
            field: 'l5_length',
            headerName: 'Length',
            type: 'number',
            align: 'center',
            headerAlign: 'left',
            width: 70,
            editable: true,
      sortable: false

        },
        {
            field: 'l5_width',
            headerName: 'Width ',
            type: 'number',
            width: 70,
            align: 'center',
            headerAlign: 'left',
            editable: true,
      sortable: false

        },
        {
            field: 'cluster_number',
            headerName: 'Cluster No. ',
            type: 'number',
            width: 90,
            align: 'center',
            headerAlign: 'left',
            editable: true,
      sortable: false

        },
        {
            field: 'number_of_berries',
            headerName: 'No. of Berries',
            type: 'number',
            width: 110,
            align: 'center',
            headerAlign: 'left',
            editable: true,
      sortable: false

        },
        {
            field: 'actions',
            type: 'actions',
            headerName: 'Actions',
            width: 170,
            align: 'center',
            headerAlign: 'center',
            cellClassName: 'actions',
      sortable: false
,
            getActions: ({ id }) => {
                const isInEditMode = rowModesModel[id]?.mode === GridRowModes.Edit;
                console.log(id, isInEditMode)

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

    const handleClick = () => {
        const generatedRows = customRows(rowNumber, plantNumber+1);
        setRows((oldRows) => [...oldRows, ...generatedRows]);
        setRowModesModel((oldModel) => ({
            ...oldModel,
            [generatedRows[0].id]: { mode: GridRowModes.View },
        }));
        setPlantNumber((prev) => prev + 1)
        setShowPlantAddAlert(false);
    };

    const handleAddClick = (id: GridRowId) => {
        const index = rows.findIndex(row => row.id === id);
        const newRow = {
            id: randomId(),
            row_number: rows[index]?.row_number,
            plant_number: plantNumber, cane_number: rows[index]?.cane_number + 1, number_of_leaves: null, l1_length: null, l1_width: null, l2_length: null, l2_width: null, l3_length: null, l3_width: null, l4_length: null, l4_width: null, l5_length: null, l5_width: null, cluster_number: rows[index]?.cane_number + 1, number_of_berries: null, backgroundColor: colorCycle[plantNumber % colorCycle.length]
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

    const handlePrimaryData= ()=>{
        setModal(true);
    }
    const coloumnGroupingModel: GridColumnGroupingModel = [
        {
            groupId: 'First Leaf',
            children: [{ field: 'l1_length' }, { field: 'l1_width' }]
        },
        {
            groupId: 'Second Leaf',
            children: [{ field: 'l2_length' }, { field: 'l2_width' }]
        },
        {
            groupId: 'Third Leaf',
            children: [{ field: 'l3_length' }, { field: 'l3_width' }]
        },
        {
            groupId: 'Fourth Leaf',
            children: [{ field: 'l4_length' }, { field: 'l4_width' }]
        },
        {
            groupId: 'Fifth Leaf',
            children: [{ field: 'l5_length' }, { field: 'l5_width' }]
        }
    ]
    useEffect(() => {
        const fetchCropFunc = async () => {
            const res = await fetchCrops();
            const grapeCrops = res?.crop?.filter((crop: Crop) => crop.crop_name === 'Grape');
            console.log(grapeCrops);
            setCropList(grapeCrops);
            const user =await authClient.getUser();
            setUserId(user.data?.id) 
        }
        fetchCropFunc();
    }, [])

    useEffect(() => {
        const fetchOldData = async () => {
            console.log(date, crop_id);
            if (crop_id != undefined && date != undefined) {
                setIsPending(true);
                const crop_type = await fetchCropType(crop_id);
                console.log(crop_type?.data?.crop_type)
                const res = await fetchOldBpcGrape(crop_id, date?.format('DD/MM/YY'));
                let largest_row = 1;
                let largest_plant=0;
                console.log(res);
                const backgroundColorAdded = res?.map((el) => {
                    if (el.row_number > largest_row)
                        largest_row = el.row_number;
                    if (el.plant_number > largest_plant)
                        largest_plant=el.plant_number
                    return { ...el, backgroundColor: colorCycle[el?.row_number % colorCycle.length] }
                })
                setRows(backgroundColorAdded);
                console.log(backgroundColorAdded);
                console.log(largest_row);
                setRowNumber(largest_row);
                setPlantNumber(largest_plant);
                setIsPending(false);
                if(res.length)
                {
                    const assing=await fetchUserFromId(res?.at(0)?.assignee)
                    setBpcUser(assing);
                }
                else
                setBpcUser(undefined);
            }
        }
        fetchOldData();
    }, [crop_id, date]);

    useEffect(() => {
        const fetchBpcDate = async () => {
          console.log(crop_id);
          if (crop_id != undefined ) {
             const res = await fetchBpcGrapeDate(crop_id);
             const date = res.map((item: { bpc_date: string }) => item.bpc_date);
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
                const bpc = rows.map(({ id, backgroundColor, ...rest }) => ({ ...rest, crop_id, farm_id, bpc_date,assignee:userId }));
                const res = await saveBPCGrape(bpc);
                console.log("Saved BPC:", res);
                setBpcSaveAlert(true)
                setTimeout(() => setBpcSaveAlert(false), 5000);
            } else {
                console.log("Error: Please select a crop.");
            }
        } catch (error) {
            console.error("Error saving BPC:", error);
            setBpcFailAlert(true)
                setTimeout(() => setBpcFailAlert(false), 5000);

        } finally {
            setIsPending(false);
            setSaveShowAlert(false);
        }
    };

    const incrementRowNumber = async () => {
        setRowNumber((prev) => (prev + 1));
        setPlantNumber(0);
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
                },
            }}
        >
        <Card>
        <CardHeader
          title="BPC Data"
          subheader="Fill the Bio-Physical Data for the grape crop"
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
            {showPlantAddAlert && <Alert severity="success" action={[<Button color="inherit" size="small" onClick={() => setShowPlantAddAlert(false)}>Decline</Button>, <Button color="inherit" size="small" onClick={handleClick}>Continue</Button>]}>
                Do you want to add for plant {plantNumber+1} ?
            </Alert>}
            <DataGrid
    rows={rows}
    rowHeight={40}
    columnHeaderHeight={30}
    columns={coloumn}
    editMode="row"
    sx={{ paddingTop: "10px", boxShadow: 2, fontWeight: 'bold', height: '90%' }}
    rowModesModel={rowModesModel}
    onRowModesModelChange={handleRowModesModelChange}
    columnGroupingModel={coloumnGroupingModel}
    onRowEditStop={handleRowEditStop}
    processRowUpdate={processRowUpdate}
    showCellVerticalBorder={true}
    showColumnVerticalBorder={true}
    disableColumnMenu
    disableColumnSorting={false}
    disableColumnResize
    slots={{
        toolbar: EditToolbar as GridSlots['toolbar']
    }}
    slotProps={{
        toolbar: {
            setRows,
            setRowModesModel,
            rowNumber,
            setShowAlert,
            setRowNumber,
            plantNumber,
            setPlantNumber,
            setShowPlantAddAlert,
            bpcUser
        },
    }}
    getRowClassName={(params) =>
        params.row.backgroundColor
            ? `color-${params.row.backgroundColor}`
            : ''
    }
/>

            {showSaveAlert && <Alert severity="success" action={[<Button color="inherit" size="small" onClick={() => setSaveShowAlert(false)}>Decline</Button>, <Button color="inherit" size="small" onClick={handleSubmitSave}>Continue</Button>]}>
                Do you want to submit the data?
            </Alert>}
            <Box sx={{ display: 'flex', justifyContent: 'flex-end',gap:2, marginTop: 1, marginBottom: 2 }}>
                <Button onClick={handlePrimaryData} variant="contained">
                    Save Primary Data
                </Button>
                {modal && <RegisterGrape setModal={setModal} setPrimarySaveAlert={setPrimarySaveAlert} setPrimaryFailAlert={setPrimaryFailAlert}/>}

                    <Button onClick={() => setSaveShowAlert(true)} variant="contained">Submit</Button>
                    {isPending && <Loader />}
            </Box>
            {primarySaveAlert&&<Alert color='success'>Primary Data Saved Successfully</Alert>}
            {primaryFailAlert&&<Alert color='error'>Failed to save primary data</Alert>}
            {bpcSaveAlert&&<Alert color='success'>BPC saved succesfully</Alert>}
            {bpcFailAlert&&<Alert color='error'>BPC data failed to save</Alert>}
        </Box>
    );
}

