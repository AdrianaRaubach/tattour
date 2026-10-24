import { forwardRef, useImperativeHandle, useRef } from "react";
import { StyleSheet } from "react-native";
import { WebView, type WebViewMessageEvent } from "react-native-webview";

export type MapBounds = { south: number; north: number; west: number; east: number };

export type MapMarker = { id: string; latitude: number; longitude: number; label: string };

export type LeafletMapHandle = {
    fitBounds: (bounds: MapBounds) => void;
    setMarkers: (markers: MapMarker[]) => void;
    focus: (latitude: number, longitude: number) => void;
};

type LeafletMapProps = {
    initialCenter: { latitude: number; longitude: number };
    initialZoom: number;
    onMarkerPress?: (id: string) => void;
};

const html = (lat: number, lng: number, zoom: number) => `<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <style>
    html, body, #map { margin: 0; height: 100%; }
    .pin {
      position: absolute;
      transform: translate(-50%, -100%);
      display: flex; flex-direction: column; align-items: center;
      font-family: sans-serif;
    }
    .pin-label {
      background: #6155F5; color: #ffffff;
      font-size: 12px; font-weight: 600; white-space: nowrap;
      padding: 4px 10px; border-radius: 12px;
      box-shadow: 0 1px 4px rgba(0, 0, 0, 0.3);
    }
    .pin-tip {
      width: 0; height: 0;
      border-left: 6px solid transparent; border-right: 6px solid transparent;
      border-top: 8px solid #6155F5;
    }
  </style>
</head>
<body>
  <div id="map"></div>
  <script>
    var map = L.map("map", { zoomControl: false }).setView([${lat}, ${lng}], ${zoom});
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: "&copy; OpenStreetMap"
    }).addTo(map);

    var markersLayer = L.layerGroup().addTo(map);

    function setMarkers(markers) {
      markersLayer.clearLayers();
      markers.forEach(function (marker) {
        var label = document.createElement("div");
        label.textContent = marker.label;
        var icon = L.divIcon({
          className: "",
          iconSize: [0, 0],
          html: '<div class="pin"><div class="pin-label">' + label.innerHTML + '</div><div class="pin-tip"></div></div>'
        });
        L.marker([marker.latitude, marker.longitude], { icon: icon })
          .on("click", function () {
            window.ReactNativeWebView.postMessage(JSON.stringify({ type: "markerPress", id: marker.id }));
          })
          .addTo(markersLayer);
      });
    }
  </script>
</body>
</html>`;

export const LeafletMap = forwardRef<LeafletMapHandle, LeafletMapProps>(function LeafletMap(
    { initialCenter, initialZoom, onMarkerPress },
    ref
) {
    const webViewRef = useRef<WebView>(null);

    useImperativeHandle(ref, () => ({
        fitBounds: ({ south, north, west, east }) => {
            webViewRef.current?.injectJavaScript(
                `map.fitBounds([[${south}, ${west}], [${north}, ${east}]]); true;`
            );
        },
        setMarkers: (markers) => {
            webViewRef.current?.injectJavaScript(`setMarkers(${JSON.stringify(markers)}); true;`);
        },
        focus: (latitude, longitude) => {
            webViewRef.current?.injectJavaScript(`map.setView([${latitude}, ${longitude}], 16); true;`);
        },
    }));

    function handleMessage(event: WebViewMessageEvent) {
        const message = JSON.parse(event.nativeEvent.data);
        if (message.type === "markerPress") onMarkerPress?.(message.id);
    }

    return (
        <WebView
            ref={webViewRef}
            style={StyleSheet.absoluteFill}
            originWhitelist={["*"]}
            source={{ html: html(initialCenter.latitude, initialCenter.longitude, initialZoom) }}
            onMessage={handleMessage}
        />
    );
});
