import { useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { Star } from 'lucide-react';
import { Link } from 'react-router-dom';

// Fix for default marker icons in Leaflet with Vite
import L from 'leaflet';
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

const MapView = ({ resources = [], onResourceClick }) => {
    // Default center (San Francisco for prototype, can be dynamic based on user location)
    const defaultCenter = [37.7749, -122.4194];

    return (
        <div className="h-[500px] w-full rounded-xl overflow-hidden shadow-sm border border-slate-200 relative z-0">
            <MapContainer
                center={defaultCenter}
                zoom={12}
                scrollWheelZoom={false}
                className="h-full w-full"
            >
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                {resources.map(resource => {
                    // Extract coordinates (assuming geoJSON point format: [lng, lat])
                    const coordinates = resource.location?.coordinates;
                    if (!coordinates || coordinates.length !== 2) return null;

                    const position = [coordinates[1], coordinates[0]]; // Leaflet uses [lat, lng]

                    return (
                        <Marker key={resource._id} position={position}>
                            <Popup>
                                <div className="p-1 min-w-[200px]">
                                    <div className="font-bold text-slate-900 mb-1">{resource.title}</div>
                                    <div className="text-xs text-slate-500 mb-2">{resource.category} • {resource.condition}</div>

                                    <div className="flex items-center text-xs text-amber-500 mb-3">
                                        <Star size={12} className="fill-current mr-1" />
                                        <span>{resource.rating || 0}</span>
                                    </div>

                                    <button
                                        onClick={() => onResourceClick(resource)}
                                        className="w-full bg-indigo-600 text-white text-xs font-medium py-1.5 rounded hover:bg-indigo-700 transition"
                                    >
                                        View & Request
                                    </button>
                                </div>
                            </Popup>
                        </Marker>
                    );
                })}
            </MapContainer>
        </div>
    );
};

export default MapView;
