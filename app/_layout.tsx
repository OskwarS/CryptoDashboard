// Importowanie komponentów nawigacji i zarządzania stanem zapytań
import { Stack } from 'expo-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

// Tworzenie instancji QueryClient do zarządzania cache'owaniem i stanem zapytań API
const queryClient = new QueryClient();

/**
 * Główny komponent layoutu aplikacji
 * Opakowuje całą aplikację w QueryClientProvider, co umożliwia używanie react-query
 * w całej aplikacji do zarządzania pobieraniem danych z API
 */
export default function Layout() {
  return (
    // QueryClientProvider dostarcza QueryClient do wszystkich komponentów potomnych
    <QueryClientProvider client={queryClient}>
      {/* Stack zarządza nawigacją między ekranami */}
      {/* headerShown: false ukrywa podwójny pasek nawigacji */}
      <Stack screenOptions={{ headerShown: false }} />
    </QueryClientProvider>
  );
}