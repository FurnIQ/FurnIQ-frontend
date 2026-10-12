// components/estimator/LabourInput.tsx
import React from "react";
import NumberField from "../NumberField";

type LabourInputProps = {
  value: number | null;
  onChange: (value: number | null) => void;
};

// Body of the Labour accordion card. Controlled: the screen owns the value.
// Maps straight to labourCost in POST /estimate.
export default function LabourInput({ value, onChange }: LabourInputProps) {
  return (
    <NumberField
      label="Flat rate (₦)"
      value={value}
      onChange={onChange}
      placeholder="0"
      variant="large"
    />
  );
}
