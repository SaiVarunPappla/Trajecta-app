import { useAuth } from '@/providers/AuthProvider';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import {
    Bell,
    Calendar,
    Camera,
    ChevronRight,
    Globe,
    Heart,
    HelpCircle,
    Info,
    LogOut,
    MapPin,
    Settings,
    Share,
    Shield,
    Star,
    User,
    Volume2,
    Zap
} from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import {
    Alert,
    Animated,
    Dimensions,
    Linking,
    ScrollView,
    StyleSheet,
    Switch,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

const achievements = [
  { id: '1', title: 'Explorer', description: 'Visited 10 countries', icon: Globe, color: '#00D4FF' },
  { id: '2', title: 'Photographer', description: 'Shared 50 photos', icon: Camera, color: '#FF6B6B' },
  { id: '3', title: 'Reviewer', description: 'Left 25 reviews', icon: Star, color: '#FFD93D' },
  { id: '4', title: 'Adventurer', description: 'Completed 5 challenges', icon: Zap, color: '#4ECDC4' },
];

const travelStats = [
  { label: 'Countries Visited', value: '12', icon: Globe },
  { label: 'Cities Explored', value: '47', icon: MapPin },
  { label: 'Days Traveled', value: '156', icon: Calendar },
  { label: 'Reviews Written', value: '28', icon: Star },
];

const recentTrips = [
  { id: '1', destination: 'Tokyo, Japan', date: 'Dec 2024', rating: 5 },
  { id: '2', destination: 'Paris, France', date: 'Nov 2024', rating: 4 },
  { id: '3', destination: 'Bali, Indonesia', date: 'Oct 2024', rating: 5 },
];

export default function ProfileScreen() {
  const { user, signOut, session } = useAuth();
  const isAuthenticated = !!user;
  const router = useRouter();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  
  // Settings state
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [locationEnabled, setLocationEnabled] = useState(true);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const handleSettingPress = (settingType: string) => {
    switch (settingType) {
      case 'account':
        Alert.alert(
          'Account Settings',
          'Manage your account information, profile details, and privacy settings.',
          [
            { text: 'Edit Profile', onPress: () => console.log('Edit Profile') },
            { text: 'Change Password', onPress: () => console.log('Change Password') },
            { text: 'Cancel', style: 'cancel' },
          ]
        );
        break;
        
      case 'notifications':
        Alert.alert(
          'Notification Settings',
          'Configure when and how you receive notifications.',
          [
            { 
              text: notificationsEnabled ? 'Disable Notifications' : 'Enable Notifications', 
              onPress: () => setNotificationsEnabled(!notificationsEnabled) 
            },
            { text: 'Customize', onPress: () => console.log('Customize Notifications') },
            { text: 'Cancel', style: 'cancel' },
          ]
        );
        break;
        
      case 'privacy':
        Alert.alert(
          'Privacy & Security',
          'Control your privacy settings and data sharing preferences.',
          [
            { text: 'Privacy Policy', onPress: () => Linking.openURL('https://example.com/privacy') },
            { text: 'Data Settings', onPress: () => console.log('Data Settings') },
            { text: 'Two-Factor Auth', onPress: () => console.log('2FA Settings') },
            { text: 'Cancel', style: 'cancel' },
          ]
        );
        break;
        
      case 'favorites':
        router.push('/favorites' as any);
        break;
        
      case 'help':
        Alert.alert(
          'Help & Support',
          'Get help with using Trajecta or contact our support team.',
          [
            { text: 'FAQ', onPress: () => Linking.openURL('https://example.com/faq') },
            { text: 'Contact Support', onPress: () => Linking.openURL('mailto:support@trajecta.com') },
            { text: 'Tutorial', onPress: () => router.push('/onboarding' as any) },
            { text: 'Cancel', style: 'cancel' },
          ]
        );
        break;
        
      case 'about':
        Alert.alert(
          'About Trajecta',
          'Trajecta v1.0.0\n\nYour ultimate travel companion powered by AI. Plan trips, discover places, and navigate the world with confidence.\n\n© 2024 Trajecta. All rights reserved.',
          [{ text: 'OK' }]
        );
        break;
        
      case 'share':
        Alert.alert(
          'Share Trajecta',
          'Help your friends discover amazing travel experiences!',
          [
            { text: 'Share via Message', onPress: () => console.log('Share Message') },
            { text: 'Share on Social', onPress: () => console.log('Share Social') },
            { text: 'Cancel', style: 'cancel' },
          ]
        );
        break;
    }
  };

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#0B1426', '#1A2332', '#2D3748']} style={styles.background}>
        <SafeAreaView style={styles.safeArea}>
          <ScrollView showsVerticalScrollIndicator={false} style={styles.scrollView}>
            <Animated.View
              style={[
                styles.profileHeader,
                {
                  opacity: fadeAnim,
                  transform: [{ translateY: slideAnim }],
                },
              ]}
            >
              <BlurView intensity={20} style={styles.profileHeaderBlur}>
                <LinearGradient
                  colors={['rgba(0, 212, 255, 0.1)', 'rgba(124, 58, 237, 0.1)']}
                  style={styles.profileHeaderGradient}
                >
                  <View style={styles.profileInfo}>
                    <View style={styles.avatarContainer}>
                      <LinearGradient
                        colors={['#00D4FF', '#7C3AED']}
                        style={styles.avatar}
                      >
                        <Text style={styles.avatarText}>T</Text>
                      </LinearGradient>
                      <TouchableOpacity style={styles.editAvatarButton}>
                        <Camera size={16} color="#FFFFFF" />
                      </TouchableOpacity>
                    </View>
                    
                    <View style={styles.userInfo}>
                      <Text style={styles.userName}>{user?.name || 'Travel Explorer'}</Text>
                      <Text style={styles.userTitle}>{user?.email || 'Digital Nomad'}</Text>
                      <View style={styles.userLocation}>
                        <MapPin size={14} color="#00D4FF" />
                        <Text style={styles.locationText}>Tokyo, Japan</Text>
                      </View>
                    </View>
                  </View>

                  <View style={styles.profileStats}>
                    <View style={styles.statItem}>
                      <Text style={styles.statValue}>4.9</Text>
                      <Text style={styles.statLabel}>Rating</Text>
                    </View>
                    <View style={styles.statDivider} />
                    <View style={styles.statItem}>
                      <Text style={styles.statValue}>{user?.total_distance || '156'}</Text>
                      <Text style={styles.statLabel}>Days</Text>
                    </View>
                    <View style={styles.statDivider} />
                    <View style={styles.statItem}>
                      <Text style={styles.statValue}>{user?.countries_visited || '12'}</Text>
                      <Text style={styles.statLabel}>Countries</Text>
                    </View>
                  </View>
                </LinearGradient>
              </BlurView>
            </Animated.View>

            <Animated.View
              style={[
                styles.section,
                {
                  opacity: fadeAnim,
                  transform: [{ translateY: slideAnim }],
                },
              ]}
            >
              <Text style={styles.sectionTitle}>Travel Statistics</Text>
              <View style={styles.statsGrid}>
                {travelStats.map((stat, index) => {
                  const IconComponent = stat.icon;
                  return (
                    <View key={index} style={styles.statCard}>
                      <BlurView intensity={20} style={styles.statCardBlur}>
                        <View style={styles.statCardContent}>
                          <IconComponent size={24} color="#00D4FF" />
                          <Text style={styles.statCardValue}>{stat.value}</Text>
                          <Text style={styles.statCardLabel}>{stat.label}</Text>
                        </View>
                      </BlurView>
                    </View>
                  );
                })}
              </View>
            </Animated.View>

            <Animated.View
              style={[
                styles.section,
                {
                  opacity: fadeAnim,
                  transform: [{ translateY: slideAnim }],
                },
              ]}
            >
              <Text style={styles.sectionTitle}>Achievements</Text>
              <View style={styles.achievementsGrid}>
                {achievements.map((achievement, index) => {
                  const IconComponent = achievement.icon;
                  return (
                    <TouchableOpacity key={achievement.id} style={styles.achievementCard}>
                      <BlurView intensity={20} style={styles.achievementBlur}>
                        <View style={styles.achievementContent}>
                          <View style={[styles.achievementIcon, { backgroundColor: achievement.color + '20' }]}>
                            <IconComponent size={20} color={achievement.color} />
                          </View>
                          <Text style={styles.achievementTitle}>{achievement.title}</Text>
                          <Text style={styles.achievementDescription}>{achievement.description}</Text>
                        </View>
                      </BlurView>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </Animated.View>

            <Animated.View
              style={[
                styles.section,
                {
                  opacity: fadeAnim,
                  transform: [{ translateY: slideAnim }],
                },
              ]}
            >
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Recent Trips</Text>
                <TouchableOpacity>
                  <Text style={styles.seeAllText}>View All</Text>
                </TouchableOpacity>
              </View>
              
              {recentTrips.map((trip, index) => (
                <TouchableOpacity key={trip.id} style={styles.tripCard}>
                  <BlurView intensity={20} style={styles.tripCardBlur}>
                    <View style={styles.tripCardContent}>
                      <View style={styles.tripInfo}>
                        <Text style={styles.tripDestination}>{trip.destination}</Text>
                        <Text style={styles.tripDate}>{trip.date}</Text>
                      </View>
                      <View style={styles.tripRating}>
                        {Array.from({ length: trip.rating }).map((_, i) => (
                          <Star key={i} size={16} color="#FFD700" />
                        ))}
                      </View>
                    </View>
                  </BlurView>
                </TouchableOpacity>
              ))}
            </Animated.View>

            <Animated.View
              style={[
                styles.section,
                {
                  opacity: fadeAnim,
                  transform: [{ translateY: slideAnim }],
                },
              ]}
            >
              <Text style={styles.sectionTitle}>Settings</Text>
              <View style={styles.settingsContainer}>
                <TouchableOpacity 
                  style={styles.settingItem}
                  onPress={() => handleSettingPress('account')}
                >
                  <View style={styles.settingLeft}>
                    <Settings size={20} color="#00D4FF" />
                    <Text style={styles.settingText}>Account Settings</Text>
                  </View>
                  <ChevronRight size={16} color="rgba(255, 255, 255, 0.5)" />
                </TouchableOpacity>
                
                <View style={styles.settingItem}>
                  <View style={styles.settingLeft}>
                    <Bell size={20} color="#00D4FF" />
                    <Text style={styles.settingText}>Notifications</Text>
                  </View>
                  <Switch
                    value={notificationsEnabled}
                    onValueChange={setNotificationsEnabled}
                    trackColor={{ false: '#4A5568', true: '#00D4FF' }}
                    thumbColor={notificationsEnabled ? '#FFFFFF' : '#CBD5E0'}
                  />
                </View>
                
                <View style={styles.settingItem}>
                  <View style={styles.settingLeft}>
                    <Volume2 size={20} color="#00D4FF" />
                    <Text style={styles.settingText}>Sound Effects</Text>
                  </View>
                  <Switch
                    value={soundEnabled}
                    onValueChange={setSoundEnabled}
                    trackColor={{ false: '#4A5568', true: '#00D4FF' }}
                    thumbColor={soundEnabled ? '#FFFFFF' : '#CBD5E0'}
                  />
                </View>
                
                <View style={styles.settingItem}>
                  <View style={styles.settingLeft}>
                    <MapPin size={20} color="#00D4FF" />
                    <Text style={styles.settingText}>Location Services</Text>
                  </View>
                  <Switch
                    value={locationEnabled}
                    onValueChange={setLocationEnabled}
                    trackColor={{ false: '#4A5568', true: '#00D4FF' }}
                    thumbColor={locationEnabled ? '#FFFFFF' : '#CBD5E0'}
                  />
                </View>
                
                <TouchableOpacity 
                  style={styles.settingItem}
                  onPress={() => handleSettingPress('privacy')}
                >
                  <View style={styles.settingLeft}>
                    <Shield size={20} color="#00D4FF" />
                    <Text style={styles.settingText}>Privacy & Security</Text>
                  </View>
                  <ChevronRight size={16} color="rgba(255, 255, 255, 0.5)" />
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={styles.settingItem}
                  onPress={() => handleSettingPress('favorites')}
                >
                  <View style={styles.settingLeft}>
                    <Heart size={20} color="#00D4FF" />
                    <Text style={styles.settingText}>Favorites</Text>
                  </View>
                  <ChevronRight size={16} color="rgba(255, 255, 255, 0.5)" />
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={styles.settingItem}
                  onPress={() => handleSettingPress('share')}
                >
                  <View style={styles.settingLeft}>
                    <Share size={20} color="#00D4FF" />
                    <Text style={styles.settingText}>Share App</Text>
                  </View>
                  <ChevronRight size={16} color="rgba(255, 255, 255, 0.5)" />
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={styles.settingItem}
                  onPress={() => handleSettingPress('help')}
                >
                  <View style={styles.settingLeft}>
                    <HelpCircle size={20} color="#00D4FF" />
                    <Text style={styles.settingText}>Help & Support</Text>
                  </View>
                  <ChevronRight size={16} color="rgba(255, 255, 255, 0.5)" />
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={styles.settingItem}
                  onPress={() => handleSettingPress('about')}
                >
                  <View style={styles.settingLeft}>
                    <Info size={20} color="#00D4FF" />
                    <Text style={styles.settingText}>About Trajecta</Text>
                  </View>
                  <ChevronRight size={16} color="rgba(255, 255, 255, 0.5)" />
                </TouchableOpacity>
                
                {isAuthenticated ? (
                  <TouchableOpacity 
                    style={[styles.settingItem, styles.logoutItem]} 
                    onPress={async () => {
                      Alert.alert(
                        'Logout',
                        'Are you sure you want to logout?',
                        [
                          { text: 'Cancel', style: 'cancel' },
                          {
                            text: 'Logout',
                            style: 'destructive',
                            onPress: async () => {
                              try {
                                await signOut();
                                router.replace('/auth');
                              } catch (error) {
                                Alert.alert('Error', 'Failed to logout');
                              }
                            }
                          }
                        ]
                      );
                    }}
                  >
                    <View style={styles.settingLeft}>
                      <LogOut size={20} color="#FF6B6B" />
                      <Text style={[styles.settingText, styles.logoutText]}>Logout</Text>
                    </View>
                    <ChevronRight size={16} color="rgba(255, 107, 107, 0.5)" />
                  </TouchableOpacity>
                ) : (
                  <TouchableOpacity 
                    style={styles.settingItem} 
                    onPress={() => router.push('/auth')}
                  >
                    <View style={styles.settingLeft}>
                      <User size={20} color="#00D4FF" />
                      <Text style={styles.settingText}>Login / Sign Up</Text>
                    </View>
                    <ChevronRight size={16} color="rgba(255, 255, 255, 0.5)" />
                  </TouchableOpacity>
                )}
              </View>
            </Animated.View>
          </ScrollView>
        </SafeAreaView>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  background: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  profileHeader: {
    margin: 16,
    borderRadius: 16,
    overflow: 'hidden',
  },
  profileHeaderBlur: {
    borderRadius: 20,
  },
  profileHeaderGradient: {
    padding: 24,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 20,
  },
  profileInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  avatarContainer: {
    position: 'relative',
    marginRight: 16,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  editAvatarButton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#00D4FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  userTitle: {
    fontSize: 16,
    color: '#00D4FF',
    marginBottom: 8,
  },
  userLocation: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  locationText: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.7)',
    marginLeft: 4,
  },
  profileStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  statLabel: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.7)',
    marginTop: 4,
  },
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  section: {
    paddingHorizontal: 16,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  seeAllText: {
    fontSize: 14,
    color: '#00D4FF',
    fontWeight: '600',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statCard: {
    width: (width - 48) / 2,
    marginBottom: 12,
    borderRadius: 12,
    overflow: 'hidden',
  },
  statCardBlur: {
    borderRadius: 16,
  },
  statCardContent: {
    padding: 20,
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 16,
  },
  statCardValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginTop: 8,
  },
  statCardLabel: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.7)',
    marginTop: 4,
    textAlign: 'center',
  },
  achievementsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  achievementCard: {
    width: (width - 48) / 2,
    marginBottom: 12,
    borderRadius: 12,
    overflow: 'hidden',
  },
  achievementBlur: {
    borderRadius: 16,
  },
  achievementContent: {
    padding: 16,
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 16,
  },
  achievementIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  achievementTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  achievementDescription: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.7)',
    textAlign: 'center',
  },
  tripCard: {
    marginBottom: 12,
    borderRadius: 16,
    overflow: 'hidden',
  },
  tripCardBlur: {
    borderRadius: 16,
  },
  tripCardContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 16,
  },
  tripInfo: {
    flex: 1,
  },
  tripDestination: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  tripDate: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.7)',
  },
  tripRating: {
    flexDirection: 'row',
  },
  settingsContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 100,
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  settingText: {
    fontSize: 16,
    color: '#FFFFFF',
    marginLeft: 12,
  },
  logoutItem: {
    borderBottomWidth: 0,
  },
  logoutText: {
    color: '#FF6B6B',
  },
});