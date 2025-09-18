import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ImageBackground,
  Dimensions,
  Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Search,
  Filter,
  MapPin,
  Star,
  Clock,
  Heart,
  Navigation,
  Zap,
} from 'lucide-react-native';

const { width } = Dimensions.get('window');

type CategoryTab = { id: string; name: string; color: string };

const defaultCategories: CategoryTab[] = [
  { id: 'all', name: 'All', color: '#00D4FF' },
  { id: 'restaurants', name: 'Food', color: '#FF6B6B' },
  { id: 'attractions', name: 'Sights', color: '#4ECDC4' },
  { id: 'activities', name: 'Activities', color: '#FFD93D' },
  { id: 'nightlife', name: 'Nightlife', color: '#A8E6CF' },
];

const nearbyPlaces = [
  {
    id: '1',
    name: 'Senso-ji Temple',
    category: 'attractions',
    image: 'https://images.unsplash.com/photo-1545569341-9eb8b30979d9?w=400&q=80',
    rating: 4.8,
    distance: '0.3 km',
    price: 'Free',
    description: 'Ancient Buddhist temple in Asakusa',
    tags: ['Historic', 'Cultural', 'Photography'],
    openNow: true,
  },
  {
    id: '2',
    name: 'Ramen Yokocho',
    category: 'restaurants',
    image: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=400&q=80',
    rating: 4.6,
    distance: '0.5 km',
    price: '¥¥',
    description: 'Authentic ramen alley with 8 shops',
    tags: ['Ramen', 'Local', 'Authentic'],
    openNow: true,
  },
  {
    id: '3',
    name: 'Tokyo Skytree',
    category: 'attractions',
    image: 'https://images.unsplash.com/photo-1513407030348-c983a97b98d8?w=400&q=80',
    rating: 4.7,
    distance: '1.2 km',
    price: '¥¥¥',
    description: 'Iconic tower with panoramic city views',
    tags: ['Views', 'Modern', 'Photography'],
    openNow: true,
  },
  {
    id: '4',
    name: 'Shibuya Crossing',
    category: 'attractions',
    image: 'https://images.unsplash.com/photo-1542051841857-5f90071e7989?w=400&q=80',
    rating: 4.5,
    distance: '2.1 km',
    price: 'Free',
    description: "World's busiest pedestrian crossing",
    tags: ['Iconic', 'Urban', 'Experience'],
    openNow: true,
  },
];

export default function ExploreScreen() {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [categories, setCategories] = useState<CategoryTab[]>(defaultCategories);

  const fetchCategories = useCallback(async () => {
    try {
      const res = await fetch('https://toolkit.rork.com/text/llm/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [
            { role: 'system', content: 'Return 6 travel discovery tabs as JSON array with keys: id (slug), name (short), color (hex). Only JSON.' },
            { role: 'user', content: 'Travel discovery categories by theme and vibe.' }
          ]
        })
      });
      const data = await res.json();
      let parsed: CategoryTab[] = [];
      try {
        parsed = JSON.parse(data.completion ?? '[]');
      } catch {
        parsed = [];
      }
      if (Array.isArray(parsed) && parsed.length > 0) {
        setCategories(parsed.slice(0, 6));
      }
    } catch (e) {
      console.log('Failed to fetch categories, using defaults', e);
    }
  }, []);

  useEffect(() => { fetchCategories(); }, [fetchCategories]);

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filteredPlaces, setFilteredPlaces] = useState(nearbyPlaces);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const shimmerAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.95)).current;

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
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }),
    ]).start();

    const shimmerAnimation = Animated.loop(
      Animated.timing(shimmerAnim, {
        toValue: 1,
        duration: 2000,
        useNativeDriver: true,
      })
    );
    shimmerAnimation.start();

    return () => shimmerAnimation.stop();
  }, []);

  useEffect(() => {
    let filtered = nearbyPlaces;
    
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(place => place.category === selectedCategory);
    }
    
    if (searchQuery) {
      filtered = filtered.filter(place =>
        place.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        place.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        place.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    }
    
    setFilteredPlaces(filtered);
  }, [selectedCategory, searchQuery]);

  const renderPlaceCard = (place: any, index: number) => (
    <Animated.View
      key={place.id}
      style={[
        styles.placeCard,
        {
          opacity: fadeAnim,
          transform: [
            { translateY: slideAnim }, // simpler & safe
          ],
        },
      ]}
    >
      <TouchableOpacity
        testID={`explore-place-${place.id}`}
        style={styles.placeCardContent}
        onPress={() => {
          try {
            const cityGuess = (String(place.name)).split(',')[0];
            const q = (cityGuess || String(place.name)).slice(0, 80);
            const { router } = require('expo-router');
            router.push({ pathname: '/trip-planner', params: { q } });
          } catch (e) {
            console.log('Navigate to planner failed', e);
          }
        }}
      >
        <ImageBackground
          source={{ uri: place.image }}
          style={styles.placeImage}
          imageStyle={styles.placeImageStyle}
        >
          <LinearGradient
            colors={['transparent', 'rgba(0, 0, 0, 0.7)']}
            style={styles.placeImageOverlay}
          >
            <View style={styles.placeImageContent}>
              <TouchableOpacity style={styles.favoriteButton}>
                <BlurView intensity={20} style={styles.favoriteBlur}>
                  <LinearGradient
                    colors={['rgba(255, 107, 107, 0.8)', 'rgba(255, 142, 83, 0.8)']}
                    style={styles.favoriteGradient}
                  >
                    <Heart size={16} color="#FFFFFF" />
                  </LinearGradient>
                </BlurView>
              </TouchableOpacity>
              
              <View style={styles.placeImageInfo}>
                <View style={styles.placeStatus}>
                  <View style={[styles.statusDot, place.openNow && styles.openDot]} />
                  <Text style={styles.statusText}>
                    {place.openNow ? 'Open now' : 'Closed'}
                  </Text>
                </View>
              </View>
            </View>
          </LinearGradient>
        </ImageBackground>

        <View style={styles.placeInfo}>
          <View style={styles.placeHeader}>
            <Text style={styles.placeName}>{place.name}</Text>
            <View style={styles.placeRating}>
              <Star size={14} color="#FFD700" />
              <Text style={styles.ratingText}>{place.rating}</Text>
            </View>
          </View>

          <Text style={styles.placeDescription}>{place.description}</Text>

          <View style={styles.placeTags}>
            {place.tags.slice(0, 3).map((tag: string, idx: number) => (
              <View key={idx} style={styles.tag}>
                <Text style={styles.tagText}>{tag}</Text>
              </View>
            ))}
          </View>

          <View style={styles.placeFooter}>
            <View style={styles.placeDetails}>
              <View style={styles.placeDetail}>
                <MapPin size={14} color="#00D4FF" />
                <Text style={styles.detailText}>{place.distance}</Text>
              </View>
              <View style={styles.placeDetail}>
                <Clock size={14} color="#00D4FF" />
                <Text style={styles.detailText}>{place.price}</Text>
              </View>
            </View>

            <TouchableOpacity
              testID={`explore-navigate-${place.id}`}
              style={styles.navigateButton}
              onPress={() => {
                try {
                  const cityGuess = (String(place.name)).split(',')[0];
                  const q = (cityGuess || String(place.name)).slice(0, 80);
                  const { router } = require('expo-router');
                  router.push({ pathname: '/trip-planner', params: { q } });
                } catch (e) { console.log('Navigate failed', e); }
              }}
            >
              <LinearGradient
                colors={['#00D4FF', '#7C3AED']}
                style={styles.navigateGradient}
              >
                <Navigation size={16} color="#FFFFFF" />
                <Animated.View
                  style={[
                    styles.navigateShimmer,
                    {
                      opacity: shimmerAnim.interpolate({
                        inputRange: [0, 0.5, 1],
                        outputRange: [0, 0.5, 0],
                      }),
                    },
                  ]}
                />
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#0B1426', '#1A2332', '#2D3748']} style={styles.background}>
        <SafeAreaView style={styles.safeArea}>
          <Animated.View
            style={[
              styles.header,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }],
              },
            ]}
          >
            <Text style={styles.headerTitle}>Explore Nearby</Text>
            <Text style={styles.headerSubtitle}>Discover amazing places around you</Text>

            <Animated.View
              style={[
                styles.searchContainer,
                {
                  transform: [{ scale: scaleAnim }],
                },
              ]}
            >
              <BlurView intensity={20} style={styles.searchBlur}>
                <LinearGradient
                  colors={['rgba(0, 212, 255, 0.05)', 'rgba(124, 58, 237, 0.05)']}
                  style={styles.searchGradient}
                >
                  <View style={styles.searchContent}>
                    <Search size={20} color="rgba(255, 255, 255, 0.6)" />
                    <TextInput
                      style={styles.searchInput}
                      placeholder="Search places, food, activities..."
                      placeholderTextColor="rgba(255, 255, 255, 0.5)"
                      value={searchQuery}
                      onChangeText={setSearchQuery}
                    />
                    <TouchableOpacity style={styles.filterButton}>
                      <LinearGradient
                        colors={['#00D4FF', '#7C3AED']}
                        style={styles.filterGradient}
                      >
                        <Filter size={16} color="#FFFFFF" />
                      </LinearGradient>
                    </TouchableOpacity>
                  </View>
                </LinearGradient>
              </BlurView>
            </Animated.View>
          </Animated.View>

          <Animated.View
            style={[
              styles.categoriesContainer,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }],
              },
            ]}
          >
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {categories.map((category) => {
                const isSelected = selectedCategory === category.id;
                return (
                  <TouchableOpacity
                    key={category.id}
                    testID={`explore-tab-${category.id}`}
                    style={[styles.categoryButton, isSelected && styles.selectedCategory]}
                    onPress={() => {
                      setSelectedCategory(category.id);
                      try {
                        const { router } = require('expo-router');
                        router.push({ pathname: '/trip-planner', params: { q: category.name } });
                      } catch {}
                    }}
                  >
                    {isSelected ? (
                      <LinearGradient
                        colors={['#00D4FF', '#7C3AED']}
                        style={styles.categoryGradient}
                      >
                        <View style={styles.categoryIconContainer}>
                          <Zap size={20} color="#FFFFFF" />
                          <Animated.View
                            style={[
                              styles.categoryShimmer,
                              {
                                opacity: shimmerAnim.interpolate({
                                  inputRange: [0, 0.5, 1],
                                  outputRange: [0.3, 0.8, 0.3],
                                }),
                              },
                            ]}
                          />
                        </View>
                        <Text style={[styles.categoryText, styles.selectedCategoryText]}>
                          {category.name}
                        </Text>
                      </LinearGradient>
                    ) : (
                      <View style={styles.categoryContent}>
                        <Zap size={20} color={category.color} />
                        <Text style={styles.categoryText}>{category.name}</Text>
                      </View>
                    )}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </Animated.View>

          <ScrollView
            style={styles.placesContainer}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.placesContent}
          >
            {filteredPlaces.map((place, index) => renderPlaceCard(place, index))}
          </ScrollView>
        </SafeAreaView>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  background: { flex: 1 },
  safeArea: { flex: 1 },
  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 20,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.7)',
    marginBottom: 20,
  },
  searchContainer: { marginTop: 10 },
  searchBlur: {
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#00D4FF',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 10,
  },
  searchGradient: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  searchContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  searchInput: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 16,
    marginLeft: 12,
  },
  filterButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    overflow: 'hidden',
  },
  filterGradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  categoriesContainer: {
    paddingLeft: 20,
    marginBottom: 20,
  },
  categoryButton: {
    marginRight: 12,
    borderRadius: 20,
    overflow: 'hidden',
  },
  selectedCategory: {
    shadowColor: '#00D4FF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  categoryGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    position: 'relative',
  },
  categoryIconContainer: {
    position: 'relative',
    marginRight: 8,
  },
  categoryShimmer: {
    position: 'absolute',
    top: -4,
    left: -4,
    right: -4,
    bottom: -4,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
  },
  categoryContent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 20,
  },
  categoryText: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },
  selectedCategoryText: { color: '#FFFFFF' },
  placesContainer: { flex: 1 },
  placesContent: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
   placeCard: {
    marginBottom: 20,
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  placeCardContent: {
    flex: 1,
  },
  placeImage: {
    height: 200,
  },
  placeImageStyle: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  placeImageOverlay: {
    flex: 1,
    justifyContent: 'space-between',
  },
  placeImageContent: {
    flex: 1,
    padding: 16,
    justifyContent: 'space-between',
  },
  favoriteButton: {
    alignSelf: 'flex-end',
    width: 36,
    height: 36,
    borderRadius: 18,
    overflow: 'hidden',
  },
  favoriteBlur: {
    flex: 1,
    borderRadius: 18,
    overflow: 'hidden',
  },
  favoriteGradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeImageInfo: {
    alignSelf: 'flex-start',
  },
  placeStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FF6B6B',
    marginRight: 6,
  },
  openDot: {
    backgroundColor: '#4ECDC4',
  },
  statusText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  placeInfo: {
    padding: 16,
  },
  placeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  placeName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    flex: 1,
    marginRight: 12,
  },
  placeRating: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 4,
  },
  placeDescription: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.7)',
    lineHeight: 20,
    marginBottom: 12,
  },
  placeTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 16,
  },
  tag: {
    backgroundColor: 'rgba(0, 212, 255, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(0, 212, 255, 0.3)',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginRight: 8,
    marginBottom: 4,
  },
  tagText: {
    color: '#00D4FF',
    fontSize: 12,
    fontWeight: '500',
  },
  placeFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  placeDetails: {
    flexDirection: 'row',
  },
  placeDetail: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
  },
  detailText: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 12,
    marginLeft: 4,
  },
  navigateButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    overflow: 'hidden',
  },
  navigateGradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  navigateShimmer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
  },
});
