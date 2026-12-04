import { Pressable, Text, View } from 'react-native';
import { styles } from './index.styles';

type Tab = 'home' | 'login';

export function IndexNav({
  activeTab,
  signedIn,
  sessionName,
  onHome,
  onLogin,
  onAccount,
  onVisits,
}: {
  activeTab: Tab;
  signedIn: boolean;
  sessionName?: string | null | undefined;
  onHome: () => void;
  onLogin: () => void;
  onAccount: () => void;
  onVisits: () => void;
}) {
  return (
    <View style={styles.navBar}>
      <Pressable onPress={onHome} accessibilityRole="button">
        <Text style={activeTab === 'home' ? styles.navItemActive : styles.navItem}>Головна</Text>
      </Pressable>
      <Pressable onPress={signedIn ? onAccount : onLogin} accessibilityRole="button" testID="account-entry">
        <Text style={activeTab === 'login' ? styles.navItemActive : styles.navItem}>
          {signedIn ? sessionName || 'Кабінет' : 'Вхід'}
        </Text>
      </Pressable>
      <Pressable onPress={onVisits} accessibilityRole="button">
        <Text style={styles.navItem}>Мої візити</Text>
      </Pressable>
    </View>
  );
}
