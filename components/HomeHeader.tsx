import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLanguage } from '@/context/LanguageContext';

interface WeatherData {
  temp: number;
  forecast?: { date: string; tempMax: number; tempMin: number }[];
}

interface HomeHeaderProps {
  userName?: string | null;
}

export default function HomeHeader({ userName }: HomeHeaderProps) {
  const { t } = useLanguage();
  const [now, setNow] = useState(new Date());
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [showForecast, setShowForecast] = useState(false);

  useEffect(() => {
    const fetchFullWeather = async (lat: number, lon: number) => {
      try {
        const res = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&daily=temperature_2m_max,temperature_2m_min&timezone=auto`
        );
        const data = await res.json();

        const forecast = data.daily.time.slice(1, 4).map((time: string, i: number) => ({
          date: new Date(time).toLocaleDateString(undefined, { weekday: 'short' }),
          tempMax: Math.round(data.daily.temperature_2m_max[i + 1]),
          tempMin: Math.round(data.daily.temperature_2m_min[i + 1]),
        }));

        setWeather({
          temp: Math.round(data.current_weather.temperature),
          forecast,
        });
      } catch (err) {
        console.error('Weather fetch failed', err);
      }
    };

    // Try to get location and fetch weather
    // Note: In React Native with Expo, you'd use expo-location
    // For now, using a default location (you can customize this)
    fetchFullWeather(40.7128, -74.0060); // Default to New York

    const interval = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  const year = now.getFullYear();
  const start = new Date(year, 0, 1);
  const end = new Date(year, 11, 31, 23, 59, 59);
  const daysGone = Math.floor((now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
  const remainingMs = Math.max(end.getTime() - now.getTime(), 0);

  const countdown = {
    days: Math.floor(remainingMs / (1000 * 60 * 60 * 24)),
    hours: Math.floor((remainingMs / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((remainingMs / (1000 * 60)) % 60),
  };

  // Generate 4 days for mobile (yesterday, today, tomorrow, day after)
  const mobileDays = Array.from({ length: 4 }).map((_, i) => {
    const d = new Date(now);
    d.setDate(now.getDate() - 1 + i);
    return d;
  });

  const isToday = (d: Date) => d.toDateString() === now.toDateString();

  return (
    <View style={styles.container}>
      {/* Top Greeting with Weather */}
      <View style={styles.topRow}>
        <View style={styles.greetingBlock}>
          <Text style={styles.mainTitle}>{t.today}</Text>
          <Text style={styles.subtitle}>
            {t.stayIntentional}{userName ? `, ${userName}` : ''}
          </Text>
        </View>

        {weather && (
          <TouchableOpacity
            style={styles.weatherButton}
            onPress={() => setShowForecast(!showForecast)}
            activeOpacity={0.8}
          >
            <View style={styles.weatherIcon}>
              <Ionicons name="partly-sunny" size={20} color="#fff" />
            </View>
            <View style={styles.weatherText}>
              <Text style={styles.weatherTemp}>{weather.temp}°C</Text>
              <Text style={styles.weatherLabel}>{showForecast ? t.close : t.live}</Text>
            </View>
          </TouchableOpacity>
        )}
      </View>

      {/* Forecast Overlay */}
      {showForecast && weather?.forecast && (
        <View style={styles.forecastCard}>
          <Text style={styles.forecastTitle}>{t.dayForecast}</Text>
          {weather.forecast.map((f, i) => (
            <View key={i} style={styles.forecastRow}>
              <Text style={styles.forecastDay}>{f.date}</Text>
              <View style={styles.forecastTemps}>
                <Text style={styles.forecastMax}>{f.tempMax}°</Text>
                <Text style={styles.forecastMin}>{f.tempMin}°</Text>
              </View>
            </View>
          ))}
        </View>
      )}

      {/* Calendar Strip */}
      <View style={styles.calendarStrip}>
        <TouchableOpacity style={styles.navButton}>
          <Ionicons name="chevron-back" size={16} color="#6b7280" />
        </TouchableOpacity>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.daysScroll}
        >
          {mobileDays.map((day) => (
            <View
              key={day.toDateString()}
              style={[styles.dayCard, isToday(day) && styles.dayCardActive]}
            >
              <Text style={[styles.dayWeekday, isToday(day) && styles.dayWeekdayActive]}>
                {day.toLocaleDateString(undefined, { weekday: 'short' }).toUpperCase()}
              </Text>
              <Text style={[styles.dayDate, isToday(day) && styles.dayDateActive]}>
                {day.getDate()}
              </Text>
            </View>
          ))}
        </ScrollView>

        <TouchableOpacity style={styles.navButton}>
          <Ionicons name="chevron-forward" size={16} color="#6b7280" />
        </TouchableOpacity>
      </View>

      {/* Progress Card */}
      <View style={styles.progressCard}>
        <View style={styles.progressDecoration} />

        <View style={styles.progressContent}>
          <View style={styles.progressLeft}>
            <Text style={styles.progressLabel}>{year} {t.progress.toUpperCase()}</Text>
            <Text style={styles.progressBig}>{daysGone}</Text>
            <Text style={styles.progressSubtext}>{t.daysGone}</Text>
          </View>

          <View style={styles.progressRight}>
            <Text style={styles.countdownBig}>{countdown.days}</Text>
            <View style={styles.countdownDetails}>
              <Text style={styles.countdownLabel}>{t.daysGone.split(' ')[0].toUpperCase()}</Text>
              <Text style={styles.countdownSub}>
                {countdown.hours}h {countdown.minutes}m {t.daysLeft}
              </Text>
            </View>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 16,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  greetingBlock: {
    flex: 1,
  },
  mainTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 14,
    color: '#6b7280',
    fontWeight: '500',
    fontStyle: 'italic',
    marginTop: 2,
  },
  weatherButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#7c3aed',
    paddingLeft: 8,
    paddingRight: 20,
    paddingVertical: 8,
    borderRadius: 16,
    shadowColor: '#7c3aed',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
    gap: 12,
  },
  weatherIcon: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    padding: 8,
    borderRadius: 12,
  },
  weatherText: {
    alignItems: 'flex-end',
  },
  weatherTemp: {
    fontSize: 18,
    fontWeight: '900',
    color: '#fff',
  },
  weatherLabel: {
    fontSize: 8,
    fontWeight: '900',
    color: '#fff',
    opacity: 0.8,
    letterSpacing: 1.5,
  },
  forecastCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  forecastTitle: {
    fontSize: 10,
    fontWeight: '700',
    color: '#6b7280',
    letterSpacing: 1.2,
    marginBottom: 12,
  },
  forecastRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  forecastDay: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  forecastTemps: {
    flexDirection: 'row',
    gap: 8,
  },
  forecastMax: {
    fontSize: 14,
    fontWeight: '700',
    color: '#111827',
  },
  forecastMin: {
    fontSize: 14,
    color: '#6b7280',
  },
  calendarStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  navButton: {
    padding: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  daysScroll: {
    gap: 8,
  },
  dayCard: {
    minWidth: 56,
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 8,
    alignItems: 'center',
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  dayCardActive: {
    backgroundColor: '#7c3aed',
    borderColor: '#7c3aed',
    shadowColor: '#7c3aed',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  dayWeekday: {
    fontSize: 10,
    fontWeight: '700',
    color: '#6b7280',
    opacity: 0.7,
  },
  dayWeekdayActive: {
    color: '#fff',
    opacity: 0.9,
  },
  dayDate: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
    marginTop: 2,
  },
  dayDateActive: {
    color: '#fff',
  },
  progressCard: {
    borderRadius: 28,
    padding: 24,
    backgroundColor: '#7c3aed',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
    overflow: 'hidden',
    position: 'relative',
  },
  progressDecoration: {
    position: 'absolute',
    right: -32,
    bottom: -32,
    width: 128,
    height: 128,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 64,
  },
  progressContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    zIndex: 10,
  },
  progressLeft: {
    gap: 4,
  },
  progressLabel: {
    fontSize: 10,
    fontWeight: '900',
    color: '#fff',
    opacity: 0.7,
    letterSpacing: 2,
    marginBottom: 2,
  },
  progressBig: {
    fontSize: 40,
    fontWeight: '900',
    color: '#fff',
    lineHeight: 40,
  },
  progressSubtext: {
    fontSize: 10,
    fontWeight: '700',
    color: '#fff',
    opacity: 0.7,
    marginTop: 2,
  },
  progressRight: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8,
  },
  countdownBig: {
    fontSize: 60,
    fontWeight: '900',
    color: '#fff',
    lineHeight: 60,
    letterSpacing: -2,
  },
  countdownDetails: {
    gap: 2,
  },
  countdownLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: '#fff',
    textTransform: 'uppercase',
  },
  countdownSub: {
    fontSize: 10,
    color: '#fff',
    opacity: 0.7,
    fontWeight: '500',
  },
});
