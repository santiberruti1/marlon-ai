import React from "react";
import { TouchableOpacity, Text, StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AntDesign from "@expo/vector-icons/AntDesign";

import { typography } from "../utils/theme";

type Props = {
  texto?: string;
  onPress: () => void;
};

const BotonVolver: React.FC<Props> = ({ texto, onPress }) => {
  return (
    <TouchableOpacity style={[styles.container]} onPress={() => onPress()}>
      <AntDesign name="arrowleft" size={24} color="black" />
      <Text style={styles.texto}>{texto}</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderRadius: 8,
    paddingLeft: 4,
    paddingRight: 8,
    paddingVertical: 8,
    minHeight: 55,
    maxWidth: 70,
    // position: "absolute",
    //left: 10,
    //zIndex: 1,
  },
  texto: {
    fontFamily: typography.primaryBold,
    color: "white",
  },
});

export default BotonVolver;
