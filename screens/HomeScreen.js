import React, { useEffect, useState, useContext, useRef } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
  SafeAreaView,
  StatusBar,
  TextInput,
  Image,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Notifications from "expo-notifications";
import * as Device from "expo-device";
import { SettingsContext } from "../context/SettingsContext";

function debounce(func, delay) {
  let timeout;
  return (...args) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), delay);
  };
}

const currencySymbols = {
  usd: "$",
  gbp: "£",
  eur: "€",
  ngn: "₦",
};

const HomeScreen = ({ navigation }) => {
  const [coins, setCoins] = useState([]);
  const [filteredCoins, setFilteredCoins] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");
  const { theme, currency, changeCurrency } = useContext(SettingsContext);
  const coinsCache = useRef({});
  const previousPrices = useRef({});

  useEffect(() => {
    fetchCoins();
  }, [currency]);

  useEffect(() => {
    registerForPushNotificationsAsync();
  }, []);

  const registerForPushNotificationsAsync = async () => {
    if (Device.isDevice) {
      const { status: existingStatus } =
        await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;
      if (existingStatus !== "granted") {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }
      if (finalStatus !== "granted") {
        Alert.alert(
          "Permission denied",
          "Enable push notifications in settings."
        );
      }
    }
  };

  const fetchCoins = async () => {
    try {
      const res = await fetch(
        `https://api.coingecko.com/api/v3/coins/markets?vs_currency=${currency}&order=market_cap_desc&per_page=50&page=1&sparkline=false`
      );
      const data = await res.json();

      if (!Array.isArray(data)) {
        throw new Error("Unexpected API response");
      }

      // Notification for price changes
      data.forEach((coin) => {
        const prevPrice = previousPrices.current[coin.id];
        if (prevPrice) {
          const changePercent =
            ((coin.current_price - prevPrice) / prevPrice) * 100;
          if (Math.abs(changePercent) > 5) {
            Notifications.scheduleNotificationAsync({
              content: {
                title: "📈 Price Alert",
                body: `${coin.name} is ${
                  changePercent > 0 ? "up" : "down"
                } ${Math.abs(changePercent).toFixed(2)}%`,
              },
              trigger: null,
            });
          }
        }
        previousPrices.current[coin.id] = coin.current_price;
      });

      setCoins(data);
      setFilteredCoins(data);
      coinsCache.current = data.reduce((acc, coin) => {
        acc[coin.id.toLowerCase()] = coin;
        acc[coin.symbol.toLowerCase()] = coin;
        return acc;
      }, {});
    } catch (err) {
      console.error("Coins API error:", err.message);
      Alert.alert("Error", "Failed to fetch coins.");
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchCoins().then(() => setRefreshing(false));
  };

  const handleSearch = async (text) => {
    setSearch(text);
    if (text === "") {
      setFilteredCoins(coins);
      return;
    }

    const lowerText = text.toLowerCase();
    const filtered = coins.filter(
      (coin) =>
        coin.name.toLowerCase().includes(lowerText) ||
        coin.symbol.toLowerCase().includes(lowerText)
    );

    if (filtered.length > 0) {
      setFilteredCoins(filtered);
      return;
    }

    try {
      if (coinsCache.current[lowerText]) {
        setFilteredCoins([coinsCache.current[lowerText]]);
        return;
      }

      const res = await fetch(
        `https://api.coingecko.com/api/v3/coins/${lowerText}`
      );
      if (!res.ok) {
        setFilteredCoins([]);
        return;
      }

      const data = await res.json();
      const coinData = {
        id: data.id,
        symbol: data.symbol,
        name: data.name,
        image: data.image?.small || "",
        current_price: data.market_data?.current_price?.[currency] || 0,
        price_change_percentage_24h:
          data.market_data?.price_change_percentage_24h || 0,
      };

      setFilteredCoins([coinData]);
      coinsCache.current[coinData.id.toLowerCase()] = coinData;
      coinsCache.current[coinData.symbol.toLowerCase()] = coinData;
    } catch (err) {
      console.error("Coin fetch error:", err.message);
      Alert.alert("Error", "Failed to fetch coin details.");
      setFilteredCoins([]);
    }
  };

  const debouncedSearch = useRef(debounce(handleSearch, 500)).current;

  const onChangeSearch = (text) => {
    setSearch(text);
    if (text.length === 0) {
      setFilteredCoins(coins);
    } else if (text.length > 2) {
      debouncedSearch(text);
    } else {
      const filtered = coins.filter(
        (coin) =>
          coin.name.toLowerCase().includes(text.toLowerCase()) ||
          coin.symbol.toLowerCase().includes(text.toLowerCase())
      );
      setFilteredCoins(filtered);
    }
  };

  const dynamicStyles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme === "dark" ? "#0a0e23" : "#f2f2f2",
    },
    headerText: {
      color: theme === "dark" ? "#fff" : "#222",
    },
    searchContainer: {
      flexDirection: "row",
      backgroundColor: theme === "dark" ? "#1c2239" : "#e0e0e0",
      borderRadius: 12,
      alignItems: "center",
      marginBottom: 20,
      height: 40,
      paddingHorizontal: 12,
    },
    searchInput: {
      flex: 1,
      color: theme === "dark" ? "#fff" : "#222",
      fontSize: 16,
      paddingHorizontal: 10,
    },
    item: {
      flexDirection: "row",
      backgroundColor: theme === "dark" ? "#1c2239" : "#fff",
      borderRadius: 12,
      paddingVertical: 14,
      paddingHorizontal: 12,
      marginBottom: 12,
      justifyContent: "space-between",
      alignItems: "center",
      shadowColor: theme === "dark" ? "#000" : "#aaa",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.3,
      shadowRadius: 3,
      elevation: 3,
    },
    nameText: {
      color: theme === "dark" ? "#fff" : "#222",
      fontWeight: "600",
      fontSize: 17,
    },
    symbolText: {
      color: theme === "dark" ? "#707a8a" : "#555",
      fontWeight: "600",
      fontSize: 13,
      marginTop: 3,
    },
    priceText: {
      color: theme === "dark" ? "#fff" : "#222",
      fontWeight: "600",
      fontSize: 17,
    },
    priceChangePositive: {
      color: "#16c784",
      fontWeight: "600",
      fontSize: 15,
      marginTop: 4,
    },
    priceChangeNegative: {
      color: "#ea3943",
      fontWeight: "600",
      fontSize: 15,
      marginTop: 4,
    },
    emptyText: {
      color: theme === "dark" ? "#fff" : "#222",
      fontSize: 16,
    },
  });

  const renderItem = ({ item }) => {
    const priceChange = item.price_change_percentage_24h;
    const priceChangeStyle =
      priceChange >= 0
        ? dynamicStyles.priceChangePositive
        : dynamicStyles.priceChangeNegative;

    const symbol = currencySymbols[currency.toLowerCase()];
    const pricePrefix = symbol ? symbol : currency.toUpperCase() + " ";

    return (
      <TouchableOpacity
        style={dynamicStyles.item}
        onPress={() => navigation.navigate("Details", { coin: item })}
      >
        <View style={styles.leftSection}>
          <Image source={{ uri: item.image }} style={styles.coinIcon} />
          <View style={{ marginLeft: 10 }}>
            <Text style={dynamicStyles.nameText}>{item.name}</Text>
            <Text style={dynamicStyles.symbolText}>
              {item.symbol.toUpperCase()}
            </Text>
          </View>
        </View>
        <View style={styles.rightSection}>
          <Text style={dynamicStyles.priceText}>
            {pricePrefix}
            {item.current_price.toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 6,
            })}
          </Text>
          <Text style={priceChangeStyle}>
            {priceChange >= 0 ? "+" : ""}
            {priceChange.toFixed(2).replace(".", ",") + "%"}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={dynamicStyles.container}>
      <StatusBar
        barStyle={theme === "dark" ? "light-content" : "dark-content"}
      />
      <View style={{ flex: 1, paddingHorizontal: 20 }}>
        <View style={styles.header}>
          <Text style={[styles.title, dynamicStyles.headerText]}>
            CryptoGraphy
          </Text>
          <TouchableOpacity
            style={{
              paddingHorizontal: 10,
              paddingVertical: 5,
              borderRadius: 8,
              backgroundColor: theme === "dark" ? "#1c2239" : "#ddd",
            }}
            onPress={() => {
              const nextCurrency =
                currency === "usd"
                  ? "eur"
                  : currency === "eur"
                  ? "gbp"
                  : currency === "gbp"
                  ? "ngn"
                  : "usd";
              changeCurrency(nextCurrency);
            }}
          >
            <Text style={{ color: theme === "dark" ? "#fff" : "#222" }}>
              {currency.toUpperCase()}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={dynamicStyles.searchContainer}>
          <Ionicons
            name="search"
            size={20}
            color={theme === "dark" ? "#bbb" : "#777"}
          />
          <TextInput
            placeholder="Search"
            placeholderTextColor={theme === "dark" ? "#aaa" : "#777"}
            style={dynamicStyles.searchInput}
            value={search}
            onChangeText={onChangeSearch}
            autoCorrect={false}
            autoCapitalize="none"
          />
        </View>

        <FlatList
          data={filteredCoins}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={theme === "dark" ? "#fff" : "#222"}
            />
          }
          contentContainerStyle={{ paddingBottom: 30 }}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={{ alignItems: "center", marginTop: 50 }}>
              <Text style={dynamicStyles.emptyText}>No coins found.</Text>
            </View>
          }
        />
      </View>
    </SafeAreaView>
  );
};

export default HomeScreen;

const styles = StyleSheet.create({
  header: {
    marginTop: 40,
    marginBottom: 20,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
  },
  leftSection: {
    flexDirection: "row",
    alignItems: "center",
  },
  rightSection: {
    alignItems: "flex-end",
  },
  coinIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
});
