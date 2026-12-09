'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import LiveMap from './LiveMap';
import DestinationPanel from './DestinationPanel';
import FarePanel from './FarePanel';
import SupportSheet from './SupportSheet';
import { apiJson, VEHICLES, inr } from './geo';

const ACTIVE = new Array('SEARCHING', 'ACCEPTED', 'ARRIVING', 'ARRIVED', 'STARTED');
const STATUS_TEXT = {
  SEARCHING: 'Finding a nearby driver…', ACCEPTED: 'Driver accepted your ride', ARRIVING: 'Driver is on the way',
  ARRIVED: 'Driver has arrived', STARTED: 'Trip in progress', COMPLETED: 'Trip completed',
  CANCELLED: 'Ride cancelled', NO_DRIVER_FOUND: 'No driver found nearby'
};
const CANCEL_REASONS = new Array(
  'Driver is taking too long',
  'Driver asked me to cancel',
  'Changed my travel plan',
  'Booked by mistake'
);
const BASE_PREVIEW = new Array(
  { id: 'BIKE', label: 'Bike Taxi', tag: 'Fastest • 1 Seat', price: 18 },
  { id: 'AUTO', label: 'Auto Rickshaw', tag: 'Doorstep • 3 Seats', price: 39 },
  { id: 'CAB', label: 'Mini / Prime Cab', tag: 'AC • 4 Seats', price: 99 }
);
const DEFAULT_PICKUP = { lat: 21.7565, lon: 72.1445, text: 'Sardar Nagar, Bhavnagar (Tap GPS for live)', state: 'ok' };
const JSON_HEADERS = { 'Content-Type': 'application/json' };

export default function RiderGovindPage() {
  const [pickup, setPickup] = useState(DEFAULT_PICKUP);
  const [drop, setDrop] = useState(null);
  const [dropText, setDropText] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [vehicle, setVehicle] = useState(VEHICLES[0].id);
  const [payMode, setPayMode] = useState('UPI');
  const [stopOn, setStopOn] = useState(false);
  const [stopText, setStopText] = useState('');
  const [quote, setQuote] = useState({ data: null, loading: false, error: '', tooFar: false, km: 0 });
  const [ride, setRide] = useState(null);
  const [booking, setBooking] = useState(false);
  const [bookError, setBookError] = useState('');
  const [helpOpen, setHelpOpen] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState(CANCEL_REASONS[0]);
  const [rating, setRating] = useState(5);
  const [mapTarget, setMapTarget] = useState('drop');
  const [voiceOk, setVoiceOk] = useState(false);
  const [voiceMsg, setVoiceMsg] = useState('');
  const searchTimer = useRef(null);
  const searchCtrl = useRef(null);
  const hasStop = stopOn && stopText.trim().length > 0;

  const reverse = useCallback(async (lat, lon) => {
    try {
      const d = await apiJson('/api/geo/reverse?lat=' + lat + '&lon=' + lon, {}, 8000);
      return d.name || 'Pinned location (' + lat.toFixed(4) + ', ' + lon.toFixed(4) + ')';
    } catch {
      return 'Pinned location (' + lat.toFixed(4) + ', ' + lon.toFixed(4) + ')';
    }
  }, []);

  const locate = useCallback(() => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude: lat, longitude: lon } = pos.coords;
        setPickup({ lat, lon, text: 'Finding live address…', state: 'ok' });
        const text = await reverse(lat, lon);
        setPickup((p) => (p.lat === lat ? { ...p, text } : p));
      },
      () => {},
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 15000 }
    );
  }, [reverse]);

  useEffect(() => {
    locate();
    setVoiceOk(!!(window.SpeechRecognition || window.webkitSpeechRecognition));
    apiJson('/api/ride/active').then((d) => { if (d?.ride) setRide(d.ride); }).catch(() => {});
  }, [locate]);

  useEffect(() => {
    if (!ride || !ACTIVE.includes(ride.status)) return;
    const t = setInterval(async () => {
      try {
        const d = await apiJson('/api/ride/status?id=' + encodeURIComponent(ride.id), {}, 8000);
        if (d?.ride) setRide(d.ride);
      } catch {}
    }, 5000);
    return () => clearInterval(t);
  }, [ride?.id, ride?.status]);

  useEffect(() => {
    if (pickup.lat == null || !drop) return setQuote({ data: null, loading: false, error: '', tooFar: false, km: 0 });
    const c = new AbortController();
    const t = setTimeout(async () => {
      setQuote((q) => ({ ...q, loading: true, error: '', tooFar: false }));
      try {
        const d = await apiJson('/api/ride/quote', {
          method: 'POST', headers: JSON_HEADERS, signal: c.signal,
          body: JSON.stringify({ pickup: { lat: pickup.lat, lon: pickup.lon }, drop, stop: hasStop })
        }, 15000);
        setQuote({ data: d, loading: false, error: '', tooFar: false, km: d.km });
      } catch (e) {
        if (e.aborted) return;
        setQuote({ data: null, loading: false, error: e.message, tooFar: e.status === 422 && !!e.data?.tooFar, km: e.data?.km || 0 });
      }
    }, 400);
    return () => { clearTimeout(t); c.abort(); };
  }, [pickup.lat, pickup.lon, drop, hasStop]);
