import { GridColDef } from "@mui/x-data-grid"
export const coloumnFetch=(crop_type: string): GridColDef[]=>
{
    if(crop_type=='ST')
    {
       return [
            {
              field: 'row_number',
              headerName: 'Row No.',
              type: 'number',
              width:100,
              align: 'center',
              headerAlign: 'center',
              editable: true,
            },
            {
              field: 'number_of_nodes',
              headerName: 'No. of Nodes',
              type: 'number',
              width: 110,
              align: 'center',
              headerAlign: 'center',
              editable: true,
            },
            {
              field: 'number_of_leaves',
              headerName: 'No. of Leaves',
              type: 'number',
              align: 'center',
              headerAlign: 'center',
              width: 120,
              editable: true,
            },
            {
              field: 'number_of_flowers',
              headerName: 'No. of Flowers',
              type: 'number',
              align: 'center',
              headerAlign: 'center',
              width: 120,
              editable: true,
            },
            {
              field: 'number_of_fruits',
              headerName: 'No. of Fruits',
              type: 'number',
              align: 'center',
              headerAlign: 'left',
              width: 105,
              editable: true,
            },
            {
              field: 'plant_height',
              headerName: 'Plant Height',
              type: 'number',
              width: 115,
              align: 'center',
              headerAlign: 'left',
              editable: true,
            },
            {
              field: 'plant_width',
              headerName: 'Plant Width',
              type: 'number',
              align: 'center',
              headerAlign: 'center',
              width: 105,
              editable: true,
            }
        ]
    }
    else if(crop_type=='LT')
    {
        return[
            {
              field: 'number_of_leaves',
              headerName: 'No. of Leaves',
              type: 'number',
              align: 'center',
              headerAlign: 'center',
              width: 120,
              editable: true,
            },
            {
              field: 'number_of_flowers',
              headerName: 'No. of Flowers',
              type: 'number',
              align: 'center',
              headerAlign: 'center',
              width: 120,
              editable: true,
            },
            {
              field: 'number_of_fruits',
              headerName: 'No. of Fruits',
              type: 'number',
              align: 'center',
              headerAlign: 'left',
              width: 105,
              editable: true,
            },
            {
              field: 'plant_height',
              headerName: 'Plant Height',
              type: 'number',
              width: 115,
              align: 'center',
              headerAlign: 'left',
              editable: true,
            },
            {
              field: 'plant_width',
              headerName: 'Plant Width',
              type: 'number',
              align: 'center',
              headerAlign: 'center',
              width: 105,
              editable: true,
            }]
    }
    else
            {
                return[
                    {
                      field: 'number_of_flowers',
                      headerName: 'No. of Flowers',
                      type: 'number',
                      align: 'center',
                      headerAlign: 'center',
                      width: 120,
                      editable: true,
                    },
                    {
                      field: 'number_of_fruits',
                      headerName: 'No. of Fruits',
                      type: 'number',
                      align: 'center',
                      headerAlign: 'left',
                      width: 105,
                      editable: true,
                    },
                    {
                      field: 'plant_height',
                      headerName: 'Plant Height',
                      type: 'number',
                      width: 115,
                      align: 'center',
                      headerAlign: 'left',
                      editable: true,
                    },
                    {
                      field: 'plant_width',
                      headerName: 'Plant Width',
                      type: 'number',
                      align: 'center',
                      headerAlign: 'center',
                      width: 105,
                      editable: true,
                    }]
    }
}