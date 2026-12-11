export interface DocumentIssuingAuthority {
  authorityEn: string;
  authorityKn: string;
  portalUrl: string;
}

export const KARNATAKA_DISTRICTS: string[] = [
  'Bagalkote',
  'Ballari',
  'Belagavi',
  'Bengaluru Rural',
  'Bengaluru Urban',
  'Bidar',
  'Chamarajanagar',
  'Chikkaballapura',
  'Chikkamagaluru',
  'Chitradurga',
  'Dakshina Kannada',
  'Davanagere',
  'Dharwad',
  'Gadag',
  'Hassan',
  'Haveri',
  'Kalaburagi',
  'Kodagu',
  'Kolar',
  'Koppal',
  'Mandya',
  'Mysuru',
  'Raichur',
  'Ramanagara',
  'Shivamogga',
  'Tumakuru',
  'Udupi',
  'Uttara Kannada',
  'Vijayanagara',
  'Vijayapura',
  'Yadgir',
  'Other District',
];

export const OFFICIAL_GOVT_PORTALS = [
  {
    nameEn: 'Seva Sindhu (Karnataka)',
    nameKn: 'ಸೇವಾ ಸಿಂಧು (ಕರ್ನಾಟಕ)',
    dept: 'Govt of Karnataka',
    url: 'https://sevasindhu.karnataka.gov.in/',
    purposeEn: 'State guarantee schemes & citizen services',
    purposeKn: 'ರಾಜ್ಯ ಗ್ಯಾರಂಟಿ ಯೋಜನೆಗಳು ಮತ್ತು ನಾಗರಿಕ ಸೇವೆಗಳು',
  },
  {
    nameEn: 'Nadakacheri (Atalji Janasnehi)',
    nameKn: 'ನಾಡಕಚೇರಿ (ಅಟಲ್‌ಜಿ ಜನಸ್ನೇಹಿ)',
    dept: 'Revenue Dept, Karnataka',
    url: 'https://nadakacheri.karnataka.gov.in/',
    purposeEn: 'Caste, Income & Domicile certificates',
    purposeKn: 'ಜಾತಿ, ಆದಾಯ ಮತ್ತು ನಿವಾಸಿ ಪ್ರಮಾಣಪತ್ರಗಳು',
  },
  {
    nameEn: 'Ahara (Food & Civil Supplies)',
    nameKn: 'ಆಹಾರ (ಆಹಾರ ಮತ್ತು ನಾಗರಿಕ ಸರಬರಾಜು)',
    dept: 'Govt of Karnataka',
    url: 'https://ahara.kar.nic.in/',
    purposeEn: 'Ration card status & family head details',
    purposeKn: 'ಪಡಿತರ ಚೀಟಿ ಸ್ಥಿತಿ ಮತ್ತು ಕುಟುಂಬ ಯಜಮಾನಿ ವಿವರ',
  },
  {
    nameEn: 'State Scholarship Portal (SSP)',
    nameKn: 'ರಾಜ್ಯ ವಿದ್ಯಾರ್ಥಿವೇತನ ಪೋರ್ಟಲ್ (SSP)',
    dept: 'Karnataka Higher Education / BCWD',
    url: 'https://ssp.postmatric.karnataka.gov.in/',
    purposeEn: 'Vidyasiri & post-matric student scholarships',
    purposeKn: 'ವಿದ್ಯಾಸಿರಿ ಮತ್ತು ಮೆಟ್ರಿಕ್ ನಂತರದ ವಿದ್ಯಾರ್ಥಿವೇತನ',
  },
  {
    nameEn: 'Bhoomi Land Records',
    nameKn: 'ಭೂಮಿ (RTC / ಪಹಣಿ)',
    dept: 'Revenue Dept, Karnataka',
    url: 'https://landrecords.karnataka.gov.in/',
    purposeEn: 'RTC / Pahani & agricultural land records',
    purposeKn: 'ಪಹಣಿ (RTC) ಮತ್ತು ಕೃಷಿ ಭೂ ದಾಖಲೆಗಳು',
  },
  {
    nameEn: 'PM-KISAN Portal',
    nameKn: 'ಪಿಎಂ-ಕಿಸಾನ್ ಪೋರ್ಟಲ್',
    dept: 'Govt of India',
    url: 'https://pmkisan.gov.in/',
    purposeEn: 'Farmer e-KYC & installment status',
    purposeKn: 'ರೈತ ಇ-ಕೆವೈಸಿ ಮತ್ತು ಕಂತು ಸ್ಥಿತಿ',
  },
  {
    nameEn: 'Ayushman Bharat PM-JAY',
    nameKn: 'ಆಯುಷ್ಮಾನ್ ಭಾರತ್ PM-JAY',
    dept: 'National Health Authority',
    url: 'https://pmjay.gov.in/',
    purposeEn: 'Health card & empanelled hospitals',
    purposeKn: 'ಆರೋಗ್ಯ ಕಾರ್ಡ್ ಮತ್ತು ನೋಂದಾಯಿತ ಆಸ್ಪತ್ರೆಗಳು',
  },
  {
    nameEn: 'myAadhaar (UIDAI)',
    nameKn: 'ಮೈಆಧಾರ್ (UIDAI)',
    dept: 'UIDAI, Govt of India',
    url: 'https://myaadhaar.uidai.gov.in/',
    purposeEn: 'Aadhaar update & bank seeding check',
    purposeKn: 'ಆಧಾರ್ ನವೀಕರಣ ಮತ್ತು ಬ್ಯಾಂಕ್ ಸೀಡಿಂಗ್ ಪರಿಶೀಲನೆ',
  },
];

export function getDocumentIssuingAuthority(docKey: string, docNameEn: string): DocumentIssuingAuthority {
  const haystack = `${docKey} ${docNameEn}`.toLowerCase();

  if (haystack.includes('aadhaar') || haystack.includes('aadhar')) {
    return {
      authorityEn: 'UIDAI / Aadhaar Seva Kendra',
      authorityKn: 'UIDAI / ಆಧಾರ್ ಸೇವಾ ಕೇಂದ್ರ',
      portalUrl: 'https://myaadhaar.uidai.gov.in/',
    };
  }
  if (
    haystack.includes('caste') ||
    haystack.includes('income') ||
    haystack.includes('domicile') ||
    /\brd\b/.test(haystack)
  ) {
    return {
      authorityEn: 'Nadakacheri / Revenue Dept',
      authorityKn: 'ನಾಡಕಚೇರಿ / ಕಂದಾಯ ಇಲಾಖೆ',
      portalUrl: 'https://nadakacheri.karnataka.gov.in/',
    };
  }
  if (haystack.includes('ration') || haystack.includes('bpl') || haystack.includes('secc')) {
    return {
      authorityEn: 'Ahara / Food & Civil Supplies',
      authorityKn: 'ಆಹಾರ ಮತ್ತು ನಾಗರಿಕ ಸರಬರಾಜು ಇಲಾಖೆ',
      portalUrl: 'https://ahara.kar.nic.in/',
    };
  }
  if (haystack.includes('land') || haystack.includes('rtc') || haystack.includes('pahani')) {
    return {
      authorityEn: 'Bhoomi Land Records',
      authorityKn: 'ಭೂಮಿ ಭೂ ದಾಖಲೆಗಳ ಪೋರ್ಟಲ್',
      portalUrl: 'https://landrecords.karnataka.gov.in/',
    };
  }
  if (haystack.includes('college') || haystack.includes('degree') || haystack.includes('marks') || haystack.includes('bonafide')) {
    return {
      authorityEn: 'SSP / Educational Institution',
      authorityKn: 'SSP ಪೋರ್ಟಲ್ / ಕಾಲೇಜು ಕಚೇರಿ',
      portalUrl: 'https://ssp.postmatric.karnataka.gov.in/',
    };
  }
  if (haystack.includes('bank') || haystack.includes('passbook')) {
    return {
      authorityEn: 'NPCI-Linked Bank Branch',
      authorityKn: 'NPCI ಜೋಡಣೆಯಾದ ಬ್ಯಾಂಕ್ ಶಾಖೆ',
      portalUrl: 'https://myaadhaar.uidai.gov.in/',
    };
  }
  return {
    authorityEn: 'Grama One / Seva Sindhu',
    authorityKn: 'ಗ್ರಾಮ ಒನ್ / ಸೇವಾ ಸಿಂಧು',
    portalUrl: 'https://sevasindhu.karnataka.gov.in/',
  };
}
