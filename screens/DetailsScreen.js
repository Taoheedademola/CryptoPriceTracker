import React, { useEffect, useState, useContext } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  Dimensions,
  ScrollView,
  ActivityIndicator,
  Image,
} from "react-native";
import { LineChart } from "react-native-chart-kit";
import { SettingsContext } from "../context/SettingsContext";

const screenWidth = Dimensions.get("window").width;

const DetailsScreen = ({ route }) => {
  const { coin } = route.params;
  const { theme, currency } = useContext(SettingsContext); // <-- use context here

  const [chartData, setChartData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchChartData = async () => {
      try {
        const res = await fetch(
          `https://api.coingecko.com/api/v3/coins/${coin.id}/market_chart?vs_currency=${currency}&days=7&interval=daily`
        );
        const data = await res.json();

        if (data.prices) {
          const labels = data.prices.map((price) => {
            const date = new Date(price[0]);
            return `${date.getMonth() + 1}/${date.getDate()}`;
          });
          const prices = data.prices.map((price) => price[1]);

          setChartData({ labels, prices });
        } else {
          setChartData(null);
        }
      } catch (error) {
        console.error("Error fetching chart data:", error);
        setChartData(null);
      } finally {
        setLoading(false);
      }
    };

    fetchChartData();
  }, [coin.id, currency]);

  const dynamicStyles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme === "dark" ? "#0a0e23" : "#f0f0f0",
    },
    title: {
      fontSize: 26,
      fontWeight: "700",
      color: theme === "dark" ? "#fff" : "#000",
    },
    label: {
      color: theme === "dark" ? "#aaa" : "#555",
      fontSize: 16,
      fontWeight: "600",
    },
    value: {
      color: theme === "dark" ? "#fff" : "#000",
      fontSize: 16,
      fontWeight: "600",
    },
    chartTitle: {
      fontSize: 20,
      fontWeight: "700",
      color: "#16c784",
      marginTop: 30,
      marginBottom: 10,
    },
    noDataText: {
      color: theme === "dark" ? "#fff" : "#000",
      textAlign: "center",
      marginTop: 20,
    },
  });

  const currencySymbols = {
    usd: "$",
    eur: "€",
    gbp: "£",
    ngn: "₦",
  };

  const symbol = currencySymbols[currency.toLowerCase()] || currency;

  return (
    <SafeAreaView style={dynamicStyles.container}>
      <StatusBar
        barStyle={theme === "dark" ? "light-content" : "dark-content"}
      />
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View style={styles.header}>
          <Image
            source={{ uri: coin.image }}
            style={styles.coinIcon}
            resizeMode="contain"
          />
          <Text style={dynamicStyles.title}>{coin.name} Details</Text>
        </View>

        <View style={styles.row}>
          <Text style={dynamicStyles.label}>Symbol:</Text>
          <Text style={dynamicStyles.value}>{coin.symbol.toUpperCase()}</Text>
        </View>
        <View style={styles.row}>
          <Text style={dynamicStyles.label}>Current Price:</Text>
          <Text style={dynamicStyles.value}>
            {symbol}
            {coin.current_price.toLocaleString(undefined, {
              minimumFractionDigits: 2,
            })}
          </Text>
        </View>
        <View style={styles.row}>
          <Text style={dynamicStyles.label}>Market Cap:</Text>
          <Text style={dynamicStyles.value}>
            {symbol}
            {coin.market_cap.toLocaleString()}
          </Text>
        </View>
        <View style={styles.row}>
          <Text style={dynamicStyles.label}>24h High:</Text>
          <Text style={dynamicStyles.value}>
            {symbol}
            {coin.high_24h.toLocaleString()}
          </Text>
        </View>
        <View style={styles.row}>
          <Text style={dynamicStyles.label}>24h Low:</Text>
          <Text style={dynamicStyles.value}>
            {symbol}
            {coin.low_24h.toLocaleString()}
          </Text>
        </View>

        <Text style={dynamicStyles.chartTitle}>Price Chart (7 days)</Text>

        {loading ? (
          <ActivityIndicator
            size="large"
            color="#16c784"
            style={{ marginTop: 20 }}
          />
        ) : chartData ? (
          <LineChart
            data={{
              labels: chartData.labels,
              datasets: [{ data: chartData.prices }],
            }}
            width={screenWidth - 40}
            height={220}
            yAxisLabel={symbol}
            chartConfig={{
              backgroundColor: theme === "dark" ? "#0a0e23" : "#f0f0f0",
              backgroundGradientFrom: theme === "dark" ? "#1c2239" : "#e0e0e0",
              backgroundGradientTo: theme === "dark" ? "#0a0e23" : "#f0f0f0",
              decimalPlaces: 2,
              color: (opacity = 1) =>
                theme === "dark"
                  ? `rgba(22, 199, 132, ${opacity})`
                  : `rgba(0, 150, 136, ${opacity})`,
              labelColor: (opacity = 1) =>
                theme === "dark"
                  ? `rgba(255, 255, 255, ${opacity})`
                  : `rgba(0, 0, 0, ${opacity})`,
              propsForDots: {
                r: "4",
                strokeWidth: "2",
                stroke: theme === "dark" ? "#16c784" : "#009688",
              },
            }}
            bezier
            style={{
              marginVertical: 16,
              borderRadius: 16,
              alignSelf: "center",
            }}
          />
        ) : (
          <Text style={dynamicStyles.noDataText}>No chart data available.</Text>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

export default DetailsScreen;

const styles = StyleSheet.create({
  scrollContainer: {
    padding: 20,
    paddingTop: 40,
    paddingBottom: 40,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 30,
  },
  coinIcon: {
    width: 40,
    height: 40,
    marginRight: 12,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 15,
  },
});
