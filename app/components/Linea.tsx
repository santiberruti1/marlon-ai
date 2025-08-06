import React from "react";
import { View, Text, StyleSheet } from "react-native";

type Props = {
  texto?: string;
};

const Linea: React.FC<Props> = ({ texto }) => {
  return (
    <View style={styles.container}>
      {texto ? (
        <>
          <View style={styles.line} />
          <Text style={styles.text}>{texto}</Text>
          <View style={styles.line} />
        </>
      ) : (
        <View style={styles.line} />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 16,
  },
  line: {
    flex: 1,
    height: 1,
    backgroundColor: "#858585",
  },
  text: {
    marginHorizontal: 8,
    fontSize: 16,
    color: "#858585",
  },
});

export default Linea;
