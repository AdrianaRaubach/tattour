import { useState, useCallback } from "react";
import { Pressable } from "react-native";
import { TimePickerModal } from "react-native-paper-dates";
import { InputItem } from "@/components/InputItem";

type TimeFieldProps = {
  icon?: string;
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
};

export function TimeField({ icon, placeholder, value, onChange }: TimeFieldProps) {
  const [visible, setVisible] = useState(false);

  const onDismiss = useCallback(() => setVisible(false), []);
  const onConfirm = useCallback(
    ({ hours, minutes }: { hours: number; minutes: number }) => {
      setVisible(false);
      onChange(`${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`);
    },
    [onChange]
  );

  return (
    <>
      <Pressable style={{ flex: 1 }} onPress={() => setVisible(true)}>
        <InputItem icon={icon} placeholder={placeholder} value={value} editable={false} pointerEvents="none" />
      </Pressable>
      <TimePickerModal visible={visible} onDismiss={onDismiss} onConfirm={onConfirm} hours={9} minutes={0} />
    </>
  );
}
