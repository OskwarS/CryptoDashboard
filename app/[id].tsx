// Importowanie niezbędnych komponentów i hooków
import { useLocalSearchParams, Stack } from 'expo-router';
import { View, Text, StyleSheet, ActivityIndicator, SafeAreaView, ScrollView, Image } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';

/**
 * Ekran szczegółów kryptowaluty
 * Wyświetla szczegółowe informacje o wybranej kryptowalucie
 * pobrane z API CoinGecko
 */
export default function DetailsScreen() {
  // Pobieranie parametru 'id' z URL (nazwa kryptowaluty)
  const { id } = useLocalSearchParams();

  // useQuery pobiera dane o konkretnej kryptowalucie z API CoinGecko
  // Automatycznie zarządza stanem ładowania, błędami i cache'owaniem
  const { data, isLoading, error } = useQuery({
    queryKey: ['coin', id], // Unikalny klucz dla tego zapytania (cache key)
    queryFn: async () => {
      // Funkcja pobierająca dane - wyłączone są niepotrzebne pola dla lepszej wydajności
      const resp = await axios.get(`https://api.coingecko.com/api/v3/coins/${id}?localization=false&tickers=false&community_data=false&developer_data=false`);
      return resp.data;
    },
  });

  // Wyświetlenie wskaźnika ładowania podczas pobierania danych
  if (isLoading) return <View style={[styles.container, {justifyContent: 'center'}]}><ActivityIndicator size="large" color="#6366F1" /></View>;

  // Obsługa błędów - np. przekroczenie limitu API
  if (error || !data) return (
    <View style={styles.container}>
        <Stack.Screen options={{ headerShown: true, title: 'Błąd' }} />
        <Text style={{color: 'white', textAlign: 'center', marginTop: 50}}>Przekroczono limity API. Spróbuj za chwilę.</Text>
    </View>
  );

  // Komponent pomocniczy do wyświetlania pojedynczej statystyki (np. Market Cap, Wolumen)
  const StatBox = ({ label, value }: { label: string, value: string }) => (
    <View style={styles.statBox}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={styles.statValue}>{value}</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Konfiguracja nagłówka ekranu - przezroczysty nagłówek z białym przyciskiem powrotu */}
      <Stack.Screen options={{ 
        headerShown: true, 
        title: '', 
        headerTransparent: true,
        headerTintColor: '#fff' 
      }} />
      
      {/* ScrollView pozwala przewijać zawartość ekranu */}
      <ScrollView>
        {/* Sekcja nagłówkowa z ikoną, nazwą, ceną i zmianą procentową */}
        <View style={styles.headerContent}>
          {/* Ikona kryptowaluty */}
          <Image source={{ uri: data.image.large }} style={styles.largeIcon} />
          {/* Nazwa kryptowaluty */}
          <Text style={styles.mainTitle}>{data.name}</Text>
          {/* Aktualna cena w USD z formatowaniem liczby (przecinki) */}
          <Text style={styles.mainPrice}>${data.market_data.current_price.usd.toLocaleString()}</Text>
          {/* Badge ze zmianą ceny w ciągu 24h - zielony dla wzrostu, czerwony dla spadku */}
          <View style={[styles.badge, { backgroundColor: data.market_data.price_change_percentage_24h > 0 ? '#065F46' : '#991B1B' }]}>
            <Text style={styles.badgeText}>{data.market_data.price_change_percentage_24h.toFixed(2)}% (24h)</Text>
          </View>
        </View>

        {/* Siatka ze statystykami - 4 boxy z kluczowymi danymi */}
        <View style={styles.statsGrid}>
          {/* Najwyższa cena w ciągu ostatnich 24h */}
          <StatBox label="24H High" value={`$${data.market_data.high_24h.usd.toLocaleString()}`} />
          {/* Najniższa cena w ciągu ostatnich 24h */}
          <StatBox label="24H Low" value={`$${data.market_data.low_24h.usd.toLocaleString()}`} />
          {/* Kapitalizacja rynkowa w miliardach dolarów */}
          <StatBox label="Market Cap" value={`$${(data.market_data.market_cap.usd / 1e9).toFixed(2)}B`} />
          {/* Całkowity wolumen obrotu w ciągu 24h w miliardach dolarów */}
          <StatBox label="Wolumen" value={`$${(data.market_data.total_volume.usd / 1e9).toFixed(2)}B`} />
        </View>

        {/* Karta informacyjna z opisem projektu */}
        <View style={styles.infoCard}>
          <Text style={styles.sectionTitle}>O walucie</Text>
          {/* Wyświetlenie pierwszych 3 zdań z opisu projektu */}
          <Text style={styles.description}>
            {data.description.en ? data.description.en.split('. ').slice(0, 3).join('. ') + '.' : 'Brak opisu.'}
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F172A' },
  headerContent: { alignItems: 'center', paddingTop: 60, paddingBottom: 30 },
  largeIcon: { width: 80, height: 80, marginBottom: 15 },
  mainTitle: { color: '#94A3B8', fontSize: 18, fontWeight: '500' },
  mainPrice: { color: '#F8FAFC', fontSize: 42, fontWeight: 'bold', marginVertical: 10 },
  badge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  badgeText: { color: '#F8FAFC', fontWeight: 'bold' },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', padding: 10, justifyContent: 'space-between' },
  statBox: { backgroundColor: '#1E293B', width: '47%', padding: 15, borderRadius: 16, marginBottom: 15 },
  statLabel: { color: '#94A3B8', fontSize: 12, marginBottom: 5, textTransform: 'uppercase' },
  statValue: { color: '#F8FAFC', fontSize: 16, fontWeight: 'bold' },
  infoCard: { backgroundColor: '#1E293B', margin: 15, padding: 20, borderRadius: 24 },
  sectionTitle: { color: '#F8FAFC', fontSize: 20, fontWeight: 'bold', marginBottom: 15 },
  description: { color: '#CBD5E1', fontSize: 15, lineHeight: 24 }
});