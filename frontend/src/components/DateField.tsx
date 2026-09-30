import { useState, useCallback } from "react";
import { Pressable } from "react-native";
import { DatePickerModal } from "react-native-paper-dates";
import { InputItem } from "@/components/InputItem";

type DateFieldProps = {
  icon?: string;
  placeholder?: string;
  value?: Date;
  onChange: (date: Date) => void;
};

export function DateField({ icon, placeholder, value, onChange }: DateFieldProps) {
  const [visible, setVisible] = useState(false);

  const onDismiss = useCallback(() => setVisible(false), []);
  const onConfirm = useCallback(
    ({ date }: { date: Date | undefined }) => {
      setVisible(false);
      if (date) onChange(date);
    },
    [onChange]
  );

  return (
    <>
      <Pressable style={{ flex: 1 }} onPress={() => setVisible(true)}>
        <InputItem
          icon={icon}
          placeholder={placeholder}
          value={value ? value.toLocaleDateString("pt-BR") : ""}
          editable={false}
          pointerEvents="none"
        />
      </Pressable>
      <DatePickerModal locale="pt" mode="single" visible={visible} date={value} onDismiss={onDismiss} onConfirm={onConfirm} />
    </>
  );
}
