import { forwardRef, useImperativeHandle, useRef } from "react";
import { StyleSheet } from "react-native";
import { WebView } from "react-native-webview";

export type MapBounds = { south: number; north: number; west: number; east: number };

export type LeafletMapHandle = {
    fitBounds: (bounds: MapBounds) => void;
};

type LeafletMapProps = {
    initialCenter: { latitude: number; longitude: number };
    initialZoom: number;
};

const html = (lat: number, lng: number, zoom: number) => `<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <style>html, body, #map { margin: 0; height: 100%; }</style>
</head>
<body>
  <div id="map"></div>
  <script>
    var map = L.map("map", { zoomControl: false }).setView([${lat}, ${lng}], ${zoom});
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: "&copy; OpenStreetMap"
    }).addTo(map);
  </script>
</body>
</html>`;

export const LeafletMap = forwardRef<LeafletMapHandle, LeafletMapProps>(function LeafletMap(
    { initialCenter, initialZoom },
    ref
) {
    const webViewRef = useRef<WebView>(null);

    useImperativeHandle(ref, () => ({
        fitBounds: ({ south, north, west, east }) => {
            webViewRef.current?.injectJavaScript(
                `map.fitBounds([[${south}, ${west}], [${north}, ${east}]]); true;`
            );
        },
    }));

    return (
        <WebView
            ref={webViewRef}
            style={StyleSheet.absoluteFill}
            originWhitelist={["*"]}
            source={{ html: html(initialCenter.latitude, initialCenter.longitude, initialZoom) }}
        />
    );
});
