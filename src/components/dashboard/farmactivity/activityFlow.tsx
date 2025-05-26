const activityflow=()=>{
    return {

            'Land Preparation':{
                "subactivity":['Levelling','Ploughing','Harrowing'],
                "Levelling":[{field:"implement",title:"Implements",type:'drop_down',dropdown:['Leveller']},{field:'count',title:'Count',type:'manual'},{field:'machinery_cost',title:'Cost of machinery',type:'manual'},{field:'fuel_electricity_cost',title:'Fuel cost',type:'manual'},{field:'labour_cost',title:'Labour cost',type:'manual'}],
                "Ploughing":[{field:"implement",title:"Implements",type:'drop_down',dropdown:['Plough']},{field:'depth_of_operation',title:'Depth of operation',type:'manual'},{field:'count',title:'Count',type:'manual'},{field:'machinery_cost',title:'Cost of machinery',type:'manual'},{field:'fuel_electricity_cost',title:'Fuel cost',type:'manual'},{field:'labour_cost',title:'Labour cost',type:'manual'}],
                "Harrowing":[{field:"implement",title:"Implements",type:'drop_down',dropdown:['Disc Harrow']},{field:'depth_of_operation',title:'Depth of operation',type:'manual'},{field:'machinery_cost',title:'Cost of machinery',type:'manual'},{field:'fuel_electricity_cost',title:'Fuel cost',type:'manual'},{field:'labour_cost',title:'Labour cost',type:'manual'}]
            },
            'Sowing or Transplanting':{
                "subactivity":['Direct Sowing','Nursery/Transplanting','Seed/Seedling Treatment','Gap filling'],
                "Direct Sowing":[{field:'bed_preparation',title:"Bed preparation",type:'drop_down',dropdown:['Ridges and Rurrows', 'Flat Beds','Raised Beds','Sunken Beds']},{field:'sowing_method',title:"Method of sowing",type:'drop_down',dropdown:['Broadcasting','Dibbling', 'line Sowing']},{field:'labour_cost',title:'Labour cost',type:'manual'},{field:'seed_quantity',title:'Seed quantity',type:'manual'}],
                "Nursery/Transplanting":[{field:'bed_preparation',title:"Bed preparation",type:'drop_down',dropdown:['Ridges and Rurrows', 'Flat Beds','Raised Beds','Sunken Beds']},{field:'seedling_number',title:'Number of seedlings',type:'manual'},{field:'labour_cost',title:'Labour cost',type:'manual'}],
                "Seed/Seedling Treatment":[{field:'chemical_name',title:'Chemical name',type:'manual'},{field:'brand_name',title:'Brand name',type:'manual'},{field:'chemical_quantity',title:'Chemical quantity',type:'manual'},{field:'water_used',title:'Water used',type:'manual'},{field:'labour_cost',title:'Labour cost',type:'manual'},{field:'application_methodology',title:'Methodology',type:'manual'}],
                "Gap filling":[{field:'seedling_number',title:'Number of seedlings',type:'manual'},{field:'labour_cost',title:'Labour cost',type:'manual'}],
},
            'Irrigation':{
                "subactivity":['Flood irrigation','Drip irrigation','Furrow irrigation'],
                "Flood irrigation":[{field:'irrigation_hours',title:"Hours",type:'manual'},{field:'fuel_electricity_cost',title:'Fuel/Electricity cost',type:'manual'},{field:'labour_cost',title:'Labour cost',type:'manual'}],
                "Drip irrigation":[{field:'irrigation_hours',title:"Hours",type:'manual'},{field:'emmiter_numbers',title:'Number of emitters',type:'manual'},{field:'flow_rate',title:'Flow rate of emitters',type:'manual'},{field:'fuel_electricity_cost',title:'Fuel/Electricity cost',type:'manual'},{field:'labour_cost',title:'Labour cost',type:'manual'}],
                "Furrow irrigation":[{field:'irrigation_hours',title:"Hours",type:'manual'},{field:'fuel_electricity_cost',title:'Fuel/Electricity cost',type:'manual'},{field:'labour_cost',title:'Labour cost',type:'manual'}]
            },

            'Weeding':{
                "subactivity":['Manual weeding','Chemical weeding','Mechanical Weeding'],
                "Manual weeding":[{field:'labour_cost',title:'Labour cost',type:'manual'},{field:'material_cost',title:'Material Cost',type:'manual'}],
                "Chemical weeding":[{field:'chemical_name',title:'Chemical name',type:'manual'},{field:'chemical_quantity',title:'Chemical quantity',type:'manual'},{field:'labour_cost',title:'Labour cost',type:'manual'},{field:'method_of_application',title:"Method of application",type:'drop_down',dropdown:['Broadcast','Spot','Spraying']},{field:'sprayer_type',title:"Type of sprayer",type:'drop_down',dropdown:['Hand sprayer', 'Knapsack sprayer', 'Rocker sprayer', 'Bucket sprayer', 'Foot sprayer', 'Power sprayer', 'Battery or ULV sprayer', 'Power sprayer', 'Operated suction trap']},{field:'machinery_cost',title:'Machinery Cost',type:'manual'}],
                "Mechanical Weeding":[{field:'labour_cost',title:'Labour cost',type:'manual'},{field:'method_of_application',title:"Method of application",type:'drop_down',dropdown:['Broadcast','Spot','Spraying']},{field:'equipment',title:"Equipment",type:'drop_down',dropdown:['Rotavator', 'Cultivator']},{field:'machinery_cost',title:'Machinery Cost',type:'manual'},{field:'text_data',title:'Write your comment',type:'manual'}],
            },

            'Training & Pruning':{
                "Training & Pruning":[{field:'labour_cost',title:'Labour cost',type:'manual'},{field:'machinery_cost',title:'Machinery Cost',type:'manual'},{field:'type_of_pruning',title:"Type of pruning",type:'drop_down',dropdown:['Subscene Pruning', 'Fail Cane Pruning', 'Topping ( Apex Pruning )', 'Cluster Thinning', 'Berry Thinning', 'Leaf Pruning']},{field:'text_data',title:'Write your comment',type:'manual'}]
            },

            'Staking':{
                "Staking":[{field:'labour_cost',title:'Labour cost',type:'manual'},{field:'machinery_cost',title:'Machinery Cost',type:'manual'}]
            },

            'Earthing up':{
                "Earthing up":[{field:'labour_cost',title:'Labour cost',type:'manual'},{field:'machinery_cost',title:'Machinery Cost',type:'manual'},{field:'equipment',title:"Equipment",type:'drop_down',dropdown:['Reverse-Forward Rotavator','Reverse-Forward Rotavator', 'Ridger']},{field:'text_data',title:'Write your comment',type:'manual'}]
            },
'Plant Protection':{
                "subactivity":['Insecticide','Fungicide','Bacteriocide','Biologicals','Water Soluble Fertilizer ( Foliar Fertilizer)','PGR','Biostimulant','Micronutrients','Organic Solution','Others'],
                "Insecticide":[{field:'chemical_name',title:'Chemical name',type:'manual'},{field:'chemical_quantity',title:'Chemical quantity',type:'manual'},{field:'labour_cost',title:'Labour cost',type:'manual'},{field:'method_of_application',title:"Method of application",type:'drop_down',dropdown:['Broadcast','Spot','Blanket','Dipping','Spraying Drip','Drenching']},{field:'sprayer_type',title:"Type of sprayer",type:'drop_down',dropdown:['Hand sprayer', 'Knapsack sprayer', 'Portable Power Sprayer', 'Rocker sprayer', 'Bucket sprayer', 'Foot sprayer', 'Power sprayer', 'Battery or ULV sprayer', 'HTP Sprayers', 'Operated suction trap','Orchard Sprayers']},{field:'machinery_cost',title:'Machinery Cost',type:'manual'}],

                "Fungicide":[{field:'chemical_name',title:'Chemical name',type:'manual'},{field:'chemical_quantity',title:'Chemical quantity',type:'manual'},{field:'labour_cost',title:'Labour cost',type:'manual'},{field:'method_of_application',title:"Method of application",type:'drop_down',dropdown:['Broadcast','Spot','Blanket','Dipping','Spraying Drip','Drenching']},{field:'sprayer_type',title:"Type of sprayer",type:'drop_down',dropdown:['Hand sprayer', 'Knapsack sprayer', 'Portable Power Sprayer', 'Rocker sprayer', 'Bucket sprayer', 'Foot sprayer', 'Power sprayer', 'Battery or ULV sprayer', 'HTP Sprayers', 'Operated suction trap','Orchard Sprayers']},{field:'machinery_cost',title:'Machinery Cost',type:'manual'}],

                "Bacteriocide":[{field:'chemical_name',title:'Chemical name',type:'manual'},{field:'chemical_quantity',title:'Chemical quantity',type:'manual'},{field:'labour_cost',title:'Labour cost',type:'manual'},{field:'method_of_application',title:"Method of application",type:'drop_down',dropdown:['Broadcast','Spot','Blanket','Dipping','Spraying Drip','Drenching']},{field:'sprayer_type',title:"Type of sprayer",type:'drop_down',dropdown:['Hand sprayer', 'Knapsack sprayer', 'Portable Power Sprayer', 'Rocker sprayer', 'Bucket sprayer', 'Foot sprayer', 'Power sprayer', 'Battery or ULV sprayer', 'HTP Sprayers', 'Operated suction trap','Orchard Sprayers']},{field:'machinery_cost',title:'Machinery Cost',type:'manual'}],

                "Biologicals":[{field:'chemical_name',title:'Chemical name',type:'manual'},{field:'chemical_quantity',title:'Chemical quantity',type:'manual'},{field:'labour_cost',title:'Labour cost',type:'manual'},{field:'method_of_application',title:"Method of application",type:'drop_down',dropdown:['Broadcast','Spot','Blanket','Dipping','Spraying Drip','Drenching']},{field:'sprayer_type',title:"Type of sprayer",type:'drop_down',dropdown:['Hand sprayer', 'Knapsack sprayer', 'Portable Power Sprayer', 'Rocker sprayer', 'Bucket sprayer', 'Foot sprayer', 'Power sprayer', 'Battery or ULV sprayer', 'HTP Sprayers', 'Operated suction trap','Orchard Sprayers']},{field:'machinery_cost',title:'Machinery Cost',type:'manual'}],

                "Water Soluble Fertilizer ( Foliar Fertilizer)":[{field:'chemical_name',title:'Chemical name',type:'manual'},{field:'chemical_quantity',title:'Chemical quantity',type:'manual'},{field:'labour_cost',title:'Labour cost',type:'manual'},{field:'method_of_application',title:"Method of application",type:'drop_down',dropdown:['Broadcast','Spot','Blanket','Dipping','Spraying Drip','Drenching']},{field:'sprayer_type',title:"Type of sprayer",type:'drop_down',dropdown:['Hand sprayer', 'Knapsack sprayer', 'Portable Power Sprayer', 'Rocker sprayer', 'Bucket sprayer', 'Foot sprayer', 'Power sprayer', 'Battery or ULV sprayer', 'HTP Sprayers', 'Operated suction trap','Orchard Sprayers']},{field:'machinery_cost',title:'Machinery Cost',type:'manual'}],
                
                "PGR":[{field:'chemical_name',title:'Chemical name',type:'manual'},{field:'chemical_quantity',title:'Chemical quantity',type:'manual'},{field:'labour_cost',title:'Labour cost',type:'manual'},{field:'method_of_application',title:"Method of application",type:'drop_down',dropdown:['Broadcast','Spot','Blanket','Dipping','Spraying Drip','Drenching']},{field:'sprayer_type',title:"Type of sprayer",type:'drop_down',dropdown:['Hand sprayer', 'Knapsack sprayer', 'Portable Power Sprayer', 'Rocker sprayer', 'Bucket sprayer', 'Foot sprayer', 'Power sprayer', 'Battery or ULV sprayer', 'HTP Sprayers', 'Operated suction trap','Orchard Sprayers']},{field:'machinery_cost',title:'Machinery Cost',type:'manual'}],

                "Biostimulant":[{field:'chemical_name',title:'Chemical name',type:'manual'},{field:'chemical_quantity',title:'Chemical quantity',type:'manual'},{field:'labour_cost',title:'Labour cost',type:'manual'},{field:'method_of_application',title:"Method of application",type:'drop_down',dropdown:['Broadcast','Spot','Blanket','Dipping','Spraying Drip','Drenching']},{field:'sprayer_type',title:"Type of sprayer",type:'drop_down',dropdown:['Hand sprayer', 'Knapsack sprayer', 'Portable Power Sprayer', 'Rocker sprayer', 'Bucket sprayer', 'Foot sprayer', 'Power sprayer', 'Battery or ULV sprayer', 'HTP Sprayers', 'Operated suction trap','Orchard Sprayers']},{field:'machinery_cost',title:'Machinery Cost',type:'manual'}],

                "Micronutrients":[{field:'chemical_name',title:'Chemical name',type:'manual'},{field:'chemical_quantity',title:'Chemical quantity',type:'manual'},{field:'labour_cost',title:'Labour cost',type:'manual'},{field:'method_of_application',title:"Method of application",type:'drop_down',dropdown:['Broadcast','Spot','Blanket','Dipping','Spraying Drip','Drenching']},{field:'sprayer_type',title:"Type of sprayer",type:'drop_down',dropdown:['Hand sprayer', 'Knapsack sprayer', 'Portable Power Sprayer', 'Rocker sprayer', 'Bucket sprayer', 'Foot sprayer', 'Power sprayer', 'Battery or ULV sprayer', 'HTP Sprayers', 'Operated suction trap','Orchard Sprayers']},{field:'machinery_cost',title:'Machinery Cost',type:'manual'}],

                "Organic Solution":[{field:'chemical_name',title:'Chemical name',type:'manual'},{field:'chemical_quantity',title:'Chemical quantity',type:'manual'},{field:'labour_cost',title:'Labour cost',type:'manual'},{field:'method_of_application',title:"Method of application",type:'drop_down',dropdown:['Broadcast','Spot','Blanket','Dipping','Spraying Drip','Drenching']},{field:'sprayer_type',title:"Type of sprayer",type:'drop_down',dropdown:['Hand sprayer', 'Knapsack sprayer', 'Portable Power Sprayer', 'Rocker sprayer', 'Bucket sprayer', 'Foot sprayer', 'Power sprayer', 'Battery or ULV sprayer', 'HTP Sprayers', 'Operated suction trap','Orchard Sprayers']},{field:'machinery_cost',title:'Machinery Cost',type:'manual'}],
                
                "Others":[{field:'chemical_name',title:'Chemical name',type:'manual'},{field:'chemical_quantity',title:'Chemical quantity',type:'manual'},{field:'labour_cost',title:'Labour cost',type:'manual'},{field:'method_of_application',title:"Method of application",type:'drop_down',dropdown:['Broadcast','Spot','Blanket','Dipping','Spraying Drip','Drenching']},{field:'sprayer_type',title:"Type of sprayer",type:'drop_down',dropdown:['Hand sprayer', 'Knapsack sprayer', 'Portable Power Sprayer', 'Rocker sprayer', 'Bucket sprayer', 'Foot sprayer', 'Power sprayer', 'Battery or ULV sprayer', 'HTP Sprayers', 'Operated suction trap','Orchard Sprayers']},{field:'machinery_cost',title:'Machinery Cost',type:'manual'}]
            },
'Nutrient Management':{
                "subactivity":['Manuring','Basal dose','Fertilizer application','Growth Regulator','Micronutrients','Others'],

                "Manuring":[{field:'manuring_type',title:"Type of manuring",type:'drop_down',dropdown:['FYM', 'Vermicompost', 'Cow dung', 'Green manuring', 'Green leaf manuring']},{field:'quantity',title:'Quantity',type:'manual'},{field:'labour_cost',title:'Labour cost',type:'manual'},{field:'machinery_cost',title:'Machinery Cost',type:'manual'}],

                "Basal dose":[{field:'fertiliser_type',title:"Type of fertiliser",type:'manual'},{field:'quantity',title:'Quantity',type:'manual'},{field:'labour_cost',title:'Labour cost',type:'manual'},{field:'machinery_cost',title:'Machinery Cost',type:'manual'}],

                "Fertilizer application":[{field:'chemical_name',title:"Fertiliser name",type:'manual'},{field:'quantity',title:'Quantity',type:'manual'},{field:'labour_cost',title:'Labour cost',type:'manual'},{field:'water_used',title:'Water used',type:'manual'},{field:'method_of_application',title:"Method of application",type:'drop_down',dropdown:['Broadcast','Spot','Blanket','Water Soluble','Spraying', 'Drip', 'Drenching']},{field:'sprayer_type',title:"Type of sprayer",type:'drop_down',dropdown:['Hand sprayer', 'Knapsack sprayer', 'Rocker sprayer', 'Bucket sprayer', 'Foot sprayer', 'Power sprayer', 'Battery or ULV sprayer', 'Power sprayer', 'Operated suction trap']},{field:'machinery_cost',title:'Machinery Cost',type:'manual'}],
                
                "Growth Regulator":[{field:'growth_regulator',title:"Growth regulator",type:'manual'},{field:'quantity',title:'Quantity',type:'manual'},{field:'labour_cost',title:'Labour cost',type:'manual'},{field:'water_used',title:'Water used',type:'manual'},{field:'method_of_application',title:"Method of application",type:'drop_down',dropdown:['Broadcast','Spot','Blanket','Water Soluble','Spraying', 'Drip', 'Drenching']},{field:'sprayer_type',title:"Type of sprayer",type:'drop_down',dropdown:['Hand sprayer', 'Knapsack sprayer', 'Rocker sprayer', 'Bucket sprayer', 'Foot sprayer', 'Power sprayer', 'Battery or ULV sprayer', 'Power sprayer', 'Operated suction trap','Boom Sprayer', 'Duster', 'Electrostatic Sprayer']},{field:'machinery_cost',title:'Machinery Cost',type:'manual'}],
            
                "Micronutrients":[{field:'chemical_name',title:"Fertiliser name",type:'manual'},{field:'quantity',title:'Quantity',type:'manual'},{field:'labour_cost',title:'Labour cost',type:'manual'},{field:'water_used',title:'Water used',type:'manual'},{field:'method_of_application',title:"Method of application",type:'drop_down',dropdown:['Broadcast','Spot','Blanket','Water Soluble','Spraying', 'Drip', 'Drenching']},{field:'sprayer_type',title:"Type of sprayer",type:'drop_down',dropdown:['Hand sprayer', 'Knapsack sprayer', 'Rocker sprayer', 'Bucket sprayer', 'Foot sprayer', 'Power sprayer', 'Battery or ULV sprayer', 'Power sprayer', 'Operated suction trap','Boom Sprayer', 'Duster', 'Electrostatic Sprayer']},{field:'machinery_cost',title:'Machinery Cost',type:'manual'}],

                "Others":[{field:'nutrient',title:"Nutrient",type:'manual'},{field:'quantity',title:'Quantity',type:'manual'},{field:'labour_cost',title:'Labour cost',type:'manual'},{field:'water_used',title:'Water used',type:'manual'},{field:'method_of_application',title:"Method of application",type:'drop_down',dropdown:['Broadcast','Spot','Blanket','Water Soluble','Spraying', 'Drip', 'Drenching']},{field:'sprayer_type',title:"Type of sprayer",type:'drop_down',dropdown:['Hand sprayer', 'Knapsack sprayer', 'Rocker sprayer', 'Bucket sprayer', 'Foot sprayer', 'Power sprayer', 'Battery or ULV sprayer', 'Power sprayer', 'Operated suction trap','Boom Sprayer', 'Duster', 'Electrostatic Sprayer']},{field:'machinery_cost',title:'Machinery Cost',type:'manual'}],
            },

            'Harvesting':{
                "subactivity":['Manual Picking','Mechanical Picking'],
                "Manual Picking":[{field:'labour_cost',title:'Labour cost',type:'manual'},{field:'accessories_cost',title:'Accessories Cost',type:'manual'},{field:'quantity',title:'Quantity',type:'manual'}],
                "Mechanical Picking":[{field:'labour_cost',title:'Labour cost',type:'manual'},{field:'machinery_cost',title:'Machinery Cost',type:'manual'},{field:'fuel_electricity_cost',title:'Fuel cost',type:'manual'},{field:'accessories_cost',title:'Accessories Cost',type:'manual'},{field:'quantity_harvested',title:'Quantity',type:'manual'}]
            },

            'Post Harvest':{
                "subactivity":['Sorting','Grading','Drying','Storage'],
                "Sorting":[{field:'labour_cost',title:'Labour cost',type:'manual'},{field:'machinery_cost',title:'Machinery Cost',type:'manual'},{field:'fuel_electricity_cost',title:'Fuel/Electricity cost',type:'manual'},{field:'accessories_cost',title:'Accessories Cost',type:'manual'}],
                "Grading":[{field:'labour_cost',title:'Labour cost',type:'manual'},{field:'machinery_cost',title:'Machinery Cost',type:'manual'},{field:'fuel_electricity_cost',title:'Fuel/Electricity cost',type:'manual'},{field:'accessories_cost',title:'Accessories Cost',type:'manual'}],
                "Drying":[{field:'labour_cost',title:'Labour cost',type:'manual'},{field:'machinery_cost',title:'Machinery Cost',type:'manual'},{field:'fuel_electricity_cost',title:'Fuel/Electricity cost',type:'manual'},{field:'accessories_cost',title:'Accessories Cost',type:'manual'}],
                "Storage":[{field:'labour_cost',title:'Labour cost',type:'manual'},{field:'storage_cost',title:'Storage Cost',type:'manual'}]
            },
            'Crop incidents':{
                "Crop incidents":[{field:'text_data',title:'Write Crop damage/loss',type:'manual'}]
            },

        }
}
export default activityflow;
