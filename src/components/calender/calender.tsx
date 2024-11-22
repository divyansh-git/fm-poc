'use client';

import React from "react";
import { Datepicker, DatepickerEvent} from "@meinefinsternis/react-horizontal-date-picker";
import { enUS } from "date-fns/locale";

export default function Calender() {

      const [date, setDate] = React.useState<{
        Value: Date | null;
      }>({
        Value: null,
      });
    
      const handleChange = (d: DatepickerEvent) => {
        const [Value] = d;
        setDate((prev) => ({ ...prev, Value}));
      };
      console.log(date)
    
      return (
        <Datepicker
          onChange={handleChange}
          locale={enUS}
          startValue={date.Value}
          endValue={date.Value}
        />
      );
    };
