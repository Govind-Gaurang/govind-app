export const TOP_AIRPORTS = [
  { code: 'AMD', name: 'Sardar Vallabhbhai Patel International Airport', city: 'Ahmedabad', country: 'India' },
  { code: 'BOM', name: 'Chhatrapati Shivaji Maharaj International Airport', city: 'Mumbai', country: 'India' },
  { code: 'BHU', name: 'Bhavnagar Airport', city: 'Bhavnagar', country: 'India' },
  { code: 'STV', name: 'Surat Airport', city: 'Surat', country: 'India' },
  { code: 'RAJ', name: 'Rajkot Airport', city: 'Rajkot', country: 'India' },
  { code: 'DEL', name: 'Indira Gandhi International Airport', city: 'Delhi', country: 'India' },
  { code: 'BLR', name: 'Kempegowda International Airport', city: 'Bengaluru', country: 'India' },
  { code: 'HYD', name: 'Rajiv Gandhi International Airport', city: 'Hyderabad', country: 'India' },
  { code: 'MAA', name: 'Chennai International Airport', city: 'Chennai', country: 'India' },
  { code: 'CCU', name: 'Netaji Subhas Chandra Bose International Airport', city: 'Kolkata', country: 'India' },
  { code: 'PNQ', name: 'Pune Airport', city: 'Pune', country: 'India' },
  { code: 'GOI', name: 'Goa International Airport', city: 'Goa', country: 'India' },
  { code: 'JAI', name: 'Jaipur International Airport', city: 'Jaipur', country: 'India' },
  { code: 'DXB', name: 'Dubai International Airport', city: 'Dubai', country: 'United Arab Emirates' },
  { code: 'LHR', name: 'Heathrow Airport', city: 'London', country: 'United Kingdom' },
  { code: 'SIN', name: 'Changi Airport', city: 'Singapore', country: 'Singapore' }
];

const S = 'https:' + '//';

export const TOP_BUS_CITIES = [
  { city: 'Ahmedabad', state: 'Gujarat' },
  { city: 'Surat', state: 'Gujarat' },
  { city: 'Bhavnagar', state: 'Gujarat' },
  { city: 'Rajkot', state: 'Gujarat' },
  { city: 'Vadodara', state: 'Gujarat' },
  { city: 'Mumbai', state: 'Maharashtra' },
  { city: 'Pune', state: 'Maharashtra' },
  { city: 'Delhi', state: 'Delhi' },
  { city: 'Jaipur', state: 'Rajasthan' },
  { city: 'Udaipur', state: 'Rajasthan' },
  { city: 'Indore', state: 'Madhya Pradesh' },
  { city: 'Bengaluru', state: 'Karnataka' }
];

export const BUS_STANDS = [
  { name: 'Geeta Mandir Bus Stand', keywords: ['geeta', 'gita', 'mandir'], city: 'Ahmedabad', state: 'Gujarat' }
];

export const REDBUS_IDS = { ahmedabad: '551', bhavnagar: '977' };

export const BUS_OPERATORS = [
  { key: 'gsrtc', name: 'GSRTC', url: S + 'gsrtc.' + 'in', affiliate: false },
  { key: 'intrcity', name: 'IntrCity SmartBus', url: S + 'www.' + 'intrcity.com', affiliate: false },
  { key: 'nuego', name: 'NueGo', url: S + 'www.' + 'nuego.in', affiliate: false },
  { key: 'vrl', name: 'VRL Travels', url: S + 'www.' + 'vrlbus.in', affiliate: false },
  { key: 'zingbus', name: 'Zingbus', url: S + 'www.' + 'zingbus.com', affiliate: false },
  { key: 'paytm', name: 'Paytm Bus', url: S + 'paytm.' + 'com/bus-tickets', affiliate: true }
];

export const TOP_HOTEL_CITIES = ['Goa', 'Mumbai', 'Delhi', 'Jaipur', 'Udaipur', 'Bengaluru', 'Ahmedabad', 'Dwarka', 'Somnath', 'Manali', 'Dubai', 'Singapore'];

export const AGODA_CITY_IDS = {};
