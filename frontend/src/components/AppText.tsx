import { forwardRef } from "react";
import {
    StyleSheet,
    Text as RNText,
    TextInput as RNTextInput,
    type StyleProp,
    type TextInputProps,
    type TextProps,
    type TextStyle,
} from "react-native";
import { FontFamily } from "@/constants/theme";

function familyFor(fontWeight: TextStyle["fontWeight"]): string {
    switch (String(fontWeight ?? "400")) {
        case "100":
        case "200":
        case "300":
            return FontFamily.light;
        case "500":
            return FontFamily.medium;
        case "600":
            return FontFamily.semiBold;
        case "700":
        case "800":
        case "900":
        case "bold":
            return FontFamily.bold;
        default:
            return FontFamily.regular;
    }
}

function withFont(style: StyleProp<TextStyle>): StyleProp<TextStyle> {
    const { fontWeight, fontFamily, ...rest } = StyleSheet.flatten(style) ?? {};
    return { ...rest, fontFamily: fontFamily ?? familyFor(fontWeight) };
}

export const Text = forwardRef<RNText, TextProps>(({ style, ...props }, ref) => (
    <RNText ref={ref} style={withFont(style)} {...props} />
));
Text.displayName = "Text";

export const TextInput = forwardRef<RNTextInput, TextInputProps>(({ style, ...props }, ref) => (
    <RNTextInput ref={ref} style={withFont(style)} {...props} />
));
TextInput.displayName = "TextInput";
