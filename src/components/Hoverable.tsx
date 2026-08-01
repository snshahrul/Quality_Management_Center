import React, { useState } from 'react';
import { Pressable, ViewStyle } from 'react-native';

interface HoverableProps {
  onPress?: () => void;
  children: React.ReactNode;
  style?: ViewStyle | ViewStyle[];
  hoverColor?: string;
  disabled?: boolean;
}

export default function Hoverable({ onPress, children, style, hoverColor = 'rgba(255,255,255,0.06)', disabled }: HoverableProps) {
  const [hovered, setHovered] = useState(false);

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [style, hovered && { backgroundColor: hoverColor }]}
      onHoverIn={() => setHovered(true)}
      onHoverOut={() => setHovered(false)}
      disabled={disabled}
    >
      {children}
    </Pressable>
  );
}
