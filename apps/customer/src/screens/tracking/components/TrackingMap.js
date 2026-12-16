import React, { useEffect, useRef } from 'react';
import { StyleSheet, View, Text, Platform } from 'react-native';
import { COLORS } from '@gharseva/shared';

let MapView, Marker, Polyline;
if (Platform.OS !== 'web') {
  const Maps = require('react-native-maps');
  MapView = Maps.default;
  Marker = Maps.Marker;
  Polyline = Maps.Polyline;
}

export default function TrackingMap({ professionalLocation, destinationLocation, routeCoordinates }) {
  const mapRef = useRef(null);

  useEffect(() => {
    if (mapRef.current && professionalLocation && destinationLocation) {
      mapRef.current.fitToCoordinates(
        [
          { latitude: professionalLocation.latitude, longitude: professionalLocation.longitude },
          { latitude: destinationLocation.latitude, longitude: destinationLocation.longitude },
        ],
        {
          edgePadding: { top: 100, right: 50, bottom: 300, left: 50 },
          animated: true,
        }
      );
    }
  }, [professionalLocation, destinationLocation]);

  if (Platform.OS === 'web') {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={{ fontSize: 18, color: COLORS.textMuted }}>Map tracking is not available on Web.</Text>
        <Text style={{ fontSize: 14, color: COLORS.textMuted }}>Please use the iOS/Android app.</Text>
      </View>
    );
  }

  if (!destinationLocation) return <View style={styles.container} />;

  return (
    <MapView
      ref={mapRef}
      style={styles.map}
      initialRegion={{
        latitude: destinationLocation.latitude,
        longitude: destinationLocation.longitude,
        latitudeDelta: 0.05,
        longitudeDelta: 0.05,
      }}
    >
      {routeCoordinates && routeCoordinates.length > 0 && (
        <Polyline
          coordinates={routeCoordinates}
          strokeColor={COLORS.primary}
          strokeWidth={4}
        />
      )}

      {/* Destination Marker */}
      <Marker
        coordinate={{
          latitude: destinationLocation.latitude,
          longitude: destinationLocation.longitude,
        }}
        title="Your Location"
      >
        <View style={styles.destinationMarker}>
          <Text style={{ fontSize: 20 }}>📍</Text>
        </View>
      </Marker>

      {/* Professional Marker */}
      {professionalLocation && (
        <Marker
          coordinate={{
            latitude: professionalLocation.latitude,
            longitude: professionalLocation.longitude,
          }}
          anchor={{ x: 0.5, y: 0.5 }}
          rotation={professionalLocation.heading || 0}
          flat={true}
        >
          <View style={styles.proMarker}>
            <Text style={{ fontSize: 24 }}>🛵</Text>
          </View>
        </Marker>
      )}
    </MapView>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: COLORS.bgSoft,
  },
  map: {
    ...StyleSheet.absoluteFillObject,
  },
  destinationMarker: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 4,
    borderWidth: 2,
    borderColor: COLORS.danger,
  },
  proMarker: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 6,
    borderWidth: 2,
    borderColor: COLORS.primary,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
});
