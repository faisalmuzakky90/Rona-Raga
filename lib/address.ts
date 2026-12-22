export const PROVINCES = [
  'Aceh',
  'Sumatera Utara',
  'Sumatera Barat',
  'Riau',
  'Kepulauan Riau',
  'Jambi',
  'Sumatera Selatan',
  'Kepulauan Bangka Belitung',
  'Bengkulu',
  'Lampung',
  'DKI Jakarta',
  'Banten',
  'Jawa Barat',
  'Jawa Tengah',
  'DI Yogyakarta',
  'Jawa Timur',
  'Bali',
  'Nusa Tenggara Barat',
  'Nusa Tenggara Timur',
  'Kalimantan Barat',
  'Kalimantan Tengah',
  'Kalimantan Selatan',
  'Kalimantan Timur',
  'Kalimantan Utara',
  'Sulawesi Utara',
  'Gorontalo',
  'Sulawesi Tengah',
  'Sulawesi Barat',
  'Sulawesi Selatan',
  'Sulawesi Tenggara',
  'Maluku',
  'Maluku Utara',
  'Papua Barat',
  'Papua Barat Daya',
  'Papua',
  'Papua Tengah',
  'Papua Pegunungan',
  'Papua Selatan',
];

export function isValidPostalCode(v: string): boolean {
  return /^[0-9]{5}$/.test(v.trim());
}

export function isValidAddress(a: {
  recipientName?: string;
  phone?: string;
  street?: string;
  kelurahan?: string;
  kecamatan?: string;
  city?: string;
  province?: string;
  postalCode?: string;
}): boolean {
  return Boolean(
    a.recipientName?.trim() &&
      a.phone?.trim() &&
      a.street?.trim() &&
      a.kelurahan?.trim() &&
      a.kecamatan?.trim() &&
      a.city?.trim() &&
      a.province?.trim() &&
      isValidPostalCode(a.postalCode || '')
  );
}

export function formatAddressLines(a: {
  recipientName: string;
  phone: string;
  street: string;
  kelurahan: string;
  kecamatan: string;
  city: string;
  province: string;
  postalCode: string;
}): string[] {
  return [
    `${a.recipientName} · ${a.phone}`,
    a.street,
    `${a.kelurahan}, ${a.kecamatan}, ${a.city}`,
    `${a.province} ${a.postalCode}`,
  ];
}