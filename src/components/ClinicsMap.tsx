"use client";

import { useEffect, useRef } from "react";
import { MapContainer, TileLayer, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { t } from "@/lib/i18n";
import { escapeHtml } from "@/lib/format";
import { mapsDirectionsUrl, type Clinic } from "@/lib/clinics";
import { CLUSTER_BY_ID } from "@/lib/waiting/clusters";
import { formatWeeks } from "@/lib/waiting/metrics";
import type { ClusterId, Lang } from "@/lib/waiting/types";

interface ClinicsMapProps {
  clinics: Clinic[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  lang: Lang;
  dark: boolean;
  fitKey: string;
  stableMedianByCluster: Partial<Record<ClusterId, number | null>>;
}

const HK_CENTER: [number, number] = [22.34, 114.17];

function makePin(color: string, selected: boolean): L.DivIcon {
  return L.divIcon({
    className: "cp-pin-wrap",
    html: `<div class="cp-pin${selected ? " is-selected" : ""}" style="--pin:${color}"><span class="cp-pin-core"></span></div>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
    popupAnchor: [0, -12],
  });
}

function buildPopup(clinic: Clinic, lang: Lang, stableMedian: number | null | undefined): string {
  const meta = CLUSTER_BY_ID[clinic.cluster];
  const phoneHref = clinic.phone ? clinic.phone.replace(/[^\d+]/g, "") : "";
  const colon = lang === "en" ? ": " : "：";
  return `
  <div class="cp-pop" data-testid="map-popup">
    <div class="cp-pop-cluster"><span class="cp-pop-dot" style="background:${meta.color}"></span>${escapeHtml(
      meta.name[lang],
    )} · ${escapeHtml(meta.code)}</div>
    <div class="cp-pop-name">${escapeHtml(clinic.name[lang])}</div>
    <div class="cp-pop-addr">${escapeHtml(clinic.address[lang])}</div>
    ${
      clinic.phone
        ? `<a class="cp-pop-phone" href="tel:${phoneHref}">📞 ${escapeHtml(clinic.phone)}</a>`
        : ""
    }
    ${
      stableMedian != null
        ? `<div class="cp-pop-wait">${escapeHtml(t(lang, "mapPopupStable"))}${colon}<b>${escapeHtml(
            formatWeeks(stableMedian, lang),
          )}</b></div>`
        : ""
    }
    <a class="cp-pop-link" href="${mapsDirectionsUrl(clinic)}" target="_blank" rel="noopener noreferrer">${escapeHtml(
      t(lang, "mapPopupDirections"),
    )} ↗</a>
  </div>`;
}

interface ControllerProps {
  clinics: Clinic[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  lang: Lang;
  fitKey: string;
  stableMedianByCluster: Partial<Record<ClusterId, number | null>>;
}

function MapController({ clinics, selectedId, onSelect, lang, fitKey, stableMedianByCluster }: ControllerProps) {
  const map = useMap();
  const groupRef = useRef<L.LayerGroup | null>(null);
  const markersRef = useRef<Map<string, L.Marker>>(new Map());
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;
  const selectedRef = useRef(selectedId);
  selectedRef.current = selectedId;

  // Layer group that holds all clinic pins.
  useEffect(() => {
    const group = L.layerGroup().addTo(map);
    groupRef.current = group;
    const markers = markersRef.current;
    return () => {
      map.removeLayer(group);
      groupRef.current = null;
      markers.clear();
    };
  }, [map]);

  // Create / refresh markers whenever the filtered list, language or waiting figures change.
  useEffect(() => {
    const group = groupRef.current;
    if (!group) return;
    group.clearLayers();
    markersRef.current.clear();

    for (const clinic of clinics) {
      const meta = CLUSTER_BY_ID[clinic.cluster];
      const marker = L.marker([clinic.lat, clinic.lng], {
        icon: makePin(meta.color, clinic.id === selectedRef.current),
        title: clinic.name[lang],
        riseOnHover: true,
      });
      marker.bindTooltip(escapeHtml(clinic.name[lang]), {
        direction: "top",
        offset: [0, -14],
        className: "cp-tip",
        opacity: 1,
      });
      marker.bindPopup(buildPopup(clinic, lang, stableMedianByCluster[clinic.cluster]), {
        className: "cp-popup",
        maxWidth: 280,
        minWidth: 200,
        closeButton: true,
        offset: [0, -4],
      });
      marker.on("click", () => onSelectRef.current(clinic.id));
      marker.addTo(group);
      markersRef.current.set(clinic.id, marker);
    }
  }, [clinics, lang, stableMedianByCluster]);

  // Highlight + popup for the selected clinic.
  useEffect(() => {
    if (!selectedId) return;
    const clinic = clinics.find((c) => c.id === selectedId);
    const marker = markersRef.current.get(selectedId);
    if (!clinic || !marker) return;
    for (const [id, m] of markersRef.current) {
      if (id === selectedId) continue;
      const c = clinics.find((x) => x.id === id);
      if (c) m.setIcon(makePin(CLUSTER_BY_ID[c.cluster].color, false));
    }
    marker.setIcon(makePin(CLUSTER_BY_ID[clinic.cluster].color, true));
    marker.setZIndexOffset(1000);
    map.panTo(marker.getLatLng(), { animate: true, duration: 0.35 });
    marker.openPopup();
  }, [selectedId, clinics, map]);

  // Fit the viewport to the visible clinics.
  useEffect(() => {
    map.invalidateSize();
    const pts: [number, number][] = clinics.map((c) => [c.lat, c.lng]);
    if (pts.length === 0) {
      map.setView(HK_CENTER, 11, { animate: false });
      return;
    }
    if (pts.length === 1) {
      map.setView(pts[0], 15, { animate: false });
      return;
    }
    map.fitBounds(L.latLngBounds(pts), { padding: [30, 30], maxZoom: 14, animate: false });
    // fitKey is the intentional trigger (cluster / query change).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fitKey, map]);

  return null;
}

export default function ClinicsMap({
  clinics,
  selectedId,
  onSelect,
  lang,
  dark,
  fitKey,
  stableMedianByCluster,
}: ClinicsMapProps) {
  return (
    <MapContainer
      center={HK_CENTER}
      zoom={11}
      minZoom={10}
      maxZoom={19}
      scrollWheelZoom
      className="h-full w-full"
      attributionControl
      zoomControl
      zoomAnimation={false}
      markerZoomAnimation={false}
      fadeAnimation={false}
    >
      <TileLayer
        key={dark ? "dark" : "light"}
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        maxZoom={19}
      />
      <MapController
        clinics={clinics}
        selectedId={selectedId}
        onSelect={onSelect}
        lang={lang}
        fitKey={fitKey}
        stableMedianByCluster={stableMedianByCluster}
      />
    </MapContainer>
  );
}
