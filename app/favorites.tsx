import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { ArrowLeft, Clock, Heart, MapPin, Plus, Share, Star, Trash2 } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import {
    Alert,
    Animated,
    Dimensions,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

interface FavoriteItem {
  id: string;
  name: string;
  location: string;
  type: 'restaurant' | 'attraction' | 'hotel' | 'activity';
  rating: number;
  image?: string;
  description: string;
  dateAdded: Date;
}

const mockFavorites: FavoriteItem[] = [
  {
    id: '1',
    name: 'Senso-ji Temple',
    location: 'Asakusa, Tokyo',
    type: 'attraction',
    rating: 4.8,
    description: 'Ancient Buddhist temple with stunning architecture',
    dateAdded: new Date('2024-01-15'),
  },
  {
    id: '2',
    name: 'Ramen Yokocho',
    location: 'Shibuya, Tokyo',
    type: 'restaurant',
    rating: 4.6,
    description: 'Authentic ramen street with traditional flavors',
    dateAdded: new Date('2024-01-10'),
  },
  {
    id: '3',
    name: 'Tokyo Skytree',
    location: 'Sumida, Tokyo',
    type: 'attraction',
    rating: 4.7,
    description: 'Tallest tower in Japan with panoramic city views',
    dateAdded: new Date('2024-01-08'),
  },
  {
    id: '4',
    name: 'Karaoke Paradise',
    location: 'Harajuku, Tokyo',
    type: 'activity',
    rating: 4.5,
    description: 'Premium karaoke experience with private rooms',
    dateAdded: new Date('2024-01-05'),
  },
];

const getTypeColor = (type: string) => {
  switch (type) {
    case 'restaurant': return '#FF6B6B';
    case 'attraction': return '#4ECDC4';
    case 'hotel': return '#FFD93D';
    case 'activity': return '#A8E6CF';
    default: return '#00D4FF';
  }
};

export default function FavoritesScreen() {
  const [favorites, setFavorites] = useState<FavoriteItem[]>(mockFavorites);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 500,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const filteredFavorites = selectedCategory === 'all' 
    ? favorites 
    : favorites.filter(item => item.type === selectedCategory);

  const categories = [
    { id: 'all', name: 'All', count: favorites.length },
    { id: 'restaurant', name: 'Restaurants', count: favorites.filter(f => f.type === 'restaurant').length },
    { id: 'attraction', name: 'Attractions', count: favorites.filter(f => f.type === 'attraction').length },
    { id: 'hotel', name: 'Hotels', count: favorites.filter(f => f.type === 'hotel').length },
    { id: 'activity', name: 'Activities', count: favorites.filter(f => f.type === 'activity').length },
  ];

  const removeFavorite = (id: string) => {
    Alert.alert(
      'Remove Favorite',
      'Are you sure you want to remove this item from your favorites?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => {
            setFavorites(prev => prev.filter(item => item.id !== id));
          }
        }
      ]
    );
  };

  const shareFavorite = (item: FavoriteItem) => {
    Alert.alert(
      'Share Favorite',
      `Share "${item.name}" with friends?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Share', onPress: () => console.log('Sharing:', item.name) }
      ]
    );
  };

  const renderFavoriteItem = (item: FavoriteItem, index: number) => (
    <Animated.View
      key={item.id}
      style={[
        styles.favoriteItem,
        {
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }],
        },
      ]}
    >
      <BlurView intensity={20} style={styles.itemBlur}>
        <TouchableOpacity style={styles.itemContent}>
          <View style={styles.itemHeader}>
            <View style={styles.itemInfo}>
              <Text style={styles.itemName}>{item.name}</Text>
              <View style={styles.itemLocation}>
                <MapPin size={14} color="#00D4FF" />
                <Text style={styles.locationText}>{item.location}</Text>
              </View>
            </View>
            
            <View style={[styles.typeIndicator, { backgroundColor: getTypeColor(item.type) + '20' }]}>
              <Text style={[styles.typeText, { color: getTypeColor(item.type) }]}>
                {item.type}
              </Text>
            </View>
          </View>

          <Text style={styles.itemDescription}>{item.description}</Text>

          <View style={styles.itemFooter}>
            <View style={styles.ratingContainer}>
              <Star size={16} color="#FFD700" fill="#FFD700" />
              <Text style={styles.ratingText}>{item.rating}</Text>
            </View>

            <View style={styles.dateContainer}>
              <Clock size={14} color="rgba(255, 255, 255, 0.5)" />
              <Text style={styles.dateText}>
                {item.dateAdded.toLocaleDateString()}
              </Text>
            </View>

            <View style={styles.actionButtons}>
              <TouchableOpacity
                style={styles.actionButton}
                onPress={() => shareFavorite(item)}
              >
                <Share size={16} color="#00D4FF" />
              </TouchableOpacity>
              
              <TouchableOpacity
                style={styles.actionButton}
                onPress={() => removeFavorite(item.id)}
              >
                <Trash2 size={16} color="#FF6B6B" />
              </TouchableOpacity>
            </View>
          </View>
        </TouchableOpacity>
      </BlurView>
    </Animated.View>
  );

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#0B1426', '#1A2332', '#2D3748']} style={styles.background}>
        <SafeAreaView style={styles.safeArea}>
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
                <TouchableOpacity
                  style={styles.backButton}
                  onPress={() => router.back()}
                >
                  <ArrowLeft size={24} color="#FFFFFF" />
                </TouchableOpacity>
                
                <View style={styles.headerTextContainer}>
                  <Text style={styles.headerTitle}>My Favorites</Text>
                  <Text style={styles.headerSubtitle}>
                    {favorites.length} saved places
                  </Text>
                </View>

                <TouchableOpacity style={styles.addButton}>
                  <Plus size={24} color="#00D4FF" />
                </TouchableOpacity>
              </View>
            </BlurView>
          </Animated.View>

          {/* Categories */}
          <Animated.View
            style={[
              styles.categoriesContainer,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }],
              },
            ]}
          >
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.categoriesContent}
            >
              {categories.map((category) => (
                <TouchableOpacity
                  key={category.id}
                  style={[
                    styles.categoryButton,
                    selectedCategory === category.id && styles.activeCategoryButton,
                  ]}
                  onPress={() => setSelectedCategory(category.id)}
                >
                  <Text
                    style={[
                      styles.categoryText,
                      selectedCategory === category.id && styles.activeCategoryText,
                    ]}
                  >
                    {category.name}
                  </Text>
                  <Text
                    style={[
                      styles.categoryCount,
                      selectedCategory === category.id && styles.activeCategoryCount,
                    ]}
                  >
                    {category.count}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </Animated.View>

          {/* Favorites List */}
          <ScrollView 
            style={styles.favoritesList}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.favoritesContent}
          >
            {filteredFavorites.length > 0 ? (
              filteredFavorites.map((item, index) => renderFavoriteItem(item, index))
            ) : (
              <Animated.View
                style={[
                  styles.emptyState,
                  {
                    opacity: fadeAnim,
                    transform: [{ translateY: slideAnim }],
                  },
                ]}
              >
                <Heart size={64} color="rgba(255, 255, 255, 0.3)" />
                <Text style={styles.emptyTitle}>No favorites yet</Text>
                <Text style={styles.emptySubtitle}>
                  Start exploring and save your favorite places!
                </Text>
                <TouchableOpacity
                  style={styles.exploreButton}
                  onPress={() => router.push('/(tabs)/explore')}
                >
                  <LinearGradient
                    colors={['#00D4FF', '#7C3AED']}
                    style={styles.exploreButtonGradient}
                  >
                    <Text style={styles.exploreButtonText}>Explore Places</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </Animated.View>
            )}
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
  header: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 16,
  },
  headerBlur: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  headerTextContainer: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#00D4FF',
    marginTop: 2,
  },
  addButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0, 212, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  categoriesContainer: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  categoriesContent: {
    paddingRight: 16,
  },
  categoryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 12,
  },
  activeCategoryButton: {
    backgroundColor: 'rgba(0, 212, 255, 0.2)',
    borderColor: 'rgba(0, 212, 255, 0.5)',
  },
  categoryText: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.7)',
    fontWeight: '600',
    marginRight: 6,
  },
  activeCategoryText: {
    color: '#FFFFFF',
  },
  categoryCount: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.5)',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 2,
    minWidth: 20,
    textAlign: 'center',
  },
  activeCategoryCount: {
    color: '#00D4FF',
    backgroundColor: 'rgba(0, 212, 255, 0.2)',
  },
  favoritesList: {
    flex: 1,
    paddingHorizontal: 16,
  },
  favoritesContent: {
    paddingBottom: 100,
  },
  favoriteItem: {
    marginBottom: 16,
    borderRadius: 16,
    overflow: 'hidden',
  },
  itemBlur: {
    borderRadius: 16,
  },
  itemContent: {
    padding: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 16,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  itemInfo: {
    flex: 1,
    marginRight: 12,
  },
  itemName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  itemLocation: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  locationText: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.7)',
    marginLeft: 4,
  },
  typeIndicator: {
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  typeText: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  itemDescription: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    lineHeight: 20,
    marginBottom: 12,
  },
  itemFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    fontSize: 14,
    color: '#FFFFFF',
    fontWeight: '600',
    marginLeft: 4,
  },
  dateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dateText: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.5)',
    marginLeft: 4,
  },
  actionButtons: {
    flexDirection: 'row',
  },
  actionButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 80,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.7)',
    textAlign: 'center',
    marginBottom: 32,
    paddingHorizontal: 40,
  },
  exploreButton: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  exploreButtonGradient: {
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  exploreButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
});