import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useRef } from 'react';
import {
    Animated,
    Dimensions,
    StyleSheet,
    View,
    ViewStyle
} from 'react-native';
import { LoadingSpinner } from './LoadingSpinner';

const { width, height } = Dimensions.get('window');

interface LoadingStateProps {
  message?: string;
  variant?: 'full' | 'overlay' | 'inline';
  size?: 'small' | 'medium' | 'large';
  style?: ViewStyle;
  showBackground?: boolean;
}

export const LoadingState: React.FC<LoadingStateProps> = ({
  message = 'Loading...',
  variant = 'full',
  size = 'medium',
  style,
  showBackground = true,
}) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(0.8)).current;
  const floatAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Fade in animation
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();

    // Pulse animation for text
    const pulseAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0.8,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    );

    // Float animation for background elements
    const floatAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(floatAnim, {
          toValue: 0,
          duration: 2000,
          useNativeDriver: true,
        }),
      ])
    );

    pulseAnimation.start();
    floatAnimation.start();

    return () => {
      pulseAnimation.stop();
      floatAnimation.stop();
    };
  }, [fadeAnim, pulseAnim, floatAnim]);

  const getSpinnerSize = () => {
    switch (size) {
      case 'small':
        return 32;
      case 'large':
        return 64;
      default:
        return 48;
    }
  };

  const getTextSize = () => {
    switch (size) {
      case 'small':
        return 14;
      case 'large':
        return 20;
      default:
        return 16;
    }
  };

  const renderContent = () => (
    <Animated.View
      style={[
        styles.content,
        variant === 'inline' && styles.inlineContent,
        {
          opacity: fadeAnim,
        },
      ]}
    >
      <LoadingSpinner size={getSpinnerSize()} />
      <Animated.Text
        style={[
          styles.message,
          {
            fontSize: getTextSize(),
            transform: [{ scale: pulseAnim }],
          },
        ]}
      >
        {message}
      </Animated.Text>
    </Animated.View>
  );

  if (variant === 'inline') {
    return (
      <View style={[styles.inlineContainer, style]}>
        {renderContent()}
      </View>
    );
  }

  if (variant === 'overlay') {
    return (
      <Animated.View
        style={[
          styles.overlayContainer,
          {
            opacity: fadeAnim,
          },
          style,
        ]}
      >
        <BlurView intensity={10} style={styles.blurBackground}>
          <View style={styles.overlayContent}>
            {renderContent()}
          </View>
        </BlurView>
      </Animated.View>
    );
  }

  // Full screen variant
  return (
    <Animated.View
      style={[
        styles.fullContainer,
        {
          opacity: fadeAnim,
        },
        style,
      ]}
    >
      {showBackground && (
        <>
          <LinearGradient
            colors={['#0B1426', '#1A2332', '#2D3748']}
            style={StyleSheet.absoluteFillObject}
          />
          
          {/* Animated background elements */}
          <Animated.View
            style={[
              styles.backgroundElement,
              styles.element1,
              {
                transform: [
                  {
                    translateY: floatAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0, -20],
                    }),
                  },
                  {
                    rotate: floatAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: ['0deg', '180deg'],
                    }),
                  },
                ],
              },
            ]}
          />
          <Animated.View
            style={[
              styles.backgroundElement,
              styles.element2,
              {
                transform: [
                  {
                    translateY: floatAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0, 30],
                    }),
                  },
                  {
                    rotate: floatAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: ['180deg', '360deg'],
                    }),
                  },
                ],
              },
            ]}
          />
          <Animated.View
            style={[
              styles.backgroundElement,
              styles.element3,
              {
                transform: [
                  {
                    translateX: floatAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0, 25],
                    }),
                  },
                  {
                    scale: floatAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [1, 1.1],
                    }),
                  },
                ],
              },
            ]}
          />
        </>
      )}
      
      <View style={styles.fullContent}>
        {renderContent()}
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  fullContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 1000,
  },
  overlayContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 1000,
  },
  inlineContainer: {
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  blurBackground: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },
  fullContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  overlayContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  content: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  inlineContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  message: {
    color: '#ffffff',
    fontWeight: '600',
    marginTop: 16,
    textAlign: 'center',
  },
  backgroundElement: {
    position: 'absolute',
    borderRadius: 200,
    opacity: 0.05,
    backgroundColor: '#ffffff',
  },
  element1: {
    width: 300,
    height: 300,
    top: -150,
    right: -150,
  },
  element2: {
    width: 200,
    height: 200,
    bottom: -100,
    left: -100,
  },
  element3: {
    width: 150,
    height: 150,
    top: height * 0.3,
    left: -75,
  },
});