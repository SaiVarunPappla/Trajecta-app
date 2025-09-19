import { BlurView } from 'expo-blur';
import React, { useEffect, useRef, useState } from 'react';
import {
    Animated,
    StyleSheet,
    Text,
    TextInput,
    TextInputProps,
    TextStyle,
    TouchableOpacity,
    View,
    ViewStyle,
} from 'react-native';

interface AnimatedInputProps extends TextInputProps {
  label: string;
  error?: string;
  icon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  onRightIconPress?: () => void;
  containerStyle?: ViewStyle;
  inputStyle?: TextStyle;
  variant?: 'default' | 'glass' | 'outline';
}

export const AnimatedInput: React.FC<AnimatedInputProps> = ({
  label,
  error,
  icon,
  rightIcon,
  onRightIconPress,
  containerStyle,
  inputStyle,
  variant = 'default',
  value,
  onFocus,
  onBlur,
  ...props
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const [hasValue, setHasValue] = useState(false);
  
  const animatedIsFocused = useRef(new Animated.Value(value ? 1 : 0)).current;
  const borderColorAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const focusScaleAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    setHasValue(!!value && value.length > 0);
  }, [value]);

  useEffect(() => {
    Animated.timing(animatedIsFocused, {
      toValue: (isFocused || hasValue) ? 1 : 0,
      duration: 200,
      useNativeDriver: false,
    }).start();
  }, [animatedIsFocused, isFocused, hasValue]);

  useEffect(() => {
    Animated.timing(borderColorAnim, {
      toValue: isFocused ? 1 : 0,
      duration: 200,
      useNativeDriver: false,
    }).start();
  }, [borderColorAnim, isFocused]);

  const handleFocus = (event: any) => {
    setIsFocused(true);
    Animated.spring(focusScaleAnim, {
      toValue: 1.02,
      useNativeDriver: false,
    }).start();
    onFocus?.(event);
  };

  const handleBlur = (event: any) => {
    setIsFocused(false);
    Animated.spring(focusScaleAnim, {
      toValue: 1,
      useNativeDriver: false,
    }).start();
    onBlur?.(event);
  };

  const labelStyle = {
    position: 'absolute' as const,
    left: icon ? 52 : 16,
    top: animatedIsFocused.interpolate({
      inputRange: [0, 1],
      outputRange: [20, 4],
    }),
    fontSize: animatedIsFocused.interpolate({
      inputRange: [0, 1],
      outputRange: [16, 12],
    }),
    color: variant === 'glass' 
      ? (isFocused ? '#00D4FF' : 'rgba(255, 255, 255, 0.7)')
      : animatedIsFocused.interpolate({
          inputRange: [0, 1],
          outputRange: ['#999', isFocused ? '#667eea' : '#666'],
        }),
    fontWeight: animatedIsFocused.interpolate({
      inputRange: [0, 1],
      outputRange: ['400', '600'],
    }) as any,
  };

  const borderColor = borderColorAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['rgba(255, 255, 255, 0.3)', '#667eea'],
  });

  const getContainerStyle = () => {
    const baseStyle = [styles.container];
    
    switch (variant) {
      case 'glass':
        return [...baseStyle, styles.glassContainer];
      case 'outline':
        return [...baseStyle, styles.outlineContainer];
      default:
        return [...baseStyle, styles.defaultContainer];
    }
  };

  const InputWrapper = ({ children }: { children: React.ReactNode }) => {
    if (variant === 'glass') {
      return (
        <BlurView intensity={20} style={styles.blurContainer}>
          {children}
        </BlurView>
      );
    }
    return <>{children}</>;
  };

  return (
    <Animated.View
      style={[
        getContainerStyle(),
        { 
          borderColor: error ? '#ff6b6b' : borderColor,
          transform: [{ scale: focusScaleAnim }],
        },
        containerStyle,
      ]}
    >
      <InputWrapper>
        <View style={styles.inputContainer}>
          {icon && (
            <View style={styles.iconContainer}>
              {icon}
            </View>
          )}
          
          <Animated.Text style={labelStyle}>
            {label}
          </Animated.Text>
          
          <TextInput
            {...props}
            value={value}
            onFocus={handleFocus}
            onBlur={handleBlur}
            style={[
              styles.input,
              ...(icon ? [styles.inputWithIcon] : []),
              ...(rightIcon ? [styles.inputWithRightIcon] : []),
              inputStyle,
            ]}
            placeholderTextColor="transparent"
          />
          
          {rightIcon && (
            <TouchableOpacity
              style={styles.rightIconContainer}
              onPress={onRightIconPress}
            >
              {rightIcon}
            </TouchableOpacity>
          )}
        </View>
      </InputWrapper>
      
      {error && (
        <Animated.View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
        </Animated.View>
      )}
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
    borderRadius: 15,
    borderWidth: 1,
    minHeight: 55,
    justifyContent: 'center',
  },
  defaultContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
  },
  glassContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  outlineContainer: {
    backgroundColor: 'transparent',
  },
  blurContainer: {
    borderRadius: 15,
    overflow: 'hidden',
    flex: 1,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    minHeight: 55,
  },
  iconContainer: {
    marginRight: 12,
    width: 20,
    alignItems: 'center',
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: '#FFFFFF',
    paddingTop: 16,
    paddingBottom: 4,
  },
  inputWithIcon: {
    marginLeft: 0,
  },
  inputWithRightIcon: {
    marginRight: 8,
  },
  rightIconContainer: {
    padding: 8,
    marginRight: -8,
  },
  errorContainer: {
    paddingHorizontal: 16,
    paddingTop: 4,
    paddingBottom: 8,
  },
  errorText: {
    color: '#ff6b6b',
    fontSize: 12,
    fontWeight: '500',
  },
});