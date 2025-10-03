import React, { useContext } from "react";
import { View, Text, StyleSheet, Switch, Platform } from "react-native";
import { Picker } from "@react-native-picker/picker";
import { SettingsContext } from "../context/SettingsContext";

const SettingsScreen = () => {
  const { theme, currency, toggleTheme, changeCurrency } =
    useContext(SettingsContext);

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: theme === "dark" ? "#0a0e23" : "#fff" },
      ]}
    >
      <Text
        style={[styles.title, { color: theme === "dark" ? "#fff" : "#000" }]}
      >
        Settings
      </Text>

      {/* Theme Toggle */}
      <View style={styles.row}>
        <Text
          style={[styles.label, { color: theme === "dark" ? "#fff" : "#000" }]}
        >
          Dark Mode
        </Text>
        <Switch value={theme === "dark"} onValueChange={toggleTheme} />
      </View>

      {/* Currency Picker */}
      <View style={styles.row}>
        <Text
          style={[styles.label, { color: theme === "dark" ? "#fff" : "#000" }]}
        >
          Currency
        </Text>
        <Picker
          selectedValue={currency}
          style={{
            flex: 1,
            color: theme === "dark" ? "#fff" : "#000",
            marginLeft: 10,
          }}
          onValueChange={(itemValue) => changeCurrency(itemValue)}
          dropdownIconColor={theme === "dark" ? "#fff" : "#000"}
          mode="dropdown"
        >
          <Picker.Item label="USD ($)" value="usd" />
          <Picker.Item label="EUR (€)" value="eur" />
          <Picker.Item label="NGN (₦)" value="ngn" />
          <Picker.Item label="GBP (£)" value="gbp" />
        </Picker>
      </View>
    </View>
  );
};

export default SettingsScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    paddingTop: 50,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 30,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 25,
    justifyContent: "space-between",
  },
  label: {
    fontSize: 18,
  },
});
