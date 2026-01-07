// Importowanie komponentów React i React Native
import React, { useState } from 'react';
import { StyleSheet, Text, View, FlatList, Image, RefreshControl, SafeAreaView, ActivityIndicator, Pressable, TextInput } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { TrendingUp, Search } from 'lucide-react-native'; // Ikony
import { Link } from 'expo-router'; // Nawigacja między ekranami

/**
 * Funkcja pobierająca listę top 50 kryptowalut z API CoinGecko
 * Sortowane według kapitalizacji rynkowej (market cap) malejąco
 */
const fetchCoins = async () => {
  const response = await axios.get('https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=50&page=1');
  return response.data;
};

/**
 * Komponent pojedynczego elementu kryptowaluty na liście
 * Wyświetla ikonę, nazwę, symbol, cenę i zmianę procentową
 */
const CoinItem = ({ item }: { item: any }) => (
  <View style={styles.coinCard}>
    {/* Lewa strona karty - ikona i nazwa */}
    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      <Image source={{ uri: item.image }} style={styles.coinIcon} />
      <View>
        <Text style={styles.coinName}>{item.name}</Text>
        <Text style={styles.coinSymbol}>{item.symbol.toUpperCase()}</Text>
      </View>
    </View>
    {/* Prawa strona karty - cena i zmiana procentowa */}
    <View style={{ alignItems: 'flex-end' }}>
      <Text style={styles.coinPrice}>${item.current_price.toLocaleString()}</Text>
      {/* Zmiana ceny - zielona dla wzrostu, czerwona dla spadku */}
      <Text style={[styles.priceChange, { color: item.price_change_percentage_24h > 0 ? '#4ADE80' : '#F87171' }]}>
        {item.price_change_percentage_24h?.toFixed(2)}%
      </Text>
    </View>
  </View>
);

/**
 * Główny ekran dashboardu - lista kryptowalut
 * Wyświetla top 50 kryptowalut z możliwością wyszukiwania i odświeżania
 */
export default function CryptoDashboard() {
  // Stan przechowujący tekst wyszukiwania
  const [search, setSearch] = useState('');
  
  // Pobieranie danych o kryptowalutach z API
  // refetch - funkcja do ręcznego odświeżenia danych
  // isFetching - true podczas odświeżania (dla pull-to-refresh)
  const { data, isLoading, refetch, isFetching } = useQuery({
    queryKey: ['coins'],
    queryFn: fetchCoins,
  });

  // Filtrowanie listy na podstawie wpisanego tekstu
  // Wyszukuje zarówno po nazwie jak i symbolu kryptowaluty
  const filteredData = data?.filter((coin: any) => 
    coin.name.toLowerCase().includes(search.toLowerCase()) || 
    coin.symbol.toLowerCase().includes(search.toLowerCase())
  );

  // Wyświetlenie wskaźnika ładowania przy pierwszym pobraniu danych
  if (isLoading) return <ActivityIndicator size="large" color="#6366F1" style={{ flex: 1, backgroundColor: '#0F172A' }} />;

  return (
    <SafeAreaView style={styles.container}>
      {/* Nagłówek ekranu z tytułem i ikoną */}
      <View style={styles.header}>
        <View>
            <Text style={styles.title}>Rynek</Text>
            <Text style={styles.subtitle}>Top 50 kryptowalut</Text>
        </View>
        <TrendingUp color="#6366F1" size={32} />
      </View>

      {/* Pasek wyszukiwania */}
      <View style={styles.searchContainer}>
        <Search color="#94A3B8" size={20} />
        <TextInput 
          style={styles.searchInput}
          placeholder="Szukaj waluty..."
          placeholderTextColor="#94A3B8"
          value={search}
          onChangeText={setSearch}
        />
      </View>

      {/* Lista kryptowalut z możliwością odświeżania (pull-to-refresh) */}
      <FlatList
        data={filteredData}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          // Link otacza każdy element - po kliknięciu przekieruje do ekranu szczegółów
          <Link href={`/${item.id}`} asChild>
            <Pressable>
              <CoinItem item={item} />
            </Pressable>
          </Link>
        )}
        contentContainerStyle={styles.listContainer}
        /* RefreshControl pozwala odświeżyć dane przez pociągnięcie listy w dół */
        refreshControl={<RefreshControl refreshing={isFetching} onRefresh={refetch} tintColor="#6366F1" />}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F172A' },
  header: { flexDirection: 'row', justifyContent: 'space-between', padding: 20, alignItems: 'center', marginTop: 20 },
  title: { fontSize: 32, fontWeight: 'bold', color: '#F8FAFC' },
  subtitle: { color: '#94A3B8', fontSize: 14 },
  searchContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#1E293B', margin: 20, paddingHorizontal: 15, borderRadius: 12, height: 50 },
  searchInput: { flex: 1, color: '#F8FAFC', marginLeft: 10, fontSize: 16 },
  listContainer: { paddingHorizontal: 20, paddingBottom: 20 },
  coinCard: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#1E293B', padding: 15, borderRadius: 16, marginBottom: 12 },
  coinIcon: { width: 40, height: 40, marginRight: 12 },
  coinName: { color: '#F8FAFC', fontSize: 16, fontWeight: '600' },
  coinSymbol: { color: '#94A3B8', fontSize: 12 },
  coinPrice: { color: '#F8FAFC', fontSize: 16, fontWeight: 'bold' },
  priceChange: { fontSize: 12, marginTop: 4 }
});