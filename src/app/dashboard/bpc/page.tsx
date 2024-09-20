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
import Select, { SelectChangeEvent } from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import { fetchCrops } from '@/lib/apifetch/cropFetch';
import { Crop } from '@/types/crop';
import { Farm } from '@/types/farm';
import { saveBPC } from '@/lib/apifetch/bpc';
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
} from '@mui/x-data-grid';
import {
  randomCreatedDate,
  randomTraderName,
  randomId,
  randomArrayItem,
} from '@mui/x-data-grid-generator';

// const roles = ['Market', 'Finance', 'Development'];
const row_number = ['1', '2', '3', '4'];
const number_of_nodes = ['12', '23', '34', '42'];
const number_of_flowers = ['23', '13', '32', '21'];
const number_of_leaves = ['13', '223', '123', '432'];
const number_of_fruits = ['13', '23', '2', '43'];
const plantWidth = ['21', '231', '34', '55'];
const plantHeight = ['21', '231', '34', '55'];
// const randomRole = () => {
//   return randomArrayItem(roles);
// };

const initialRows: GridRowsProp = [
  {
    id: randomId(),
    row_number: randomArrayItem(row_number),
    number_of_nodes: randomArrayItem(number_of_nodes),
    number_of_flowers: randomArrayItem(number_of_flowers),
    number_of_leaves: randomArrayItem(number_of_leaves),
    number_of_fruits: randomArrayItem(number_of_fruits),
    plant_width: randomArrayItem(plantWidth),
    plant_height: randomArrayItem(plantHeight)
  },
  {
    id: randomId(),
    row_number: randomArrayItem(row_number),
    number_of_nodes: randomArrayItem(number_of_nodes),
    number_of_flowers: randomArrayItem(number_of_flowers),
    number_of_leaves: randomArrayItem(number_of_leaves),
    number_of_fruits: randomArrayItem(number_of_fruits),
    plant_width: randomArrayItem(plantWidth),
    plant_height: randomArrayItem(plantHeight)
  },
  {
    id: randomId(),
    row_number: randomArrayItem(row_number),
    number_of_nodes: randomArrayItem(number_of_nodes),
    number_of_flowers: randomArrayItem(number_of_flowers),
    number_of_leaves: randomArrayItem(number_of_leaves),
    number_of_fruits: randomArrayItem(number_of_fruits),
    plant_width: randomArrayItem(plantWidth),
    plant_height: randomArrayItem(plantHeight)
  },
  {
    id: randomId(),
    row_number: randomArrayItem(row_number),
    number_of_nodes: randomArrayItem(number_of_nodes),
    number_of_flowers: randomArrayItem(number_of_flowers),
    number_of_leaves: randomArrayItem(number_of_leaves),
    number_of_fruits: randomArrayItem(number_of_fruits),
    plant_width: randomArrayItem(plantWidth),
    plant_height: randomArrayItem(plantHeight)
  },
  {
    id: randomId(),
    row_number: randomArrayItem(row_number),
    number_of_nodes: randomArrayItem(number_of_nodes),
    number_of_flowers: randomArrayItem(number_of_flowers),
    number_of_leaves: randomArrayItem(number_of_leaves),
    number_of_fruits: randomArrayItem(number_of_fruits),
    plant_width: randomArrayItem(plantWidth),
    plant_height: randomArrayItem(plantHeight)
  },
  {
    id: randomId(),
    row_number: randomArrayItem(row_number),
    number_of_nodes: randomArrayItem(number_of_nodes),
    number_of_flowers: randomArrayItem(number_of_flowers),
    number_of_leaves: randomArrayItem(number_of_leaves),
    number_of_fruits: randomArrayItem(number_of_fruits),
    plant_width: randomArrayItem(plantWidth),
    plant_height: randomArrayItem(plantHeight)
  },
  {
    id: randomId(),
    row_number: randomArrayItem(row_number),
    number_of_nodes: randomArrayItem(number_of_nodes),
    number_of_flowers: randomArrayItem(number_of_flowers),
    number_of_leaves: randomArrayItem(number_of_leaves),
    number_of_fruits: randomArrayItem(number_of_fruits),
    plant_width: randomArrayItem(plantWidth),
    plant_height: randomArrayItem(plantHeight)
  },
  {
    id: randomId(),
    row_number: randomArrayItem(row_number),
    number_of_nodes: randomArrayItem(number_of_nodes),
    number_of_flowers: randomArrayItem(number_of_flowers),
    number_of_leaves: randomArrayItem(number_of_leaves),
    number_of_fruits: randomArrayItem(number_of_fruits),
    plant_width: randomArrayItem(plantWidth),
    plant_height: randomArrayItem(plantHeight)
  },
  {
    id: randomId(),
    row_number: randomArrayItem(row_number),
    number_of_nodes: randomArrayItem(number_of_nodes),
    number_of_flowers: randomArrayItem(number_of_flowers),
    number_of_leaves: randomArrayItem(number_of_leaves),
    number_of_fruits: randomArrayItem(number_of_fruits),
    plant_width: randomArrayItem(plantWidth),
    plant_height: randomArrayItem(plantHeight)
  },
];

interface EditToolbarProps {
  setRows: (newRows: (oldRows: GridRowsProp) => GridRowsProp) => void;
  setRowModesModel: (
    newModel: (oldModel: GridRowModesModel) => GridRowModesModel,
  ) => void;
}


function EditToolbar(props: EditToolbarProps) {
  const { setRows, setRowModesModel } = props;

  const handleClick = () => {
    const id = randomId();
    setRows((oldRows) => [...oldRows, { id, row_number: '', number_of_nodes: '', number_of_flowers: '', number_of_leaves: '', number_of_fruits: '', plant_width: '', plant_height: '' }]);
    setRowModesModel((oldModel) => ({
      ...oldModel,
      [id]: { mode: GridRowModes.Edit, fieldToFocus: 'row_number' },
    }));
  };
  return (
    <GridToolbarContainer>
      <Button color="primary" startIcon={<AddIcon />} onClick={handleClick}>
        Add record
      </Button>
    </GridToolbarContainer>
  );
}

export default function FullFeaturedCrudGrid() {
  const [rows, setRows] = React.useState(initialRows);
  const [cropList, setCropList] = React.useState<Crop[]>([])
  const [crop, setCrop] = React.useState<number>();
  const [farm, setFarm] = React.useState<number>();
  const [rowModesModel, setRowModesModel] = React.useState<GridRowModesModel>({});

  const handleAddClick = (id: GridRowId) => {
    const index = rows.findIndex(row => row.id === id);
    const newRow = {
      id: randomId(),
      row_number: rows[index]?.row_number,
      number_of_nodes: '',
      number_of_flowers: '',
      number_of_leaves: '',
      number_of_fruits: '',
      plant_width: '',
      plant_height: ''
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
    setRowModesModel({ ...rowModesModel, [id]: { mode: GridRowModes.Edit } });
  };

  const handleSaveClick = (id: GridRowId) => () => {
    setRowModesModel({ ...rowModesModel, [id]: { mode: GridRowModes.View } });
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
    const updatedRow = { ...newRow, isNew: false };
    setRows(rows.map((row) => (row.id === newRow.id ? updatedRow : row)));
    return updatedRow;
  };

  const handleRowModesModelChange = (newRowModesModel: GridRowModesModel) => {
    setRowModesModel(newRowModesModel);
  };

  useEffect(() => {
    const fetchCropFunc = async () => {
      const res = await fetchCrops();
      setCropList(res);
    }
    fetchCropFunc();
  }, [])


  const handleSubmitSave = async () => {

      // for(let i = 0; i<rows.length; i++){
      //         delete rows[i].id;
      //         rows[i].crop_id = crop;
      //         rows[i].farm_id = farm;
      // }
      console.log(rows)
      const bpc= rows.map(({id,...rest})=>
        ({...rest,crop,farm}))

    console.log(bpc);
  };
  
  const columns: GridColDef[] = [
    // { field: 'name', headerName: 'Name', width: 180, editable: true },
    {
      field: 'row_number',
      headerName: 'Row Number',
      type: 'number',
      width: 100,
      align: 'left',
      headerAlign: 'center',
      editable: true,
    },
    {
      field: 'number_of_nodes',
      headerName: 'Number of Nodes',
      type: 'number',
      width: 130,
      headerAlign: 'left',
      editable: true,
    },
    {
      field: 'number_of_leaves',
      headerName: 'Number of Leaves',
      type: 'number',
      headerAlign: 'left',
      width: 130,
      editable: true,
    },
    {
      field: 'number_of_flowers',
      headerName: 'Number of Flowers',
      type: 'number',
      headerAlign: 'left',
      width: 130,
      editable: true,
    },
    {
      field: 'number_of_fruits',
      headerName: 'Number of Fruits',
      type: 'number',
      headerAlign: 'left',
      width: 130,
      editable: true,
    },
    {
      field: 'plant_height',
      headerName: 'Plant Height (cm)',
      type: 'number',
      width: 100,
      headerAlign: 'left',
      editable: true,
    },
    {
      field: 'plant_width',
      headerName: 'Plant Width (cm)',
      type: 'number',
      headerAlign: 'left',
      width: 100,
      editable: true,
      
    },
    {
      field: 'actions',
      type: 'actions',
      headerName: 'Actions',
      width: 100,
      headerAlign: 'left',
      cellClassName: 'actions',
      getActions: ({ id }) => {
        const isInEditMode = rowModesModel[id]?.mode === GridRowModes.Edit;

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
      <FormControl fullWidth>
        <InputLabel id="demo-simple-select-label">Select farm</InputLabel>
        <Select
          label="Select_farm"
          onChange={(event)=>{
            const cropid=event.target.value;
            const farm=cropList.find(el=>el.id==cropid)
            setFarm(farm?.farm_id);
            setCrop(cropid as number)
          }}
        >
          {cropList?.length > 0 ? cropList?.map((el) => (
            <MenuItem key={el.id} value={el.id}>{el.farm_name}</MenuItem>
          )) : <MenuItem disabled>No Farmers Available</MenuItem>}
        </Select>
      </FormControl>

      <DataGrid
        rows={rows}
        columns={columns}
        editMode="row"
        rowModesModel={rowModesModel}
        onRowModesModelChange={handleRowModesModelChange}
        onRowEditStop={handleRowEditStop}
        processRowUpdate={processRowUpdate}
        slots={{
          toolbar: EditToolbar as GridSlots['toolbar'],
        }}
        slotProps={{
          toolbar: { setRows, setRowModesModel },
        }}
      />
      <Button onClick={handleSubmitSave} variant="contained">Submit</Button>
    </Box>
  );
}

