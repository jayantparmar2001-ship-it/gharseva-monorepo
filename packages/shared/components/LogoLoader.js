import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet } from 'react-native';

export default function LogoLoader({ source }) {
  const blurOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(blurOpacity, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(blurOpacity, {
          toValue: 0,
          duration: 800,
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [blurOpacity]);

  if (!source) {
    return null;
  }

  return (
    <View style={styles.container}>
      <ImageLayer source={source} style={styles.logo} />
      <Animated.Image
        source={source}
        style={[styles.logo, styles.logoBlurred, { opacity: blurOpacity }]}
        resizeMode="contain"
        blurRadius={10}
      />
    </View>
  );
}

function ImageLayer({ source, style }) {
  return (
    <Animated.Image
      source={source}
      style={style}
      resizeMode="contain"
    />
  );
}

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    marginTop: 20,
  },
  logo: {
    width: 80,
    height: 80,
  },
  logoBlurred: {
    position: 'absolute',
  },
});
