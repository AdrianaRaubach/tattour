import { Image, type ImageStyle, type StyleProp } from "react-native";

interface BrushStrokeProps {
  // O arquivo original afina da esquerda (fino) para a direita (grosso); flip inverte o sentido.
  flip?: boolean;
  style?: StyleProp<ImageStyle>;
}

export function BrushStroke({ flip, style }: BrushStrokeProps) {
  return (
    <Image
      source={require("../../assets/images/brush-stroke.png")}
      resizeMode="stretch"
      style={[{ width: "100%", height: 4 }, flip && { transform: [{ scaleX: -1 }] }, style]}
    />
  );
}
