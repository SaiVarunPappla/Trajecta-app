import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { AlertCircle, CheckCircle, Info, X } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import {
    Animated,
    Dimensions,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width, height } = Dimensions.get('window');

interface ModalProps {
  visible?: boolean;
  type?: 'info' | 'success' | 'warning' | 'error';
  title?: string;
  message?: string;
  onClose?: () => void;
}

export default function ModalScreen() {
  const [modalConfig, setModalConfig] = useState<ModalProps>({
    visible: true,
    type: 'info',
    title: 'Welcome to Trajecta!',
    message: 'This is a universal modal component that can display various types of information, confirmations, and alerts throughout the app.',
  });

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    if (modalConfig.visible) {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 100,
          friction: 8,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [modalConfig.visible]);

  const closeModal = () => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 0.3,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(() => {
      router.back();
    });
  };

  const getIconAndColor = () => {
    switch (modalConfig.type) {
      case 'success':
        return { icon: CheckCircle, color: '#4ECDC4' };
      case 'warning':
        return { icon: AlertCircle, color: '#FFD93D' };
      case 'error':
        return { icon: AlertCircle, color: '#FF6B6B' };
      case 'info':
      default:
        return { icon: Info, color: '#00D4FF' };
    }
  };

  const { icon: IconComponent, color } = getIconAndColor();

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['rgba(11, 20, 38, 0.95)', 'rgba(26, 35, 50, 0.95)', 'rgba(45, 55, 72, 0.95)']}
        style={styles.overlay}
      >
        <SafeAreaView style={styles.safeArea}>
          <Animated.View
            style={[
              styles.modalContainer,
              {
                opacity: fadeAnim,
                transform: [{ scale: scaleAnim }],
              },
            ]}
          >
            <BlurView intensity={30} style={styles.modalBlur}>
              <LinearGradient
                colors={['rgba(255, 255, 255, 0.1)', 'rgba(255, 255, 255, 0.05)']}
                style={styles.modalContent}
              >
                {/* Close Button */}
                <TouchableOpacity style={styles.closeButton} onPress={closeModal}>
                  <X size={24} color="#FFFFFF" />
                </TouchableOpacity>

                {/* Icon */}
                <View style={[styles.iconContainer, { backgroundColor: color + '20' }]}>
                  <IconComponent size={48} color={color} />
                </View>

                {/* Title */}
                <Text style={styles.title}>{modalConfig.title}</Text>

                {/* Message */}
                <Text style={styles.message}>{modalConfig.message}</Text>

                {/* Action Buttons */}
                <View style={styles.buttonContainer}>
                  <TouchableOpacity style={styles.secondaryButton} onPress={closeModal}>
                    <Text style={styles.secondaryButtonText}>Close</Text>
                  </TouchableOpacity>

                  <TouchableOpacity style={styles.primaryButton} onPress={() => {
                    console.log('Primary action triggered');
                    closeModal();
                  }}>
                    <LinearGradient
                      colors={[color, color + 'CC']}
                      style={styles.primaryButtonGradient}
                    >
                      <Text style={styles.primaryButtonText}>Continue</Text>
                    </LinearGradient>
                  </TouchableOpacity>
                </View>

                {/* Demo Controls */}
                <View style={styles.demoControls}>
                  <Text style={styles.demoTitle}>Demo Controls:</Text>
                  <View style={styles.demoButtonsRow}>
                    {['info', 'success', 'warning', 'error'].map((type) => (
                      <TouchableOpacity
                        key={type}
                        style={[
                          styles.demoButton,
                          modalConfig.type === type && styles.activeDemoButton,
                        ]}
                        onPress={() => setModalConfig({
                          ...modalConfig,
                          type: type as any,
                          title: `${type.charAt(0).toUpperCase() + type.slice(1)} Modal`,
                          message: `This is a ${type} modal example with appropriate styling and icons.`,
                        })}
                      >
                        <Text style={[
                          styles.demoButtonText,
                          modalConfig.type === type && styles.activeDemoButtonText,
                        ]}>
                          {type}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              </LinearGradient>
            </BlurView>
          </Animated.View>
        </SafeAreaView>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  safeArea: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  modalContainer: {
    width: width * 0.9,
    maxWidth: 400,
    borderRadius: 20,
    overflow: 'hidden',
  },
  modalBlur: {
    borderRadius: 20,
  },
  modalContent: {
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 20,
  },
  closeButton: {
    position: 'absolute',
    top: 16,
    right: 16,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    marginTop: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 12,
  },
  message: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 32,
  },
  buttonContainer: {
    flexDirection: 'row',
    width: '100%',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  secondaryButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    marginRight: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  secondaryButtonText: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  primaryButton: {
    flex: 1,
    marginLeft: 8,
    borderRadius: 12,
    overflow: 'hidden',
  },
  primaryButtonGradient: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  primaryButtonText: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  demoControls: {
    width: '100%',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  demoTitle: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.7)',
    marginBottom: 12,
    textAlign: 'center',
  },
  demoButtonsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  demoButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 4,
    marginHorizontal: 2,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  activeDemoButton: {
    backgroundColor: 'rgba(0, 212, 255, 0.2)',
  },
  demoButtonText: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.7)',
    textTransform: 'capitalize',
  },
  activeDemoButtonText: {
    color: '#00D4FF',
    fontWeight: '600',
  },
});