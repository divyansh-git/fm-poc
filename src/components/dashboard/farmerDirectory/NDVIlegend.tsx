"use client";
import React from "react";


function NdviLegend() {
  // Generate 15 NDVI classes with color transitions from red to green
  const generateNDVIClasses = () => {
    const classes = [];
    for (let i = 0; i < 15; i++) {
      const value = i / 14; // Normalize to 0-1 range

      // Calculate RGB values for smooth transition from red to green
      const red = Math.round(255 * (1 - value));
      const green = Math.round(255 * value);
      const blue = 0;

      const groupNumber = Math.floor(i / 3) + 1; // Groups of 3

      classes.push({
        value: value.toFixed(3),
        color: `rgb(${red}, ${green}, ${blue})`,
        label: `${value.toFixed(3)} - ${((i + 1) / 14).toFixed(3)}`,
        group: groupNumber,
        classIndex: i + 1,
      });
    }
    return classes;
  };

  const ndviClasses = generateNDVIClasses();

  // Group classes by group number
  const groupedClasses:any = {};
  ndviClasses.forEach((ndviClass) => {
    if (!groupedClasses[ndviClass.group]) {
      groupedClasses[ndviClass.group] = [];
    }
    groupedClasses[ndviClass.group].push(ndviClass);
  });

  return (
    <div className="p-4 bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto bg-white rounded-lg shadow-lg p-4">
        <h2 className="text-xl font-bold text-gray-800 mb-3 text-center">
          NDVI Legend
        </h2>

        <div className="mb-4 text-sm text-gray-600 text-center">
          Normalized Difference Vegetation Index
        </div>

        <div className="flex justify-center gap-2 overflow-x-auto">
          {Object.entries(groupedClasses).map(([groupNum, classes]:any) => (
            <div
              key={groupNum}
              className="border border-gray-200 rounded-lg p-2 flex-shrink-0 min-w-0"
            >
              <h3 className="text-xs font-semibold text-gray-700 mb-1 text-center">
                Group {groupNum}
              </h3>

              <div className="flex gap-0.5">
                {classes.map((ndviClass:any, index:any) => (
                  <div
                    key={index}
                    className="flex flex-col items-center p-1 border border-gray-300 rounded bg-gray-50 w-[60px]"
                  >
                    <div
                      className="w-10 h-4 rounded border border-gray-400 mb-1"
                      style={{ backgroundColor: ndviClass.color }}
                    ></div>

                    <div className="text-[10px] font-medium text-gray-700 mb-0.5">
                      C{ndviClass.classIndex}
                    </div>

                    <div className="text-[9px] text-gray-600 font-mono">
                      {ndviClass.value}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 pt-3 border-t border-gray-200">
          <div className="flex justify-between text-xs text-gray-500">
            <span className="flex items-center">
              <div className="w-3 h-3 bg-red-500 rounded mr-1"></div>
              No Vegetation (0.0)
            </span>
            <span className="flex items-center">
              <div className="w-3 h-3 bg-green-500 rounded mr-1"></div>
              Dense Vegetation (1.0)
            </span>
          </div>
        </div>

        <div className="mt-3 text-xs text-gray-500 text-center">
          Higher NDVI values indicate healthier, denser vegetation
        </div>
      </div>
    </div>
  );
}

export default NdviLegend;