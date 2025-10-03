import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";

const FavoritesScreen = ({ navigation }) => {
  const [favorites, setFavorites] = useState([]);

  useEffect(() => {
    const unsubscribe = navigation.addListener("focus", loadFavorites);
    return unsubscribe;
  }, [navigation]);

  const loadFavorites = async () => {
    try {
      const jsonValue = await AsyncStorage.getItem("favorites");
      const parsed = jsonValue != null ? JSON.parse(jsonValue) : [];
      setFavorites(parsed);
    } catch (e) {
      console.error("Failed to load favorites", e);
    }
  };

  const removeFavorite = (coin) => {
    Alert.alert(
      "Remove Favorite",
      `Are you sure you want to remove ${coin.name}?`,
      [
        { text: "Cancel" },
        {
          text: "Remove",
          onPress: async () => {
            const updated = favorites.filter((item) => item.id !== coin.id);
            setFavorites(updated);
            await AsyncStorage.setItem("favorites", JSON.stringify(updated));
          },
        },
      ]
    );
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={styles.item}
      onPress={() => navigation.navigate("Details", { coin: item })}
      onLongPress={() => removeFavorite(item)}
    >
      <Text style={styles.name}>
        {item.name} ({item.symbol.toUpperCase()})
      </Text>
      <Ionicons name="chevron-forward" size={20} color="#aaa" />
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Favorite Coins</Text>
      {favorites.length === 0 ? (
        <Text style={styles.noData}>No favorites added yet.</Text>
      ) : (
        <FlatList
          data={favorites}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={{ paddingBottom: 20 }}
        />
      )}
    </View>
  );
};

export default FavoritesScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0a0e23",
    padding: 20,
    paddingTop: 50,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#fff",
    marginBottom: 20,
  },
  item: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: "#1c2239",
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
  },
  name: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "500",
  },
  noData: {
    color: "#777",
    fontSize: 16,
    marginTop: 20,
    textAlign: "center",
  },
});
