import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import {
    Camera,
    Compass,
    Crown,
    Gift,
    MapPin,
    Sparkles,
    Star,
    Target,
    TrendingUp,
    Trophy,
    Users,
    Zap
} from 'lucide-react-native';
import React, { useEffect, useRef, useState } from 'react';
import {
    Animated,
    Dimensions,
    FlatList,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width, height } = Dimensions.get('window');

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  progress: number;
  maxProgress: number;
  points: number;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  unlocked: boolean;
  dateUnlocked?: Date;
}

interface Challenge {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  timeLeft: string;
  progress: number;
  maxProgress: number;
  reward: string;
  difficulty: 'easy' | 'medium' | 'hard' | 'legendary';
}

interface LeaderboardEntry {
  id: string;
  name: string;
  points: number;
  level: number;
  avatar: string;
  rank: number;
  countriesVisited: number;
}

// Floating reward particle
const RewardParticle = ({ delay = 0, color = '#FFD700' }) => {
  const animatedValue = useRef(new Animated.Value(0)).current;
  const opacityValue = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const startAnimation = () => {
      Animated.parallel([
        Animated.timing(animatedValue, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(opacityValue, {
          toValue: 0,
          duration: 2000,
          useNativeDriver: true,
        }),
      ]).start();
    };

    setTimeout(startAnimation, delay);
  }, []);

  const translateY = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -100],
  });

  return (
    <Animated.View
      style={[
        styles.rewardParticle,
        {
          transform: [{ translateY }],
          opacity: opacityValue,
          backgroundColor: color,
        },
      ]}
    >
      <Text style={styles.particleText}>+{Math.floor(Math.random() * 100) + 50}</Text>
    </Animated.View>
  );
};

export default function GamificationScreen() {
  const [activeTab, setActiveTab] = useState<'overview' | 'achievements' | 'challenges' | 'leaderboard'>('overview');
  const [showRewardParticles, setShowRewardParticles] = useState(false);
  const [userStats, setUserStats] = useState({
    level: 12,
    points: 8750,
    nextLevelPoints: 10000,
    streak: 7,
    countriesVisited: 23,
    photosShared: 156,
    friendsReferred: 8,
  });

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const levelProgressAnim = useRef(new Animated.Value(0)).current;

  const achievements: Achievement[] = [
    {
      id: '1',
      title: 'Globe Trotter',
      description: 'Visit 25 countries',
      icon: <Trophy size={24} color="#FFD700" />,
      progress: 23,
      maxProgress: 25,
      points: 500,
      rarity: 'epic',
      unlocked: false,
    },
    {
      id: '2',
      title: 'Social Explorer',
      description: 'Share 100 travel photos',
      icon: <Camera size={24} color="#FF6B6B" />,
      progress: 156,
      maxProgress: 100,
      points: 200,
      rarity: 'rare',
      unlocked: true,
      dateUnlocked: new Date('2024-01-15'),
    },
    {
      id: '3',
      title: 'Journey Master',
      description: 'Complete 50 trips',
      icon: <Compass size={24} color="#4ECDC4" />,
      progress: 47,
      maxProgress: 50,
      points: 750,
      rarity: 'legendary',
      unlocked: false,
    },
  ];

  const challenges: Challenge[] = [
    {
      id: '1',
      title: 'Weekend Explorer',
      description: 'Visit 3 new places this weekend',
      icon: <MapPin size={20} color="white" />,
      timeLeft: '2d 14h',
      progress: 1,
      maxProgress: 3,
      reward: '250 XP + Rare Badge',
      difficulty: 'medium',
    },
    {
      id: '2',
      title: 'Photo Hunt',
      description: 'Take 10 photos at landmark locations',
      icon: <Camera size={20} color="white" />,
      timeLeft: '5d 8h',
      progress: 6,
      maxProgress: 10,
      reward: '150 XP + Filter Pack',
      difficulty: 'easy',
    },
    {
      id: '3',
      title: 'Social Butterfly',
      description: 'Connect with 5 fellow travelers',
      icon: <Users size={20} color="white" />,
      timeLeft: '1d 3h',
      progress: 3,
      maxProgress: 5,
      reward: '500 XP + Premium Features',
      difficulty: 'hard',
    },
  ];

  const leaderboard: LeaderboardEntry[] = [
    { id: '1', name: 'Alex Chen', points: 15420, level: 18, avatar: '🚀', rank: 1, countriesVisited: 45 },
    { id: '2', name: 'Sarah Kim', points: 12890, level: 16, avatar: '✈️', rank: 2, countriesVisited: 38 },
    { id: '3', name: 'You', points: 8750, level: 12, avatar: '🌟', rank: 3, countriesVisited: 23 },
    { id: '4', name: 'Mike Johnson', points: 7650, level: 11, avatar: '🏔️', rank: 4, countriesVisited: 19 },
  ];

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 50,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start();

    // Level progress animation
    Animated.timing(levelProgressAnim, {
      toValue: userStats.points / userStats.nextLevelPoints,
      duration: 1500,
      useNativeDriver: false,
    }).start();

    // Pulse animation
    const pulseAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    );
    pulseAnimation.start();

    return () => pulseAnimation.stop();
  }, []);

  const getRarityColor = (rarity: string): [string, string] => {
    switch (rarity) {
      case 'common': return ['#9CA3AF', '#6B7280'];
      case 'rare': return ['#3B82F6', '#1D4ED8'];
      case 'epic': return ['#8B5CF6', '#7C3AED'];
      case 'legendary': return ['#F59E0B', '#D97706'];
      default: return ['#9CA3AF', '#6B7280'];
    }
  };

  const getDifficultyColor = (difficulty: string): [string, string] => {
    switch (difficulty) {
      case 'easy': return ['#10B981', '#059669'];
      case 'medium': return ['#F59E0B', '#D97706'];
      case 'hard': return ['#EF4444', '#DC2626'];
      case 'legendary': return ['#8B5CF6', '#7C3AED'];
      default: return ['#6B7280', '#4B5563'];
    }
  };

  const triggerRewardParticles = () => {
    setShowRewardParticles(true);
    setTimeout(() => setShowRewardParticles(false), 2000);
  };

  const renderOverview = () => (
    <ScrollView showsVerticalScrollIndicator={false}>
      {/* User Level Card */}
      <Animated.View
        style={[
          styles.levelCard,
          {
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }],
          },
        ]}
      >
        <LinearGradient
          colors={['#667EEA', '#764BA2']}
          style={styles.levelCardGradient}
        >
          <View style={styles.levelHeader}>
            <Animated.View
              style={[
                styles.levelBadge,
                {
                  transform: [{ scale: pulseAnim }],
                },
              ]}
            >
              <Crown size={32} color="#FFD700" />
            </Animated.View>
            <View style={styles.levelInfo}>
              <Text style={styles.levelNumber}>Level {userStats.level}</Text>
              <Text style={styles.pointsText}>{userStats.points.toLocaleString()} XP</Text>
            </View>
          </View>
          
          <View style={styles.progressContainer}>
            <View style={styles.progressBar}>
              <Animated.View
                style={[
                  styles.progressFill,
                  {
                    width: levelProgressAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: ['0%', '100%'],
                    }),
                  },
                ]}
              />
            </View>
            <Text style={styles.progressText}>
              {userStats.nextLevelPoints - userStats.points} XP to Level {userStats.level + 1}
            </Text>
          </View>
        </LinearGradient>
      </Animated.View>

      {/* Quick Stats */}
      <View style={styles.statsGrid}>
        <View style={styles.statCard}>
          <BlurView intensity={20} style={styles.statCardBlur}>
            <Zap size={24} color="#F59E0B" />
            <Text style={styles.statNumber}>{userStats.streak}</Text>
            <Text style={styles.statLabel}>Day Streak</Text>
          </BlurView>
        </View>
        
        <View style={styles.statCard}>
          <BlurView intensity={20} style={styles.statCardBlur}>
            <MapPin size={24} color="#10B981" />
            <Text style={styles.statNumber}>{userStats.countriesVisited}</Text>
            <Text style={styles.statLabel}>Countries</Text>
          </BlurView>
        </View>
        
        <View style={styles.statCard}>
          <BlurView intensity={20} style={styles.statCardBlur}>
            <Users size={24} color="#3B82F6" />
            <Text style={styles.statNumber}>{userStats.friendsReferred}</Text>
            <Text style={styles.statLabel}>Friends</Text>
          </BlurView>
        </View>
      </View>

      {/* Recent Achievements */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>🏆 Recent Achievements</Text>
        <TouchableOpacity onPress={() => setActiveTab('achievements')}>
          <Text style={styles.seeAllText}>See All</Text>
        </TouchableOpacity>
      </View>
      
      {achievements.slice(0, 2).map((achievement) => (
        <TouchableOpacity
          key={achievement.id}
          style={styles.achievementCard}
          onPress={triggerRewardParticles}
        >
          <BlurView intensity={20} style={styles.achievementBlur}>
            <LinearGradient
              colors={getRarityColor(achievement.rarity) as [string, string]}
              style={styles.achievementIcon}
            >
              {achievement.icon}
            </LinearGradient>
            
            <View style={styles.achievementInfo}>
              <Text style={styles.achievementTitle}>{achievement.title}</Text>
              <Text style={styles.achievementDesc}>{achievement.description}</Text>
              
              <View style={styles.achievementProgress}>
                <View style={styles.progressBarSmall}>
                  <View
                    style={[
                      styles.progressFillSmall,
                      {
                        width: `${(achievement.progress / achievement.maxProgress) * 100}%`,
                      },
                    ]}
                  />
                </View>
                <Text style={styles.progressTextSmall}>
                  {achievement.progress}/{achievement.maxProgress}
                </Text>
              </View>
            </View>
            
            <View style={styles.achievementPoints}>
              <Star size={16} color="#FFD700" />
              <Text style={styles.pointsValue}>{achievement.points}</Text>
            </View>
          </BlurView>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );

  const renderTabContent = () => {
    switch (activeTab) {
      case 'overview':
        return renderOverview();
      case 'achievements':
        return (
          <FlatList
            data={achievements}
            renderItem={({ item }) => (
              <TouchableOpacity style={styles.achievementCard}>
                <BlurView intensity={20} style={styles.achievementBlur}>
                  <LinearGradient
                    colors={getRarityColor(item.rarity) as [string, string]}
                    style={styles.achievementIcon}
                  >
                    {item.icon}
                  </LinearGradient>
                  
                  <View style={styles.achievementInfo}>
                    <Text style={styles.achievementTitle}>{item.title}</Text>
                    <Text style={styles.achievementDesc}>{item.description}</Text>
                    
                    <View style={styles.achievementProgress}>
                      <View style={styles.progressBarSmall}>
                        <View
                          style={[
                            styles.progressFillSmall,
                            {
                              width: `${(item.progress / item.maxProgress) * 100}%`,
                            },
                          ]}
                        />
                      </View>
                      <Text style={styles.progressTextSmall}>
                        {item.progress}/{item.maxProgress}
                      </Text>
                    </View>
                  </View>
                  
                  <View style={styles.achievementPoints}>
                    <Star size={16} color="#FFD700" />
                    <Text style={styles.pointsValue}>{item.points}</Text>
                  </View>
                </BlurView>
              </TouchableOpacity>
            )}
            keyExtractor={(item) => item.id}
            showsVerticalScrollIndicator={false}
          />
        );
      case 'challenges':
        return (
          <FlatList
            data={challenges}
            renderItem={({ item }) => (
              <TouchableOpacity style={styles.challengeCard}>
                <BlurView intensity={20} style={styles.challengeBlur}>
                  <View style={styles.challengeHeader}>
                    <LinearGradient
                      colors={getDifficultyColor(item.difficulty) as [string, string]}
                      style={styles.challengeIcon}
                    >
                      {item.icon}
                    </LinearGradient>
                    
                    <View style={styles.challengeInfo}>
                      <Text style={styles.challengeTitle}>{item.title}</Text>
                      <Text style={styles.challengeDesc}>{item.description}</Text>
                    </View>
                    
                    <View style={styles.timeLeft}>
                      <Text style={styles.timeLeftText}>{item.timeLeft}</Text>
                    </View>
                  </View>
                  
                  <View style={styles.challengeProgress}>
                    <View style={styles.progressBarMedium}>
                      <LinearGradient
                        colors={getDifficultyColor(item.difficulty) as [string, string] as [string, string]}
                        style={[
                          styles.progressFillMedium,
                          {
                            width: `${(item.progress / item.maxProgress) * 100}%`,
                          },
                        ]}
                      />
                    </View>
                    <Text style={styles.challengeProgressText}>
                      {item.progress}/{item.maxProgress} completed
                    </Text>
                  </View>
                  
                  <View style={styles.challengeReward}>
                    <Gift size={16} color="#F59E0B" />
                    <Text style={styles.rewardText}>{item.reward}</Text>
                  </View>
                </BlurView>
              </TouchableOpacity>
            )}
            keyExtractor={(item) => item.id}
            showsVerticalScrollIndicator={false}
          />
        );
      case 'leaderboard':
        return (
          <FlatList
            data={leaderboard}
            renderItem={({ item }) => (
              <View style={styles.leaderboardCard}>
                <BlurView intensity={20} style={styles.leaderboardBlur}>
                  <View style={styles.rankBadge}>
                    <Text style={styles.rankText}>#{item.rank}</Text>
                  </View>
                  
                  <Text style={styles.avatarText}>{item.avatar}</Text>
                  
                  <View style={styles.playerInfo}>
                    <Text style={[styles.playerName, item.name === 'You' && styles.youText]}>
                      {item.name}
                    </Text>
                    <Text style={styles.playerStats}>
                      Level {item.level} • {item.countriesVisited} countries
                    </Text>
                  </View>
                  
                  <View style={styles.playerPoints}>
                    <Star size={16} color="#FFD700" />
                    <Text style={styles.pointsLeaderboard}>{item.points.toLocaleString()}</Text>
                  </View>
                </BlurView>
              </View>
            )}
            keyExtractor={(item) => item.id}
            showsVerticalScrollIndicator={false}
          />
        );
      default:
        return renderOverview();
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={['#0B1426', '#1A2332', '#2D3748']}
        style={styles.background}
      >
        {/* Reward Particles */}
        {showRewardParticles && (
          <>
            {[...Array(5)].map((_, i) => (
              <RewardParticle key={i} delay={i * 200} />
            ))}
          </>
        )}
        
        {/* Header */}
        <Animated.View
          style={[
            styles.header,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          <BlurView intensity={20} style={styles.headerBlur}>
            <View style={styles.headerContent}>
              <Sparkles size={24} color="#FFD700" />
              <Text style={styles.headerTitle}>Gamification Hub</Text>
              <Target size={24} color="#00D4FF" />
            </View>
          </BlurView>
        </Animated.View>

        {/* Tab Bar */}
        <View style={styles.tabBar}>
          {[
            { key: 'overview', label: 'Overview', icon: <TrendingUp size={16} color="white" /> },
            { key: 'achievements', label: 'Achievements', icon: <Trophy size={16} color="white" /> },
            { key: 'challenges', label: 'Challenges', icon: <Target size={16} color="white" /> },
            { key: 'leaderboard', label: 'Leaderboard', icon: <Crown size={16} color="white" /> },
          ].map((tab) => (
            <TouchableOpacity
              key={tab.key}
              style={[
                styles.tabButton,
                activeTab === tab.key && styles.activeTab,
              ]}
              onPress={() => setActiveTab(tab.key as any)}
            >
              {activeTab === tab.key ? (
                <LinearGradient
                  colors={['#00D4FF', '#7C3AED']}
                  style={styles.activeTabGradient}
                >
                  {tab.icon}
                  <Text style={styles.activeTabText}>{tab.label}</Text>
                </LinearGradient>
              ) : (
                <>
                  {tab.icon}
                  <Text style={styles.tabText}>{tab.label}</Text>
                </>
              )}
            </TouchableOpacity>
          ))}
        </View>

        {/* Content */}
        <View style={styles.content}>
          {renderTabContent()}
        </View>
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  background: {
    flex: 1,
  },
  rewardParticle: {
    position: 'absolute',
    width: 60,
    height: 30,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    left: width / 2 - 30,
    top: height / 2,
    zIndex: 1000,
  },
  particleText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 12,
  },
  headerBlur: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
    marginHorizontal: 12,
  },
  tabBar: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
    marginHorizontal: 4,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  activeTab: {
    backgroundColor: 'transparent',
  },
  activeTabGradient: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
  },
  tabText: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 12,
    fontWeight: '500',
    marginTop: 4,
  },
  activeTabText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 6,
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
  },
  levelCard: {
    marginBottom: 20,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#667EEA',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 12,
  },
  levelCardGradient: {
    padding: 20,
  },
  levelHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  levelBadge: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255, 215, 0, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  levelInfo: {
    flex: 1,
  },
  levelNumber: {
    fontSize: 28,
    fontWeight: 'bold',
    color: 'white',
  },
  pointsText: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 4,
  },
  progressContainer: {
    marginTop: 16,
  },
  progressBar: {
    height: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#FFD700',
    borderRadius: 4,
  },
  progressText: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 14,
    marginTop: 8,
    textAlign: 'center',
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    marginHorizontal: 4,
    borderRadius: 16,
    overflow: 'hidden',
  },
  statCardBlur: {
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  statNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
    marginVertical: 8,
  },
  statLabel: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.7)',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
  },
  seeAllText: {
    color: '#00D4FF',
    fontSize: 14,
    fontWeight: '600',
  },
  achievementCard: {
    marginBottom: 16,
    borderRadius: 16,
    overflow: 'hidden',
  },
  achievementBlur: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  achievementIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  achievementInfo: {
    flex: 1,
  },
  achievementTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 4,
  },
  achievementDesc: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.7)',
    marginBottom: 8,
  },
  achievementProgress: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  progressBarSmall: {
    flex: 1,
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 2,
    marginRight: 8,
  },
  progressFillSmall: {
    height: '100%',
    backgroundColor: '#00D4FF',
    borderRadius: 2,
  },
  progressTextSmall: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.7)',
  },
  achievementPoints: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  pointsValue: {
    color: '#FFD700',
    fontSize: 14,
    fontWeight: 'bold',
    marginLeft: 4,
  },
  challengeCard: {
    marginBottom: 16,
    borderRadius: 16,
    overflow: 'hidden',
  },
  challengeBlur: {
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  challengeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  challengeIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  challengeInfo: {
    flex: 1,
  },
  challengeTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 4,
  },
  challengeDesc: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.7)',
  },
  timeLeft: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  timeLeftText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  challengeProgress: {
    marginBottom: 12,
  },
  progressBarMedium: {
    height: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 3,
    marginBottom: 8,
  },
  progressFillMedium: {
    height: '100%',
    borderRadius: 3,
  },
  challengeProgressText: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.7)',
  },
  challengeReward: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(245, 158, 11, 0.1)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  rewardText: {
    color: '#F59E0B',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },
  leaderboardCard: {
    marginBottom: 12,
    borderRadius: 16,
    overflow: 'hidden',
  },
  leaderboardBlur: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  rankBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FFD700',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  rankText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#0B1426',
  },
  avatarText: {
    fontSize: 24,
    marginRight: 12,
  },
  playerInfo: {
    flex: 1,
  },
  playerName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 4,
  },
  youText: {
    color: '#00D4FF',
  },
  playerStats: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.7)',
  },
  playerPoints: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  pointsLeaderboard: {
    color: '#FFD700',
    fontSize: 14,
    fontWeight: 'bold',
    marginLeft: 4,
  },
});
