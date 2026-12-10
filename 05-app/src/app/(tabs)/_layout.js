// De navbar (de balk met knoppen onderin de app), en op de tablet de zijbalk links.
// Alles van de navbar staat in dit ene bestand.

import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { router, Tabs, usePathname } from 'expo-router';
import { BottomTabBar } from 'expo-router/js-tabs';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SpeelBalk, SpelerBlok } from '../../components/Speler';
import { kleuren } from '../../constants/kleuren';
import { useTablet } from '../../constants/scherm';

// De knoppen in de zijbalk, in de volgorde van het ontwerp (iPad · 6 en 7).
// href = waar de knop heen gaat. Ben je daar, dan is de knop groen.
const MENU = [
  { tekst: 'Home', icoon: 'home-outline', href: '/' },
  { tekst: 'Live score', icoon: 'scoreboard-outline', href: '/livescore' },
  { tekst: 'Nieuws', icoon: 'newspaper-variant-outline', href: '/nieuws' },
  { tekst: 'Live luisteren', icoon: 'radio', href: '/live/luisteren', live: true },
  { tekst: 'Info', icoon: 'information-outline', href: '/info' },
  { tekst: 'Live kijken', icoon: 'television-play', href: '/live/kijken' },
];

// De navbar op de telefoon, met de radiospeler erboven.
function Navbar(props) {
  return (
    <View>
      <SpeelBalk />
      <BottomTabBar {...props} />
    </View>
  );
}

// De zijbalk op de tablet: logo, menu met de volledige namen en onderin de radiospeler.
function Zijbalk({ insets }) {
  const huidig = usePathname();

  return (
    <View style={[styles.zijbalk, { paddingTop: insets.top + 20, paddingBottom: insets.bottom + 16 }]}>
      <Pressable
        onPress={() => router.navigate('/')}
        accessibilityRole="link"
        accessibilityLabel="NEO Radio, naar Home"
        style={styles.logoKnop}
      >
        <Image source={require('../../../assets/neo-logo.png')} style={styles.logo} resizeMode="contain" />
      </Pressable>

      {MENU.map((item) => {
        const actief = huidig === item.href || huidig.startsWith(`${item.href}/`); // ook /nieuws/123
        const kleur = item.live && !actief ? kleuren.liveRood : kleuren.zwart;
        return (
          <Pressable
            key={item.tekst}
            onPress={() => router.navigate(item.href)}
            accessibilityRole="link"
            accessibilityState={{ selected: actief }}
            style={[styles.menuKnop, actief && { backgroundColor: kleuren.groen }]}
          >
            <MaterialCommunityIcons name={item.icoon} size={22} color={kleur} />
            <Text style={[styles.menuTekst, { color: kleur }, actief && { fontWeight: '800' }]}>{item.tekst}</Text>
            {item.live && <View style={styles.liveStip} />}
          </Pressable>
        );
      })}

      <SpelerBlok />
    </View>
  );
}

// Maakt één knop van de navbar.
// tekst = het woord onder het icoon
// icoon = welk plaatje (icoon) we laten zien
// live = true maakt de knop rood (alleen voor de Live-knop)
function knop(tekst, icoon, live = false) {
  return {
    title: tekst,

    // Het icoon. "focused" is true als je op dit scherm bent.
    tabBarIcon: ({ focused }) => (
      <View
        style={{
          width: 56,
          height: 32,
          borderRadius: 16, // ronde hoeken: een pilletje
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: focused ? kleuren.groen : 'transparent', // groen als je hier bent
        }}
      >
        <MaterialCommunityIcons
          name={icoon}
          size={24}
          color={focused ? kleuren.zwart : live ? kleuren.liveRood : kleuren.grijs}
        />
      </View>
    ),

    // Het woord onder het icoon.
    tabBarLabel: ({ focused }) => (
      <Text
        style={{
          fontSize: 13,
          fontWeight: focused ? 'bold' : 'normal', // dikgedrukt als je hier bent
          color: live ? kleuren.liveRood : focused ? kleuren.zwart : kleuren.grijs,
        }}
      >
        {tekst}
      </Text>
    ),
  };
}

export default function TabsLayout() {
  // Hoeveel ruimte de telefoon onderin zelf nodig heeft (bijv. het streepje op een iPhone).
  const onderRuimte = useSafeAreaInsets().bottom;
  // Op de tablet de zijbalk in plaats van de balk onderin.
  const tablet = useTablet();

  return (
    // De balk zelf: wit, 66 hoog + de ruimte onderin, zodat alles er goed in past.
    <Tabs
      tabBar={(props) => (tablet ? <Zijbalk {...props} /> : <Navbar {...props} />)}
      screenOptions={{
        tabBarPosition: tablet ? 'left' : 'bottom',
        tabBarStyle: { backgroundColor: kleuren.wit, height: 66 + onderRuimte, paddingTop: 6 },
      }}
    >
      {/* name = de naam van het bestand van dat scherm */}
      <Tabs.Screen
        name="index"
        options={{
          ...knop('Home', 'home'), // de Home-knop, net als hierboven
          headerShown: !tablet, // op de tablet staat het logo al in de zijbalk
          headerTitleAlign: 'left', // logo links bovenin, zoals in het ontwerp
          // Bovenin het Home-scherm: het NEO-logo in plaats van het woord "Home".
          headerTitle: () => (
            <Image
              source={require('../../../assets/neo-logo.png')} // het plaatje uit de map assets
              style={{ width: 81, height: 32 }} // breedte en hoogte, in dezelfde verhouding als het plaatje
              resizeMode="contain" // het logo past er helemaal in, niks wordt afgeknipt
            />
          ),
        }}
      />
      {/* Live score heeft zijn eigen grote titel bovenin, zoals in het ontwerp. */}
      <Tabs.Screen name="livescore" options={{ ...knop('Score', 'scoreboard'), headerShown: false }} />
      {/* Nieuws en Live hebben een eigen Stack met kopbalk (nieuws/_layout.js en live/_layout.js). */}
      <Tabs.Screen name="nieuws" options={{ ...knop('Nieuws', 'newspaper-variant'), headerShown: false }} />
      <Tabs.Screen name="live" options={{ ...knop('Live', 'radio', true), headerShown: false }} />
      {/* Info begint met de luchtfoto, zonder kopbalk, zoals in het ontwerp. */}
      <Tabs.Screen name="info" options={{ ...knop('Info', 'information'), headerShown: false }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  zijbalk: {
    width: 260,
    backgroundColor: kleuren.wit,
    borderRightWidth: 1,
    borderRightColor: '#e3ead8', // lichtgroene rand uit het ontwerp
    paddingHorizontal: 16,
    gap: 6,
  },
  logoKnop: {
    alignSelf: 'flex-start', // alleen het logo is klikbaar, niet de hele breedte
    marginLeft: 8,
    marginBottom: 24,
  },
  logo: {
    width: 96,
    height: 38,
  },
  menuKnop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    minHeight: 48,
    paddingHorizontal: 12,
    borderRadius: 10,
  },
  menuTekst: {
    flex: 1,
    fontSize: 17,
  },
  liveStip: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: kleuren.liveRood,
  },

});
