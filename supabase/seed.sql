-- ============================================================================
-- SchemeSarathi – Seed Data (Central & Karnataka Schemes)
-- Note: Records marked 'sample_testing' or 'needs_review' are excluded from
-- authoritative RAG answers until an administrator verifies official portals.
-- ============================================================================

insert into public.schemes (
  id, slug, scheme_code, category, government_level, state, department,
  intended_beneficiaries, official_application_url, application_deadline,
  deadline_note_en, deadline_note_kn, publication_status, verification_status,
  last_verified_at, view_count
) values
(
  '11111111-1111-4111-8111-111111111101',
  'pm-kisan',
  'CENTRAL-AGRI-001',
  'Agriculture',
  'central',
  'All India',
  'Department of Agriculture & Farmers Welfare, Ministry of Agriculture',
  'Small and marginal landholding farmer families across India',
  'https://pmkisan.gov.in/',
  null,
  'Open year-round; e-KYC and land verification required per installment cycle.',
  'ವರ್ಷಪೂರ್ತಿ ಲಭ್ಯವಿದೆ; ಪ್ರತಿ ಕಂತಿಗೂ ಇ-ಕೆವೈಸಿ ಮತ್ತು ಭೂ ದಾಖಲೆ ಪರಿಶೀಲನೆ ಅಗತ್ಯ.',
  'published',
  'verified',
  '2026-11-15T10:00:00Z',
  1420
),
(
  '11111111-1111-4111-8111-111111111102',
  'gruha-lakshmi-karnataka',
  'KA-WCD-001',
  'Women and Child Welfare',
  'state',
  'Karnataka',
  'Department of Women and Child Development, Government of Karnataka',
  'Women heads of households listed on BPL/APL/Antyodaya ration cards in Karnataka',
  'https://sevasindhugs.karnataka.gov.in/',
  null,
  'Ongoing registration via Seva Sindhu / Grama One / Karnataka One centers.',
  'ಸೇವಾ ಸಿಂಧು / ಗ್ರಾಮ ಒನ್ / ಕರ್ನಾಟಕ ಒನ್ ಕೇಂದ್ರಗಳ ಮೂಲಕ ನೋಂದಣಿ ನಿರಂತರವಾಗಿದೆ.',
  'published',
  'verified',
  '2026-11-20T09:30:00Z',
  2180
),
(
  '11111111-1111-4111-8111-111111111103',
  'shakti-scheme-karnataka',
  'KA-TRANS-001',
  'Social Welfare',
  'state',
  'Karnataka',
  'Transport Department, Government of Karnataka',
  'Women domiciled in Karnataka traveling in non-premium state road transport buses',
  'https://sevasindhuservices.karnataka.gov.in/',
  null,
  'Ongoing benefit; present valid Karnataka domicile/photo ID or Shakti Smart Card.',
  'ನಿರಂತರ ಯೋಜನೆ; ಮಾನ್ಯ ಕರ್ನಾಟಕ ನಿವಾಸಿ ಗುರುತಿನ ಚೀಟಿ ಅಥವಾ ಶಕ್ತಿ ಸ್ಮಾರ್ಟ್ ಕಾರ್ಡ್ ತೋರಿಸಿ.',
  'published',
  'verified',
  '2026-11-18T11:00:00Z',
  1650
),
(
  '11111111-1111-4111-8111-111111111104',
  'vidyasiri-scholarship-karnataka',
  'KA-EDU-001',
  'Education',
  'state',
  'Karnataka',
  'Backward Classes Welfare Department / State Scholarship Portal (SSP), Karnataka',
  'Post-matric students from eligible categories residing away from home without hostel seats',
  'https://ssp.postmatric.karnataka.gov.in/',
  null,
  'Academic-year cycle; check SSP Karnataka portal for current year cutoff dates.',
  'ಶೈಕ್ಷಣಿಕ ವರ್ಷದ ಅವಧಿ; ಪ್ರಸಕ್ತ ವರ್ಷದ ಕೊನೆಯ ದಿನಾಂಕಕ್ಕಾಗಿ SSP ಕರ್ನಾಟಕ ಪೋರ್ಟಲ್ ಪರಿಶೀಲಿಸಿ.',
  'published',
  'verified',
  '2026-11-10T08:00:00Z',
  980
),
(
  '11111111-1111-4111-8111-111111111105',
  'ayushman-bharat-pmjay-arogya-karnataka',
  'CENTRAL-HLTH-001',
  'Healthcare',
  'central',
  'All India',
  'National Health Authority & Suvarna Arogya Suraksha Trust (Karnataka)',
  'Economically vulnerable families and eligible Karnataka residents needing secondary/tertiary hospitalization',
  'https://pmjay.gov.in/',
  null,
  'No fixed deadline; beneficiary verification can be checked online anytime.',
  'ನಿಗದಿತ ಕೊನೆಯ ದಿನಾಂಕವಿಲ್ಲ; ಆನ್‌ಲೈನ್‌ನಲ್ಲಿ ಅರ್ಹತೆಯನ್ನು ಯಾವಾಗ ಬೇಕಾದರೂ ಪರಿಶೀಲಿಸಬಹುದು.',
  'published',
  'verified',
  '2026-11-12T12:00:00Z',
  1340
),
(
  '11111111-1111-4111-8111-111111111106',
  'yuva-nidhi-karnataka',
  'KA-EMP-001',
  'Employment',
  'state',
  'Karnataka',
  'Department of Skill Development, Entrepreneurship and Livelihood, Karnataka',
  'Unemployed degree and diploma graduates domiciled in Karnataka (sample record pending verification)',
  'https://sevasindhugs.karnataka.gov.in/',
  null,
  'Sample record: Confirm active academic cohort rules on Seva Sindhu before applying.',
  'ಮಾದರಿ ದಾಖಲೆ: ಅರ್ಜಿ ಸಲ್ಲಿಸುವ ಮೊದಲು ಸೇವಾ ಸಿಂಧು ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ಪ್ರಸಕ್ತ ನಿಯಮಗಳನ್ನು ದೃಢೀಕರಿಸಿ.',
  'published',
  'sample_testing',
  '2026-09-01T10:00:00Z',
  740
),
(
  '11111111-1111-4111-8111-111111111107',
  'pradhan-mantri-awas-yojana',
  'CENTRAL-HSG-001',
  'Housing',
  'central',
  'All India',
  'Ministry of Housing and Urban Affairs / Ministry of Rural Development',
  'Economically Weaker Section (EWS), Low Income Group (LIG), and rural houseless households',
  'https://pmaymis.gov.in/',
  null,
  'Phase-wise implementation; verify active Urban/Gramin intake window on official portal.',
  'ಹಂತ-ಹಂತದ ಅನುಷ್ಠಾನ; ಅಧಿಕೃತ ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ಪ್ರಸಕ್ತ ಅರ್ಜಿ ಅವಧಿಯನ್ನು ಪರಿಶೀಲಿಸಿ.',
  'published',
  'needs_review',
  '2026-08-15T10:00:00Z',
  890
),
(
  '11111111-1111-4111-8111-111111111108',
  'gruha-jyothi-karnataka',
  'KA-SOC-002',
  'Social Welfare',
  'state',
  'Karnataka',
  'Energy Department, Government of Karnataka',
  'Domestic electricity consumers in Karnataka within eligible free-unit limits',
  'https://sevasindhugs.karnataka.gov.in/',
  null,
  'Sample record: Verify ESCOM account linking instructions on Seva Sindhu.',
  'ಮಾದರಿ ದಾಖಲೆ: ಸೇವಾ ಸಿಂಧು ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ಎಸ್ಕಾಂ ಖಾತೆ ಜೋಡಣೆ ನಿಯಮಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.',
  'published',
  'sample_testing',
  '2026-09-05T10:00:00Z',
  1120
)
on conflict (id) do nothing;

-- Translations (English & Kannada)
insert into public.scheme_translations (
  scheme_id, language, title, short_description, overview, objectives,
  eligibility_summary, benefits_summary, limitations, application_steps
) values
(
  '11111111-1111-4111-8111-111111111101', 'en',
  'PM-KISAN (Pradhan Mantri Kisan Samman Nidhi)',
  'Direct income support of ₹6,000 per year in three equal installments to eligible landholding farmer families.',
  'PM-KISAN is a Central Sector scheme providing financial assistance to landholding farmer families across India to support agricultural inputs and household needs.',
  'Supplement financial needs of small and marginal farmers in procuring various inputs to ensure proper crop health and yields.',
  'Landholding farmer families with cultivable land records in their name, subject to exclusion criteria for higher-income tax payers and institutional landholders.',
  '₹6,000 per year transferred directly via DBT into Aadhaar-seeded bank accounts in three equal ₹2,000 installments.',
  'Institutional landholders, serving/retired government officers (except MTS/Class IV), and income-tax payers are excluded per official guidelines.',
  '["Visit the official PM-KISAN portal (pmkisan.gov.in) or nearest Common Service Centre (CSC).","Select New Farmer Registration and enter Aadhaar-linked mobile details.","Verify landholding details (RTC / Khata) through local revenue/agriculture office.","Complete mandatory e-KYC and ensure bank account Aadhaar seeding is active."]'::jsonb
),
(
  '11111111-1111-4111-8111-111111111101', 'kn',
  'ಪಿಎಂ-ಕಿಸಾನ್ (ಪ್ರಧಾನ ಮಂತ್ರಿ ಕಿಸಾನ್ ಸಮ್ಮಾನ್ ನಿಧಿ)',
  'ಅರ್ಹ ಭೂಮಾಲೀಕ ರೈತ ಕುಟುಂಬಗಳಿಗೆ ವರ್ಷಕ್ಕೆ ₹6,000 ನೇರ ಆದಾಯ ಬೆಂಬಲವನ್ನು ಮೂರು ಸಮಾನ ಕಂತುಗಳಲ್ಲಿ ನೀಡಲಾಗುತ್ತದೆ.',
  'ಪಿಎಂ-ಕಿಸಾನ್ ಕೇಂದ್ರ ಸರ್ಕಾರದ ಯೋಜನೆಯಾಗಿದ್ದು, ಕೃಷಿ ವೆಚ್ಚಗಳು ಮತ್ತು ಕುಟುಂಬದ ಅಗತ್ಯಗಳನ್ನು ಪೂರೈಸಲು ಭೂಮಾಲೀಕ ರೈತ ಕುಟುಂಬಗಳಿಗೆ ಆರ್ಥಿಕ ನೆರವು ನೀಡುತ್ತದೆ.',
  'ಸಣ್ಣ ಮತ್ತು ಅತಿ ಸಣ್ಣ ರೈತರಿಗೆ ಬೀಜ, ಗೊಬ್ಬರ ಮತ್ತು ಇತರ ಕೃಷಿ ಅಗತ್ಯಗಳನ್ನು ಖರೀದಿಸಲು ಆರ್ಥಿಕ ಸಹಾಯ ಒದಗಿಸುವುದು.',
  'ತಮ್ಮ ಹೆಸರಿನಲ್ಲಿ ಕೃಷಿ ಯೋಗ್ಯ ಭೂಮಿ ಹೊಂದಿರುವ ರೈತ ಕುಟುಂಬಗಳು ಅರ್ಹರು (ಆದಾಯ ತೆರಿಗೆ ಪಾವತಿದಾರರು ಮತ್ತು ಸಾಂಸ್ಥಿಕ ಭೂಮಾಲೀಕರಿಗೆ ವಿನಾಯಿತಿ ನಿಯಮಗಳು ಅನ್ವಯಿಸುತ್ತವೆ).',
  'ಆಧಾರ್ ಜೋಡಣೆಯಾದ ಬ್ಯಾಂಕ್ ಖಾತೆಗೆ ನೇರ ನಗದು ವರ್ಗಾವಣೆ (DBT) ಮೂಲಕ ವರ್ಷಕ್ಕೆ ₹6,000 (ಮೂರು ₹2,000 ಕಂತುಗಳಲ್ಲಿ).',
  'ಸಾಂಸ್ಥಿಕ ಭೂಮಾಲೀಕರು, ಆದಾಯ ತೆರಿಗೆ ಪಾವತಿದಾರರು ಹಾಗೂ ಉನ್ನತ ಸರ್ಕಾರಿ ಹುದ್ದೆಯಲ್ಲಿದ್ದವರು ಅಧಿಕೃತ ನಿಯಮಗಳ ಪ್ರಕಾರ ಅರ್ಹರಲ್ಲ.',
  '["ಅಧಿಕೃತ ಪಿಎಂ-ಕಿಸಾನ್ ಪೋರ್ಟಲ್ (pmkisan.gov.in) ಅಥವಾ ಹತ್ತಿರದ ಗ್ರಾಮ ಒನ್ / ಸಿಎಸ್‌ಸಿ ಕೇಂದ್ರಕ್ಕೆ ಭೇಟಿ ನೀಡಿ.","ಹೊಸ ರೈತ ನೋಂದಣಿ ಆಯ್ಕೆ ಮಾಡಿ ಮತ್ತು ಆಧಾರ್ ಲಿಂಕ್ ಆಗಿರುವ ಮೊಬೈಲ್ ವಿವರ ನಮೂದಿಸಿ.","ಕಂದಾಯ / ಕೃಷಿ ಇಲಾಖೆಯ ಮೂಲಕ ಭೂ ದಾಖಲೆ (ಪಹಣಿ/RTC) ಪರಿಶೀಲನೆ ಪೂರ್ಣಗೊಳಿಸಿ.","ಕಡ್ಡಾಯ ಇ-ಕೆವೈಸಿ ಮತ್ತು ಬ್ಯಾಂಕ್ ಖಾತೆ ಆಧಾರ್ ಸೀಡಿಂಗ್ ಪೂರ್ಣಗೊಳಿಸಿ."]'::jsonb
),
(
  '11111111-1111-4111-8111-111111111102', 'en',
  'Gruha Lakshmi Scheme (Karnataka)',
  'Monthly financial assistance of ₹2,000 to the woman head of eligible households in Karnataka.',
  'Gruha Lakshmi is a flagship welfare guarantee of the Government of Karnataka empowering women heads of families with direct monthly financial support.',
  'Strengthen economic independence and household financial security for women managing families across Karnataka.',
  'Woman designated as head of family on Antyodaya, BPL, or APL ration card in Karnataka; subject to income-tax and GST exclusion conditions.',
  '₹2,000 per month transferred directly via DBT to the beneficiary woman’s Aadhaar-linked bank account.',
  'Households where the woman head or her spouse files income tax or GST returns are excluded under official scheme rules.',
  '["Ensure your family ration card clearly designates the woman head of household.","Link Aadhaar with your active bank account and mobile number.","Apply free of cost via Seva Sindhu portal or at Grama One, Karnataka One, or Bangalore One centers.","Note your acknowledgment number to track disbursement status on official portals."]'::jsonb
),
(
  '11111111-1111-4111-8111-111111111102', 'kn',
  'ಗೃಹ ಲಕ್ಷ್ಮಿ ಯೋಜನೆ (ಕರ್ನಾಟಕ)',
  'ಕರ್ನಾಟಕದ ಅರ್ಹ ಕುಟುಂಬಗಳ ಯಜಮಾನಿ ಮಹಿಳೆಯರಿಗೆ ತಿಂಗಳಿಗೆ ₹2,000 ಆರ್ಥಿಕ ನೆರವು.',
  'ಗೃಹ ಲಕ್ಷ್ಮಿ ಕರ್ನಾಟಕ ಸರ್ಕಾರದ ಪ್ರಮುಖ ಗ್ಯಾರಂಟಿ ಯೋಜನೆಯಾಗಿದ್ದು, ಕುಟುಂಬದ ಯಜಮಾನಿ ಮಹಿಳೆಯರಿಗೆ ನೇರ ಮಾಸಿಕ ಆರ್ಥಿಕ ಬೆಂಬಲ ನೀಡುತ್ತದೆ.',
  'ಕರ್ನಾಟಕದ ಮಹಿಳೆಯರ ಆರ್ಥಿಕ ಸ್ವಾವಲಂಬನೆ ಮತ್ತು ಕುಟುಂಬದ ಆರ್ಥಿಕ ಭದ್ರತೆಯನ್ನು ಬಲಪಡಿಸುವುದು.',
  'ಕರ್ನಾಟಕದ ಅಂತ್ಯೋದಯ, ಬಿಪಿಎಲ್ ಅಥವಾ ಎಪಿಎಲ್ ಪಡಿತರ ಚೀಟಿಯಲ್ಲಿ ಕುಟುಂಬದ ಯಜಮಾನಿ ಎಂದು ಗುರುತಿಸಲ್ಪಟ್ಟ ಮಹಿಳೆಯರು (ಆದಾಯ ತೆರಿಗೆ / ಜಿಎಸ್‌ಟಿ ಪಾವತಿದಾರರಲ್ಲದವರು).',
  'ಫಲಾನುಭವಿ ಮಹಿಳೆಯ ಆಧಾರ್ ಜೋಡಣೆಯಾದ ಬ್ಯಾಂಕ್ ಖಾತೆಗೆ ನೇರವಾಗಿ ತಿಂಗಳಿಗೆ ₹2,000 ವರ್ಗಾವಣೆ.',
  'ಕುಟುಂಬದ ಯಜಮಾನಿ ಅಥವಾ ಅವರ ಪತಿ ಆದಾಯ ತೆರಿಗೆ ಅಥವಾ ಜಿಎಸ್‌ಟಿ ಪಾವತಿದಾರರಾಗಿದ್ದರೆ ಯೋಜನೆಯಡಿ ಅರ್ಹರಾಗುವುದಿಲ್ಲ.',
  '["ನಿಮ್ಮ ಕುಟುಂಬದ ಪಡಿತರ ಚೀಟಿಯಲ್ಲಿ ಮಹಿಳೆಯ ಹೆಸರು ಕುಟುಂಬದ ಯಜಮಾನಿಯಾಗಿರುವುದನ್ನು ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಿ.","ನಿಮ್ಮ ಬ್ಯಾಂಕ್ ಖಾತೆ ಮತ್ತು ಮೊಬೈಲ್ ಸಂಖ್ಯೆಗೆ ಆಧಾರ್ ಜೋಡಣೆ ಮಾಡಿ.","ಸೇವಾ ಸಿಂಧು ಪೋರ್ಟಲ್ ಅಥವಾ ಗ್ರಾಮ ಒನ್ / ಕರ್ನಾಟಕ ಒನ್ / ಬೆಂಗಳೂರು ಒನ್ ಕೇಂದ್ರಗಳಲ್ಲಿ ಉಚಿತವಾಗಿ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ.","ಅರ್ಜಿಯ ಸ್ವೀಕೃತಿ ಸಂಖ್ಯೆಯನ್ನು ಸುರಕ್ಷಿತವಾಗಿಟ್ಟುಕೊಳ್ಳಿ."]'::jsonb
),
(
  '11111111-1111-4111-8111-111111111103', 'en',
  'Shakti Scheme (Karnataka Free Bus Travel)',
  'Free bus travel for women domiciled in Karnataka across non-premium KSRTC, BMTC, NWKRTC, and KKRTC buses.',
  'The Shakti Scheme provides zero-fare public bus travel within Karnataka for women and girl students residing in the state.',
  'Improve women’s mobility, access to education, employment, and healthcare across Karnataka through safe, affordable public transit.',
  'Women and female students who are permanent residents / domiciled in Karnataka.',
  '100% fare-free travel inside Karnataka on Ordinary and Express state transport buses (excluding AC/luxury services).',
  'Not valid on interstate trips beyond Karnataka borders or on AC, Rajahamsa, Airavat, or sleeper luxury buses.',
  '["Board any eligible non-AC state transport bus within Karnataka.","Present a valid government photo ID showing Karnataka address (or Shakti Smart Card when issued).","Collect a zero-fare Shakti ticket from the conductor for the journey."]'::jsonb
),
(
  '11111111-1111-4111-8111-111111111103', 'kn',
  'ಶಕ್ತಿ ಯೋಜನೆ (ಕರ್ನಾಟಕ ಉಚಿತ ಬಸ್ ಪ್ರಯಾಣ)',
  'ಕರ್ನಾಟಕ ನಿವಾಸಿ ಮಹಿಳೆಯರಿಗೆ KSRTC, BMTC, NWKRTC ಮತ್ತು KKRTC ಸಾಮಾನ್ಯ ಮತ್ತು ವೇಗದೂತ ಬಸ್‌ಗಳಲ್ಲಿ ಉಚಿತ ಪ್ರಯಾಣ.',
  'ಶಕ್ತಿ ಯೋಜನೆಯು ಕರ್ನಾಟಕದಲ್ಲಿ ವಾಸಿಸುವ ಮಹಿಳೆಯರು ಮತ್ತು ವಿದ್ಯಾರ್ಥಿನಿಯರಿಗೆ ರಾಜ್ಯದೊಳಗಿನ ಸರ್ಕಾರಿ ಬಸ್‌ಗಳಲ್ಲಿ ಶೂನ್ಯ-ದರದ ಪ್ರಯಾಣ ಒದಗಿಸುತ್ತದೆ.',
  'ಶಿಕ್ಷಣ, ಉದ್ಯೋಗ ಮತ್ತು ಆರೋಗ್ಯ ಸೇವೆಗಳಿಗೆ ಮಹಿಳೆಯರ ಸುಗಮ ಸಂಚಾರವನ್ನು ಉತ್ತೇಜಿಸುವುದು.',
  'ಕರ್ನಾಟಕದ ಖಾಯಂ ನಿವಾಸಿ ಮಹಿಳೆಯರು ಮತ್ತು ವಿದ್ಯಾರ್ಥಿನಿಯರು.',
  'ಕರ್ನಾಟಕ ರಾಜ್ಯದೊಳಗೆ ಸಾಮಾನ್ಯ ಮತ್ತು ವೇಗದೂತ ಸರ್ಕಾರಿ ಬಸ್‌ಗಳಲ್ಲಿ 100% ಉಚಿತ ಪ್ರಯಾಣ.',
  'ಅಂತರ್-ರಾಜ್ಯ ಮಾರ್ಗಗಳು ಮತ್ತು ಎಸಿ / ರಾಜಹಂಸ / ಐರಾವತ / ಸ್ಲೀಪರ್ ಐಷಾರಾಮಿ ಬಸ್‌ಗಳಿಗೆ ಅನ್ವಯಿಸುವುದಿಲ್ಲ.',
  '["ಕರ್ನಾಟಕದೊಳಗಿನ ಯಾವುದೇ ಅರ್ಹ ಸಾಮಾನ್ಯ ಅಥವಾ ವೇಗದೂತ ಸರ್ಕಾರಿ ಬಸ್ ಏರಿ.","ಕರ್ನಾಟಕ ವಿಳಾಸವಿರುವ ಮಾನ್ಯ ಸರ್ಕಾರಿ ಫೋಟೋ ಗುರುತಿನ ಚೀಟಿ (ಅಥವಾ ಶಕ್ತಿ ಸ್ಮಾರ್ಟ್ ಕಾರ್ಡ್) ತೋರಿಸಿ.","ನಿರ್ವಾಹಕರಿಂದ ಶೂನ್ಯ ದರದ ಶಕ್ತಿ ಟಿಕೆಟ್ ಪಡೆಯಿರಿ."]'::jsonb
),
(
  '11111111-1111-4111-8111-111111111104', 'en',
  'Vidyasiri (Food and Accommodation) Scholarship – Karnataka',
  'Monthly food and accommodation stipend for eligible post-matric students in Karnataka who cannot secure a government hostel seat.',
  'Vidyasiri supports post-matric students from backward classes and eligible categories studying in recognized colleges away from their hometown.',
  'Prevent financial barriers to higher education by subsidizing living expenses for outstation students.',
  'Karnataka resident post-matric students from eligible categories whose family income is within prescribed department limits and who are not staying in government hostels.',
  'Monthly financial assistance (typically ₹1,500/month for 10 academic months, subject to current govt order) credited via DBT.',
  'Students already availing government/aided hostel accommodation are not eligible; annual academic attendance rules apply.',
  '["Register and create a student profile on Karnataka State Scholarship Portal (SSP).","Complete Aadhaar e-KYC and link college admission & caste/income certificates via RD number.","Submit the Vidyasiri application module before the academic cycle deadline.","Track college & taluk officer verification status on SSP."]'::jsonb
),
(
  '11111111-1111-4111-8111-111111111104', 'kn',
  'ವಿದ್ಯಾಸಿರಿ (ಆಹಾರ ಮತ್ತು ವಸತಿ) ವಿದ್ಯಾರ್ಥಿವೇತನ – ಕರ್ನಾಟಕ',
  'ಸರ್ಕಾರಿ ಹಾಸ್ಟೆಲ್ ಸೌಲಭ್ಯ ಸಿಗದ ಕರ್ನಾಟಕದ ಅರ್ಹ ಮೆಟ್ರಿಕ್ ನಂತರದ ವಿದ್ಯಾರ್ಥಿಗಳಿಗೆ ಮಾಸಿಕ ಆಹಾರ ಮತ್ತು ವಸತಿ ನೆರವು.',
  'ವಿದ್ಯಾಸಿರಿ ಯೋಜನೆಯು ಮನೆಯಿಂದ ದೂರವಿದ್ದು ಮಾನ್ಯತೆ ಪಡೆದ ಕಾಲೇಜುಗಳಲ್ಲಿ ವ್ಯಾಸಂಗ ಮಾಡುತ್ತಿರುವ ಅರ್ಹ ವಿದ್ಯಾರ್ಥಿಗಳಿಗೆ ಆರ್ಥಿಕ ಸಹಾಯ ನೀಡುತ್ತದೆ.',
  'ಹಾಸ್ಟೆಲ್ ಸೀಟು ಸಿಗದ ಬಡ ಮತ್ತು ಹಿಂದುಳಿದ ವರ್ಗದ ವಿದ್ಯಾರ್ಥಿಗಳ ಉನ್ನತ ಶಿಕ್ಷಣಕ್ಕೆ ನೆರವಾಗುವುದು.',
  'ಕರ್ನಾಟಕ ನಿವಾಸಿ ಮೆಟ್ರಿಕ್ ನಂತರದ ವಿದ್ಯಾರ್ಥಿಗಳು, ನಿಗದಿತ ಆದಾಯ ಮಿತಿಯೊಳಗಿರುವವರು ಮತ್ತು ಸರ್ಕಾರಿ ಹಾಸ್ಟೆಲ್‌ನಲ್ಲಿ ವಾಸಿಸದವರು.',
  'ಶೈಕ್ಷಣಿಕ ಅವಧಿಗೆ (ಸರ್ಕಾರಿ ಆದೇಶದ ಪ್ರಕಾರ ಸಾಮಾನ್ಯವಾಗಿ 10 ತಿಂಗಳುಗಳಿಗೆ ತಿಂಗಳಿಗೆ ₹1,500) ನೇರ ಬ್ಯಾಂಕ್ ವರ್ಗಾವಣೆ.',
  'ಈಗಾಗಲೇ ಸರ್ಕಾರಿ ಹಾಸ್ಟೆಲ್ ಸೌಲಭ್ಯ ಪಡೆಯುತ್ತಿರುವ ವಿದ್ಯಾರ್ಥಿಗಳಿಗೆ ಅನ್ವಯಿಸುವುದಿಲ್ಲ; ಹಾಜರಾತಿ ನಿಯಮಗಳು ಕಡ್ಡಾಯ.',
  '["ಕರ್ನಾಟಕ ರಾಜ್ಯ ವಿದ್ಯಾರ್ಥಿವೇತನ ಪೋರ್ಟಲ್ (SSP) ನಲ್ಲಿ ನೋಂದಾಯಿಸಿ.","ಆಧಾರ್ ಇ-ಕೆವೈಸಿ ಪೂರ್ಣಗೊಳಿಸಿ ಮತ್ತು ಜಾತಿ/ಆದಾಯ ಪ್ರಮಾಣಪತ್ರದ RD ಸಂಖ್ಯೆ ಜೋಡಿಸಿ.","ಶೈಕ್ಷಣಿಕ ಅವಧಿಯ ಕೊನೆಯ ದಿನಾಂಕದೊಳಗೆ ವಿದ್ಯಾಸಿರಿ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ.","SSP ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ಕಾಲೇಜು ಮತ್ತು ತಾಲ್ಲೂಕು ಅಧಿಕಾರಿಗಳ ಪರಿಶೀಲನೆ ಸ್ಥಿತಿ ಗಮನಿಸಿ."]'::jsonb
),
(
  '11111111-1111-4111-8111-111111111105', 'en',
  'Ayushman Bharat – PM-JAY & Arogya Karnataka',
  'Cashless secondary and tertiary hospitalization coverage for eligible families at empanelled hospitals.',
  'Integrated health protection scheme combining Pradhan Mantri Jan Arogya Yojana and Karnataka’s Arogya Karnataka to provide cashless inpatient treatment.',
  'Reduce catastrophic out-of-pocket medical expenses for vulnerable households.',
  'Eligible SECC/BPL households receive full coverage; other Karnataka resident families may receive co-shared coverage as per state norms.',
  'Up to ₹5,00,000 per family per year for eligible BPL/SECC beneficiaries at empanelled public and private hospitals.',
  'Does not cover routine outpatient medicines unless bundled in an approved inpatient package; referral rules may apply for private hospitals.',
  '["Check eligibility on beneficiary.nha.gov.in or pmjay.gov.in using mobile or ration card details.","Visit an Arogya Mitra helpdesk at a government hospital or CSC to generate your AB-PMJAY Ayushman Card.","Present your Ayushman / Arogya Karnataka card and ID at an empanelled hospital during admission."]'::jsonb
),
(
  '11111111-1111-4111-8111-111111111105', 'kn',
  'ಆಯುಷ್ಮಾನ್ ಭಾರತ್ – ಪಿಎಂ-ಜೆಎವೈ ಮತ್ತು ಆರೋಗ್ಯ ಕರ್ನಾಟಕ',
  'ನೋಂದಾಯಿತ ಆಸ್ಪತ್ರೆಗಳಲ್ಲಿ ಅರ್ಹ ಕುಟುಂಬಗಳಿಗೆ ನಗದು ರಹಿತ ದ್ವಿತೀಯ ಮತ್ತು ತೃತೀಯ ಹಂತದ ಒಳರೋಗಿ ಚಿಕಿತ್ಸೆ.',
  'ಪ್ರಧಾನ ಮಂತ್ರಿ ಜನ ಆರೋಗ್ಯ ಯೋಜನೆ ಮತ್ತು ಕರ್ನಾಟಕದ ಆರೋಗ್ಯ ಕರ್ನಾಟಕ ಯೋಜನೆಯ ಸಂಯೋಜನೆಯು ಆಸ್ಪತ್ರೆ ವೆಚ್ಚಗಳಿಗೆ ನಗದು ರಹಿತ ರಕ್ಷಣೆ ನೀಡುತ್ತದೆ.',
  'ಆರ್ಥಿಕವಾಗಿ ದುರ್ಬಲ ಕುಟುಂಬಗಳ ಮೇಲಿನ ಗಂಭೀರ ವೈದ್ಯಕೀಯ ವೆಚ್ಚದ ಹೊರೆಯನ್ನು ಕಡಿಮೆ ಮಾಡುವುದು.',
  'ಅರ್ಹ ಬಿಪಿಎಲ್ / SECC ಕುಟುಂಬಗಳಿಗೆ ಪೂರ್ಣ ರಕ್ಷಣೆ; ಕರ್ನಾಟಕದ ಇತರ ನಿವಾಸಿ ಕುಟುಂಬಗಳಿಗೆ ರಾಜ್ಯ ನಿಯಮಗಳಂತೆ ಸಹ-ಪಾವತಿ ಆಧಾರಿತ ನೆರವು.',
  'ಅರ್ಹ ಬಿಪಿಎಲ್ ಕುಟುಂಬಗಳಿಗೆ ಪ್ರತಿ ಕುಟುಂಬಕ್ಕೆ ವರ್ಷಕ್ಕೆ ₹5,00,000 ವರೆಗೆ ನಗದು ರಹಿತ ಚಿಕಿತ್ಸೆ.',
  'ಸಾಮಾನ್ಯ ಹೊರರೋಗಿ (OPD) ಔಷಧಿಗಳಿಗೆ ಅನ್ವಯಿಸುವುದಿಲ್ಲ; ಖಾಸಗಿ ಆಸ್ಪತ್ರೆಗಳಿಗೆ ಸರ್ಕಾರಿ ಆಸ್ಪತ್ರೆಯ ಶಿಫಾರಸು ಅಗತ್ಯವಾಗಬಹುದು.',
  '["pmjay.gov.in ಅಥವಾ beneficiary.nha.gov.in ನಲ್ಲಿ ಮೊಬೈಲ್ ಅಥವಾ ರೇಷನ್ ಕಾರ್ಡ್ ಮೂಲಕ ಅರ್ಹತೆ ಪರಿಶೀಲಿಸಿ.","ಸರ್ಕಾರಿ ಆಸ್ಪತ್ರೆಯ ಆರೋಗ್ಯ ಮಿತ್ರ ಕೇಂದ್ರ ಅಥವಾ ಸಿಎಸ್‌ಸಿ ಮೂಲಕ ಆಯುಷ್ಮಾನ್ ಕಾರ್ಡ್ ಪಡೆಯಿರಿ.","ಚಿಕಿತ್ಸೆಗಾಗಿ ನೋಂದಾಯಿತ ಆಸ್ಪತ್ರೆಗೆ ದಾಖಲಾಗುವಾಗ ಕಾರ್ಡ್ ಮತ್ತು ಗುರುತಿನ ಚೀಟಿ ನೀಡಿ."]'::jsonb
),
(
  '11111111-1111-4111-8111-111111111106', 'en',
  'Yuva Nidhi Scheme (Karnataka) [Sample Record]',
  'Monthly unemployment assistance for eligible Karnataka-domiciled degree and diploma graduates.',
  'Sample testing record: Yuva Nidhi provides temporary monthly financial support to recent unemployed graduates and diploma holders in Karnataka while they seek employment or skill training.',
  'Support youth transitioning from higher education into employment or self-employment.',
  'Karnataka domiciled graduates/diploma holders meeting official pass-out year and 6-month unemployment criteria (verify current cohort on Seva Sindhu).',
  '₹3,000/month for degree holders and ₹1,500/month for diploma holders for up to 24 months or until employed.',
  'Sample record pending periodic cohort verification. Terminates immediately upon securing employment, higher studies, or self-employment.',
  '["Verify current eligible graduation years on Seva Sindhu portal.","Register on Seva Sindhu with Aadhaar, domicile proof, and academic marks cards.","Submit monthly self-declaration of continued unemployment as required."]'::jsonb
),
(
  '11111111-1111-4111-8111-111111111106', 'kn',
  'ಯುವ ನಿಧಿ ಯೋಜನೆ (ಕರ್ನಾಟಕ) [ಮಾದರಿ ದಾಖಲೆ]',
  'ಕರ್ನಾಟಕ ನಿವಾಸಿ ನಿರುದ್ಯೋಗಿ ಪದವಿ ಮತ್ತು ಡಿಪ್ಲೊಮಾ ಪದವೀಧರರಿಗೆ ಮಾಸಿಕ ನಿರುದ್ಯೋಗ ಭತ್ಯೆ.',
  'ಮಾದರಿ ಪರೀಕ್ಷಾ ದಾಖಲೆ: ಉದ್ಯೋಗ ಹುಡುಕುತ್ತಿರುವ ಕರ್ನಾಟಕದ ಅರ್ಹ ಪದವೀಧರರು ಮತ್ತು ಡಿಪ್ಲೊಮಾಧಾರರಿಗೆ ತಾತ್ಕಾಲಿಕ ಮಾಸಿಕ ಆರ್ಥಿಕ ನೆರವು.',
  'ಉನ್ನತ ಶಿಕ್ಷಣ ಪೂರ್ಣಗೊಳಿಸಿದ ಯುವಜನತೆಗೆ ಉದ್ಯೋಗ ಅಥವಾ ಕೌಶಲ್ಯ ತರಬೇತಿ ಅವಧಿಯಲ್ಲಿ ಆರ್ಥಿಕ ಬೆಂಬಲ ನೀಡುವುದು.',
  'ಕರ್ನಾಟಕ ನಿವಾಸಿ ಪದವಿ/ಡಿಪ್ಲೊಮಾ ಪೂರ್ಣಗೊಳಿಸಿ ನಿಗದಿತ ಅವಧಿಯಿಂದ ನಿರುದ್ಯೋಗಿಗಳಾಗಿರುವವರು (ಪ್ರಸಕ್ತ ನಿಯಮಗಳನ್ನು ಸೇವಾ ಸಿಂಧುವಿನಲ್ಲಿ ಪರಿಶೀಲಿಸಿ).',
  'ಪದವೀಧರರಿಗೆ ತಿಂಗಳಿಗೆ ₹3,000 ಮತ್ತು ಡಿಪ್ಲೊಮಾಧಾರರಿಗೆ ತಿಂಗಳಿಗೆ ₹1,500 (ಗರಿಷ್ಠ 24 ತಿಂಗಳು ಅಥವಾ ಉದ್ಯೋಗ ಸಿಗುವವರೆಗೆ).',
  'ಮಾದರಿ ದಾಖಲೆ — ಅಧಿಕೃತ ಪರಿಶೀಲನೆ ಬಾಕಿ ಇದೆ. ಉದ್ಯೋಗ, ಸ್ವಯಂ ಉದ್ಯೋಗ ಅಥವಾ ಉನ್ನತ ಶಿಕ್ಷಣ ಪಡೆದ ತಕ್ಷಣ ನೆರವು ನಿಲ್ಲುತ್ತದೆ.',
  '["ಸೇವಾ ಸಿಂಧು ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ಪ್ರಸಕ್ತ ಅರ್ಹ ತೇರ್ಗಡೆ ವರ್ಷಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.","ಆಧಾರ್, ನಿವಾಸಿ ಪ್ರಮಾಣಪತ್ರ ಮತ್ತು ಅಂಕಪಟ್ಟಿಗಳೊಂದಿಗೆ ಸೇವಾ ಸಿಂಧುವಿನಲ್ಲಿ ನೋಂದಾಯಿಸಿ.","ನಿಯಮಿತವಾಗಿ ನಿರುದ್ಯೋಗ ಸ್ವಯಂ ಘೋಷಣೆಯನ್ನು ಸಲ್ಲಿಸಿ."]'::jsonb
),
(
  '11111111-1111-4111-8111-111111111107', 'en',
  'Pradhan Mantri Awas Yojana (PMAY) [Needs Review]',
  'Housing assistance for eligible EWS, LIG, and rural houseless households to construct or acquire a pucca house.',
  'PMAY aims to provide affordable pucca housing with basic civic amenities across urban and rural India. Current phase guidelines require verification.',
  'Enable Housing for All by supporting construction, enhancement, or credit-linked subsidy for eligible families.',
  'Households not owning a pucca house anywhere in India and meeting EWS/LIG income or rural SECC criteria.',
  'Central financial assistance / subsidy depending on Urban (BLC/AHP/ISS) or Gramin component guidelines.',
  'Record flagged for administrative review to confirm latest PMAY-U 2.0 / PMAY-G intake criteria on pmaymis.gov.in.',
  '["Check active PMAY-U 2.0 or PMAY-G guidelines on the official Ministry portal.","Verify family income and non-ownership of pucca house criteria.","Apply through Urban Local Body / Gram Panchayat or official PMAY portal."]'::jsonb
),
(
  '11111111-1111-4111-8111-111111111107', 'kn',
  'ಪ್ರಧಾನ ಮಂತ್ರಿ ಆವಾಸ್ ಯೋಜನೆ (PMAY) [ಪರಿಶೀಲನೆ ಅಗತ್ಯ]',
  'ಅರ್ಹ ಬಡ ಮತ್ತು ಕಡಿಮೆ ಆದಾಯದ ಕುಟುಂಬಗಳಿಗೆ ಪಕ್ಕಾ ಮನೆ ನಿರ್ಮಾಣ ಅಥವಾ ಖರೀದಿಗೆ ವಸತಿ ನೆರವು.',
  'ನಗರ ಮತ್ತು ಗ್ರಾಮೀಣ ಪ್ರದೇಶಗಳಲ್ಲಿ ಮನೆ ಇಲ್ಲದ ಅರ್ಹ ಕುಟುಂಬಗಳಿಗೆ ಮೂಲಭೂತ ಸೌಕರ್ಯಗಳೊಂದಿಗೆ ಪಕ್ಕಾ ಮನೆ ಒದಗಿಸುವ ಯೋಜನೆ. ಪ್ರಸಕ್ತ ಹಂತದ ಮಾರ್ಗಸೂಚಿಗಳ ಪರಿಶೀಲನೆ ಅಗತ್ಯವಿದೆ.',
  'ಎಲ್ಲರಿಗೂ ವಸತಿ ಕಲ್ಪಿಸುವ ಉದ್ದೇಶದಿಂದ ಮನೆ ನಿರ್ಮಾಣಕ್ಕೆ ಆರ್ಥಿಕ ಸಹಾಯ ನೀಡುವುದು.',
  'ಭಾರತದಲ್ಲಿ ಎಲ್ಲಿಯೂ ಸ್ವಂತ ಪಕ್ಕಾ ಮನೆ ಹೊಂದಿರದ ಮತ್ತು ನಿಗದಿತ ಆದಾಯ ಮಿತಿಯೊಳಗಿರುವ ಕುಟುಂಬಗಳು.',
  'ನಗರ ಅಥವಾ ಗ್ರಾಮೀಣ ಘಟಕದ ಮಾರ್ಗಸೂಚಿಗಳ ಪ್ರಕಾರ ಕೇಂದ್ರ ಆರ್ಥಿಕ ಸಹಾಯಧನ.',
  'ಇತ್ತೀಚಿನ PMAY-U 2.0 / PMAY-G ಮಾರ್ಗಸೂಚಿಗಳನ್ನು ದೃಢೀಕರಿಸಲು ಆಡಳಿತಾತ್ಮಕ ಪರಿಶೀಲನೆಗೆ ಗುರುತಿಸಲಾಗಿದೆ.',
  '["ಅಧಿಕೃತ ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ಪ್ರಸಕ್ತ PMAY ಮಾರ್ಗಸೂಚಿಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.","ಕುಟುಂಬದ ಆದಾಯ ಮತ್ತು ಪಕ್ಕಾ ಮನೆ ಇಲ್ಲದಿರುವ ಅರ್ಹತೆಯನ್ನು ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಿ.","ಸ್ಥಳೀಯ ನಗರ ಸಂಸ್ಥೆ / ಗ್ರಾಮ ಪಂಚಾಯಿತಿ ಅಥವಾ ಅಧಿಕೃತ ಪೋರ್ಟಲ್ ಮೂಲಕ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ."]'::jsonb
),
(
  '11111111-1111-4111-8111-111111111108', 'en',
  'Gruha Jyothi Scheme (Karnataka) [Sample Record]',
  'Free domestic electricity up to 200 units per month based on historical household consumption average.',
  'Sample testing record: Gruha Jyothi provides domestic electricity subsidy up to 200 units for eligible residential connections in Karnataka.',
  'Reduce household electricity bills for residential consumers across Karnataka ESCOMs.',
  'Domestic residential electricity connections (one meter per household) in Karnataka linked with Aadhaar and customer ID.',
  'Zero electricity bill up to historical average consumption + 10% buffer, capped at 200 units per month.',
  'Sample record pending verification. Commercial connections and consumption exceeding 200 units may incur charges per ESCOM rules.',
  '["Keep your ESCOM Consumer ID / Account ID and Aadhaar number ready.","Register through Seva Sindhu Gruha Jyothi portal or Karnataka One / Grama One.","Receive confirmation SMS once linked with your electricity provider."]'::jsonb
),
(
  '11111111-1111-4111-8111-111111111108', 'kn',
  'ಗೃಹ ಜ್ಯೋತಿ ಯೋಜನೆ (ಕರ್ನಾಟಕ) [ಮಾದರಿ ದಾಖಲೆ]',
  'ಹಿಂದಿನ ಸರಾಸರಿ ಬಳಕೆಯ ಆಧಾರದ ಮೇಲೆ ತಿಂಗಳಿಗೆ ಗರಿಷ್ಠ 200 ಯೂನಿಟ್‌ಗಳವರೆಗೆ ಉಚಿತ ಗೃಹ ವಿದ್ಯುತ್.',
  'ಮಾದರಿ ಪರೀಕ್ಷಾ ದಾಖಲೆ: ಕರ್ನಾಟಕದ ಅರ್ಹ ಗೃಹ ವಿದ್ಯುತ್ ಸಂಪರ್ಕಗಳಿಗೆ ತಿಂಗಳಿಗೆ 200 ಯೂನಿಟ್‌ಗಳವರೆಗೆ ಉಚಿತ ವಿದ್ಯುತ್ ಸೌಲಭ್ಯ.',
  'ರಾಜ್ಯದ ಗೃಹ ಬಳಕೆದಾರರ ಮಾಸಿಕ ವಿದ್ಯುತ್ ಬಿಲ್ ಹೊರೆಯನ್ನು ಕಡಿಮೆ ಮಾಡುವುದು.',
  'ಕರ್ನಾಟಕದ ಗೃಹ ಬಳಕೆಯ ವಿದ್ಯುತ್ ಮೀಟರ್ ಹೊಂದಿರುವವರು (ಪ್ರತಿ ಕುಟುಂಬಕ್ಕೆ ಒಂದು ಮೀಟರ್) ಆಧಾರ್ ಜೋಡಣೆಯೊಂದಿಗೆ ಅರ್ಹರು.',
  'ಹಿಂದಿನ ಸರಾಸರಿ ಬಳಕೆ + 10% ಹೆಚ್ಚುವರಿ ಮಿತಿಯೊಂದಿಗೆ ಗರಿಷ್ಠ 200 ಯೂನಿಟ್‌ಗಳವರೆಗೆ ಶೂನ್ಯ ವಿದ್ಯುತ್ ಬಿಲ್.',
  'ಮಾದರಿ ದಾಖಲೆ — ಪರಿಶೀಲನೆ ಬಾಕಿ ಇದೆ. ವಾಣಿಜ್ಯ ಸಂಪರ್ಕಗಳಿಗೆ ಮತ್ತು 200 ಯೂನಿಟ್‌ಗಿಂತ ಹೆಚ್ಚಿನ ಬಳಕೆಗೆ ಎಸ್ಕಾಂ ನಿಯಮಗಳು ಅನ್ವಯಿಸುತ್ತವೆ.',
  '["ನಿಮ್ಮ ಎಸ್ಕಾಂ ಗ್ರಾಹಕರ ಖಾತೆ ಸಂಖ್ಯೆ ಮತ್ತು ಆಧಾರ್ ಸಂಖ್ಯೆಯನ್ನು ಸಿದ್ಧವಾಗಿಟ್ಟುಕೊಳ್ಳಿ.","ಸೇವಾ ಸಿಂಧು ಗೃಹ ಜ್ಯೋತಿ ಪೋರ್ಟಲ್ ಅಥವಾ ಗ್ರಾಮ ಒನ್ ಮೂಲಕ ನೋಂದಾಯಿಸಿ.","ಎಸ್ಕಾಂ ಖಾತೆ ಜೋಡಣೆಯಾದ ನಂತರ ದೃಢೀಕರಣ ಎಸ್‌ಎಂಎಸ್ ಪಡೆಯಿರಿ."]'::jsonb
)
on conflict (scheme_id, language) do nothing;

-- Structured Eligibility Rules
insert into public.eligibility_rules (
  scheme_id, rule_key, operator, expected_value, is_mandatory,
  requires_official_verification, label_en, label_kn, sort_order
) values
-- PM-KISAN
('11111111-1111-4111-8111-111111111101', 'is_farmer', 'boolean_true', 'true'::jsonb, true, false, 'Applicant family is engaged in farming', 'ಅರ್ಜಿದಾರರ ಕುಟುಂಬವು ಕೃಷಿಯಲ್ಲಿ ತೊಡಗಿರಬೇಕು', 1),
('11111111-1111-4111-8111-111111111101', 'landholding_records', 'requires_official_check', 'true'::jsonb, true, true, 'Cultivable land record (RTC/Khata) verified in revenue records', 'ಕಂದಾಯ ದಾಖಲೆಗಳಲ್ಲಿ ಕೃಷಿ ಭೂಮಿ (ಪಹಣಿ/ಖಾತಾ) ದೃಢೀಕರಣ', 2),
-- Gruha Lakshmi
('11111111-1111-4111-8111-111111111102', 'state', 'eq', '"Karnataka"'::jsonb, true, false, 'Resident of Karnataka', 'ಕರ್ನಾಟಕ ರಾಜ್ಯದ ನಿವಾಸಿಯಾಗಿರಬೇಕು', 1),
('11111111-1111-4111-8111-111111111102', 'gender', 'eq', '"female"'::jsonb, true, false, 'Applicant is a woman head of household', 'ಅರ್ಜಿದಾರರು ಕುಟುಂಬದ ಯಜಮಾನಿ ಮಹಿಳೆಯಾಗಿರಬೇಕು', 2),
('11111111-1111-4111-8111-111111111102', 'ration_card_tax_check', 'requires_official_check', 'true'::jsonb, true, true, 'Ration card head status & non-IT/GST payer check', 'ಪಡಿತರ ಚೀಟಿ ಯಜಮಾನಿ ಮತ್ತು ಆದಾಯ ತೆರಿಗೆ/ಜಿಎಸ್‌ಟಿ ಪಾವತಿದಾರರಲ್ಲದಿರುವ ಪರಿಶೀಲನೆ', 3),
-- Shakti
('11111111-1111-4111-8111-111111111103', 'state', 'eq', '"Karnataka"'::jsonb, true, false, 'Domiciled / resident in Karnataka', 'ಕರ್ನಾಟಕ ರಾಜ್ಯದ ನಿವಾಸಿಯಾಗಿರಬೇಕು', 1),
('11111111-1111-4111-8111-111111111103', 'gender', 'eq', '"female"'::jsonb, true, false, 'Female citizen / student', 'ಮಹಿಳೆ ಅಥವಾ ವಿದ್ಯಾರ್ಥಿನಿಯಾಗಿರಬೇಕು', 2),
-- Vidyasiri
('11111111-1111-4111-8111-111111111104', 'state', 'eq', '"Karnataka"'::jsonb, true, false, 'Permanent resident of Karnataka', 'ಕರ್ನಾಟಕದ ಖಾಯಂ ನಿವಾಸಿಯಾಗಿರಬೇಕು', 1),
('11111111-1111-4111-8111-111111111104', 'is_student', 'boolean_true', 'true'::jsonb, true, false, 'Enrolled in post-matric course', 'ಮೆಟ್ರಿಕ್ ನಂತರದ ಕೋರ್ಸ್‌ಗೆ ದಾಖಲಾದ ವಿದ್ಯಾರ್ಥಿ', 2),
('11111111-1111-4111-8111-111111111104', 'annual_income_inr', 'lte', '250000'::jsonb, true, false, 'Family annual income within ₹2,50,000 limit (varies by category)', 'ಕುಟುಂಬದ ವಾರ್ಷಿಕ ಆದಾಯ ₹2,50,000 ಮಿತಿಯೊಳಗಿರಬೇಕು (ವರ್ಗಾನುಸಾರ)', 3),
('11111111-1111-4111-8111-111111111104', 'hostel_non_allotment', 'requires_official_check', 'true'::jsonb, true, true, 'Not residing in a government-funded hostel & 75% attendance', 'ಸರ್ಕಾರಿ ಹಾಸ್ಟೆಲ್‌ನಲ್ಲಿ ವಾಸಿಸದಿರುವುದು ಮತ್ತು ಹಾಜರಾತಿ ಪರಿಶೀಲನೆ', 4),
-- Ayushman Bharat
('11111111-1111-4111-8111-111111111105', 'bpl_card_holder', 'boolean_true', 'true'::jsonb, false, false, 'BPL / SECC priority family status (APL families may get co-shared benefits in Karnataka)', 'ಬಿಪಿಎಲ್ / SECC ಆದ್ಯತಾ ಕುಟುಂಬ ಸ್ಥಿತಿ (ಕರ್ನಾಟಕದಲ್ಲಿ ಎಪಿಎಲ್‌ಗೆ ಸಹ-ಪಾವತಿ ನೆರವು)', 1),
('11111111-1111-4111-8111-111111111105', 'secc_database_check', 'requires_official_check', 'true'::jsonb, true, true, 'Beneficiary match in NHA / SAST official portal', 'NHA / SAST ಅಧಿಕೃತ ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ಫಲಾನುಭವಿ ಪರಿಶೀಲನೆ', 2),
-- Yuva Nidhi
('11111111-1111-4111-8111-111111111106', 'state', 'eq', '"Karnataka"'::jsonb, true, false, 'Domiciled in Karnataka', 'ಕರ್ನಾಟಕದ ನಿವಾಸಿಯಾಗಿರಬೇಕು', 1),
('11111111-1111-4111-8111-111111111106', 'education_level', 'in', '["Graduate", "Postgraduate", "Diploma"]'::jsonb, true, false, 'Completed degree or diploma', 'ಪದವಿ ಅಥವಾ ಡಿಪ್ಲೊಮಾ ಪೂರ್ಣಗೊಳಿಸಿರಬೇಕು', 2),
('11111111-1111-4111-8111-111111111106', 'cohort_unemployment_check', 'requires_official_check', 'true'::jsonb, true, true, '6-month post-graduation unemployment & cohort year verification', '6 ತಿಂಗಳ ನಿರುದ್ಯೋಗ ಮತ್ತು ತೇರ್ಗಡೆ ವರ್ಷದ ಅಧಿಕೃತ ಪರಿಶೀಲನೆ', 3),
-- PMAY
('11111111-1111-4111-8111-111111111107', 'annual_income_inr', 'lte', '600000'::jsonb, true, false, 'Household income within EWS/LIG threshold', 'ಕುಟುಂಬದ ಆದಾಯ EWS/LIG ಮಿತಿಯೊಳಗಿರಬೇಕು', 1),
('11111111-1111-4111-8111-111111111107', 'no_pucca_house', 'requires_official_check', 'true'::jsonb, true, true, 'Family does not own a pucca house in India', 'ಕುಟುಂಬವು ಭಾರತದಲ್ಲಿ ಪಕ್ಕಾ ಮನೆ ಹೊಂದಿರಬಾರದು', 2),
-- Gruha Jyothi
('11111111-1111-4111-8111-111111111108', 'state', 'eq', '"Karnataka"'::jsonb, true, false, 'Resident with domestic electricity connection in Karnataka', 'ಕರ್ನಾಟಕದಲ್ಲಿ ಗೃಹ ವಿದ್ಯುತ್ ಸಂಪರ್ಕ ಹೊಂದಿರುವ ನಿವಾಸಿ', 1),
('11111111-1111-4111-8111-111111111108', 'escom_meter_check', 'requires_official_check', 'true'::jsonb, true, true, 'Active domestic ESCOM meter & 200-unit ceiling check', 'ಸಕ್ರಿಯ ಗೃಹ ಎಸ್ಕಾಂ ಮೀಟರ್ ಮತ್ತು 200 ಯೂನಿಟ್ ಮಿತಿ ಪರಿಶೀಲನೆ', 2);

-- Scheme Documents (Common vs Scheme-Specific)
insert into public.scheme_documents (
  scheme_id, document_key, name_en, name_kn, requirement_type, is_mandatory, notes_en, notes_kn, sort_order
) values
('11111111-1111-4111-8111-111111111101', 'aadhaar', 'Aadhaar Card (for e-KYC)', 'ಆಧಾರ್ ಕಾರ್ಡ್ (ಇ-ಕೆವೈಸಿಗಾಗಿ)', 'common', true, 'Must be linked with mobile number and bank account.', 'ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ಮತ್ತು ಬ್ಯಾಂಕ್ ಖಾತೆಗೆ ಜೋಡಣೆಯಾಗಿರಬೇಕು.', 1),
('11111111-1111-4111-8111-111111111101', 'bank_passbook', 'Aadhaar-seeded Bank Passbook', 'ಆಧಾರ್ ಜೋಡಣೆಯಾದ ಬ್ಯಾಂಕ್ ಪಾಸ್‌ಬುಕ್', 'common', true, 'Required for DBT installment credit.', 'ನೇರ ನಗದು ವರ್ಗಾವಣೆಗಾಗಿ ಅಗತ್ಯ.', 2),
('11111111-1111-4111-8111-111111111101', 'land_rtc', 'Land Ownership Record (RTC / Pahani / Khata)', 'ಭೂ ಮಾಲೀಕತ್ವ ದಾಖಲೆ (ಪಹಣಿ / RTC / ಖಾತಾ)', 'scheme_specific', true, 'Proof of cultivable agricultural landholding.', 'ಕೃಷಿ ಯೋಗ್ಯ ಭೂಮಿ ಹೊಂದಿರುವುದಕ್ಕೆ ದಾಖಲೆ.', 3),

('11111111-1111-4111-8111-111111111102', 'aadhaar', 'Aadhaar Card of Woman Head & Spouse', 'ಕುಟುಂಬ ಯಜಮಾನಿ ಮತ್ತು ಪತಿಯ ಆಧಾರ್ ಕಾರ್ಡ್', 'common', true, 'Used for identity and DBT verification.', 'ಗುರುತು ಮತ್ತು DBT ಪರಿಶೀಲನೆಗೆ.', 1),
('11111111-1111-4111-8111-111111111102', 'bank_passbook', 'Aadhaar-linked Bank Account Details', 'ಆಧಾರ್ ಲಿಂಕ್ ಆದ ಬ್ಯಾಂಕ್ ಖಾತೆ ವಿವರ', 'common', true, 'Monthly ₹2,000 is credited to this account.', 'ತಿಂಗಳಿಗೆ ₹2,000 ಈ ಖಾತೆಗೆ ಜಮೆಯಾಗುತ್ತದೆ.', 2),
('11111111-1111-4111-8111-111111111102', 'ration_card', 'Karnataka Ration Card (Antyodaya / BPL / APL)', 'ಕರ್ನಾಟಕ ಪಡಿತರ ಚೀಟಿ (ಅಂತ್ಯೋದಯ / ಬಿಪಿಎಲ್ / ಎಪಿಎಲ್)', 'scheme_specific', true, 'Must list the applicant as family head.', 'ಅರ್ಜಿದಾರರ ಹೆಸರು ಕುಟುಂಬ ಯಜಮಾನಿಯಾಗಿರಬೇಕು.', 3),

('11111111-1111-4111-8111-111111111103', 'photo_id_karnataka', 'Government Photo ID with Karnataka Address', 'ಕರ್ನಾಟಕ ವಿಳಾಸವಿರುವ ಸರ್ಕಾರಿ ಫೋಟೋ ಗುರುತಿನ ಚೀಟಿ', 'common', true, 'Aadhaar, Voter ID, Driving License, or Passport.', 'ಆಧಾರ್, ಮತದಾರರ ಚೀಟಿ, ಚಾಲನಾ ಪರವಾನಗಿ ಅಥವಾ ಪಾಸ್‌ಪೋರ್ಟ್.', 1),
('11111111-1111-4111-8111-111111111103', 'shakti_smart_card', 'Shakti Smart Card (when issued by Transport Dept)', 'ಶಕ್ತಿ ಸ್ಮಾರ್ಟ್ ಕಾರ್ಡ್ (ಸಾರಿಗೆ ಇಲಾಖೆ ನೀಡಿದಾಗ)', 'scheme_specific', false, 'Optional until smart card rollout is mandatory.', 'ಸ್ಮಾರ್ಟ್ ಕಾರ್ಡ್ ಕಡ್ಡಾಯವಾಗುವವರೆಗೆ ಐಚ್ಛಿಕ.', 2),

('11111111-1111-4111-8111-111111111104', 'aadhaar', 'Student Aadhaar Card', 'ವಿದ್ಯಾರ್ಥಿಯ ಆಧಾರ್ ಕಾರ್ಡ್', 'common', true, 'Needed for SSP e-KYC.', 'SSP ಇ-ಕೆವೈಸಿಗೆ ಅಗತ್ಯ.', 1),
('11111111-1111-4111-8111-111111111104', 'caste_income_rd', 'Valid Caste & Income Certificate (RD Number)', 'ಮಾನ್ಯ ಜಾತಿ ಮತ್ತು ಆದಾಯ ಪ್ರಮಾಣಪತ್ರ (RD ಸಂಖ್ಯೆ)', 'scheme_specific', true, 'Issued by Nadakacheri / Revenue Department.', 'ನಾಡಕಚೇರಿ / ಕಂದಾಯ ಇಲಾಖೆಯಿಂದ ನೀಡಲ್ಪಟ್ಟಿದ್ದು.', 2),
('11111111-1111-4111-8111-111111111104', 'college_bonafide', 'College Admission / Bonafide & Marks Cards', 'ಕಾಲೇಜು ಪ್ರವೇಶ ಪತ್ರ ಮತ್ತು ಅಂಕಪಟ್ಟಿಗಳು', 'scheme_specific', true, 'Verified by college through SSP portal.', 'SSP ಪೋರ್ಟಲ್ ಮೂಲಕ ಕಾಲೇಜಿನಿಂದ ಪರಿಶೀಲಿಸಲ್ಪಡುತ್ತದೆ.', 3),

('11111111-1111-4111-8111-111111111105', 'aadhaar', 'Aadhaar / Photo ID', 'ಆಧಾರ್ / ಫೋಟೋ ಗುರುತಿನ ಚೀಟಿ', 'common', true, 'For identity verification at hospital Arogya Mitra desk.', 'ಆಸ್ಪತ್ರೆಯ ಆರೋಗ್ಯ ಮಿತ್ರ ಕೇಂದ್ರದಲ್ಲಿ ಗುರುತು ಪರಿಶೀಲನೆಗೆ.', 1),
('11111111-1111-4111-8111-111111111105', 'ration_card_secc', 'Ration Card / PM-JAY Family Eligibility Letter', 'ಪಡಿತರ ಚೀಟಿ / ಪಿಎಂ-ಜೆಎವೈ ಅರ್ಹತಾ ಪತ್ರ', 'scheme_specific', true, 'Used to verify family entitlement.', 'ಕುಟುಂಬದ ಅರ್ಹತೆಯನ್ನು ಪರಿಶೀಲಿಸಲು.', 2),

('11111111-1111-4111-8111-111111111106', 'aadhaar', 'Aadhaar Card & Bank Passbook', 'ಆಧಾರ್ ಕಾರ್ಡ್ ಮತ್ತು ಬ್ಯಾಂಕ್ ಪಾಸ್‌ಬುಕ್', 'common', true, 'For DBT verification.', 'DBT ಪರಿಶೀಲನೆಗಾಗಿ.', 1),
('11111111-1111-4111-8111-111111111106', 'degree_diploma_cert', 'Degree / Diploma Marks Cards & Domicile Proof', 'ಪದವಿ / ಡಿಪ್ಲೊಮಾ ಅಂಕಪಟ್ಟಿ ಮತ್ತು ನಿವಾಸಿ ಪ್ರಮಾಣಪತ್ರ', 'scheme_specific', true, 'Verify pass-out year and 6-year Karnataka study/domicile.', 'ತೇರ್ಗಡೆ ವರ್ಷ ಮತ್ತು ಕರ್ನಾಟಕ ನಿವಾಸಿ ದೃಢೀಕರಣಕ್ಕಾಗಿ.', 2),

('11111111-1111-4111-8111-111111111107', 'aadhaar', 'Aadhaar & Income Proof', 'ಆಧಾರ್ ಮತ್ತು ಆದಾಯ ಪ್ರಮಾಣಪತ್ರ', 'common', true, 'Required for household verification.', 'ಕುಟುಂಬದ ಪರಿಶೀಲನೆಗಾಗಿ.', 1),
('11111111-1111-4111-8111-111111111107', 'land_non_house_affidavit', 'Site Ownership / Self-Declaration of No Pucca House', 'ನಿವೇಶನ ದಾಖಲೆ / ಪಕ್ಕಾ ಮನೆ ಇಲ್ಲದಿರುವ ಘೋಷಣೆ ಪತ್ರ', 'scheme_specific', true, 'Required under BLC/AHP components.', 'BLC/AHP ಘಟಕಗಳಡಿ ಅಗತ್ಯ.', 2),

('11111111-1111-4111-8111-111111111108', 'aadhaar', 'Aadhaar Card', 'ಆಧಾರ್ ಕಾರ್ಡ್', 'common', true, 'One Aadhaar can link to one domestic meter.', 'ಒಂದು ಆಧಾರ್ ಅನ್ನು ಒಂದು ಗೃಹ ಮೀಟರ್‌ಗೆ ಜೋಡಿಸಬಹುದು.', 1),
('11111111-1111-4111-8111-111111111108', 'escom_bill', 'Latest ESCOM Electricity Bill (Account/Consumer ID)', 'ಇತ್ತೀಚಿನ ಎಸ್ಕಾಂ ವಿದ್ಯುತ್ ಬಿಲ್ (ಗ್ರಾಹಕ ಸಂಖ್ಯೆ)', 'scheme_specific', true, 'Required for meter linking.', 'ಮೀಟರ್ ಜೋಡಣೆಗೆ ಅಗತ್ಯ.', 2)
on conflict (scheme_id, document_key) do nothing;

-- Official Sources
insert into public.scheme_sources (
  scheme_id, source_title, source_url, source_type, last_checked_at, http_status, verification_status
) values
('11111111-1111-4111-8111-111111111101', 'PM-KISAN Official Portal', 'https://pmkisan.gov.in/', 'official_portal', '2026-11-15T10:00:00Z', 200, 'verified'),
('11111111-1111-4111-8111-111111111102', 'Seva Sindhu Guarantee Portal (Karnataka)', 'https://sevasindhugs.karnataka.gov.in/', 'official_portal', '2026-11-20T09:30:00Z', 200, 'verified'),
('11111111-1111-4111-8111-111111111103', 'Seva Sindhu Services Portal (Karnataka)', 'https://sevasindhuservices.karnataka.gov.in/', 'official_portal', '2026-11-18T11:00:00Z', 200, 'verified'),
('11111111-1111-4111-8111-111111111104', 'Karnataka State Scholarship Portal (SSP)', 'https://ssp.postmatric.karnataka.gov.in/', 'official_portal', '2026-11-10T08:00:00Z', 200, 'verified'),
('11111111-1111-4111-8111-111111111105', 'Ayushman Bharat PM-JAY Portal', 'https://pmjay.gov.in/', 'official_portal', '2026-11-12T12:00:00Z', 200, 'verified'),
('11111111-1111-4111-8111-111111111106', 'Seva Sindhu Yuva Nidhi Portal (Pending Verification)', 'https://sevasindhugs.karnataka.gov.in/', 'official_portal', '2026-09-01T10:00:00Z', null, 'pending'),
('11111111-1111-4111-8111-111111111107', 'PMAY Urban Official Portal (Review Needed)', 'https://pmaymis.gov.in/', 'official_portal', '2026-08-15T10:00:00Z', null, 'outdated'),
('11111111-1111-4111-8111-111111111108', 'Seva Sindhu Gruha Jyothi Portal (Pending Verification)', 'https://sevasindhugs.karnataka.gov.in/', 'official_portal', '2026-09-05T10:00:00Z', null, 'pending');

-- Approved RAG Knowledge Chunks (ONLY for verified schemes!)
insert into public.scheme_knowledge_chunks (scheme_id, language, section_type, content, source_url, is_approved) values
('11111111-1111-4111-8111-111111111101', 'en', 'overview', 'PM-KISAN provides ₹6,000 per year in three ₹2,000 DBT installments to eligible landholding farmer families. Mandatory e-KYC and landholding verification (RTC/Khata) are required.', 'https://pmkisan.gov.in/', true),
('11111111-1111-4111-8111-111111111101', 'kn', 'overview', 'ಪಿಎಂ-ಕಿಸಾನ್ ಯೋಜನೆಯಡಿ ಅರ್ಹ ಭೂಮಾಲೀಕ ರೈತ ಕುಟುಂಬಗಳಿಗೆ ವರ್ಷಕ್ಕೆ ₹6,000 (ಮೂರು ₹2,000 ಕಂತುಗಳಲ್ಲಿ) ನೇರ ಬ್ಯಾಂಕ್ ವರ್ಗಾವಣೆ ನೀಡಲಾಗುತ್ತದೆ. ಕಡ್ಡಾಯ ಇ-ಕೆವೈಸಿ ಮತ್ತು ಭೂ ದಾಖಲೆ ಪರಿಶೀಲನೆ ಅಗತ್ಯ.', 'https://pmkisan.gov.in/', true),
('11111111-1111-4111-8111-111111111102', 'en', 'overview', 'Gruha Lakshmi (Karnataka) provides ₹2,000 per month via DBT to women heads of households listed on BPL, APL, or Antyodaya ration cards in Karnataka, excluding income-tax and GST-paying households.', 'https://sevasindhugs.karnataka.gov.in/', true),
('11111111-1111-4111-8111-111111111102', 'kn', 'overview', 'ಗೃಹ ಲಕ್ಷ್ಮಿ ಯೋಜನೆಯಡಿ ಕರ್ನಾಟಕದ ಬಿಪಿಎಲ್, ಎಪಿಎಲ್ ಅಥವಾ ಅಂತ್ಯೋದಯ ಪಡಿತರ ಚೀಟಿಯಲ್ಲಿರುವ ಕುಟುಂಬದ ಯಜಮಾನಿ ಮಹಿಳೆಯರಿಗೆ ತಿಂಗಳಿಗೆ ₹2,000 ನೀಡಲಾಗುತ್ತದೆ. ಆದಾಯ ತೆರಿಗೆ ಅಥವಾ ಜಿಎಸ್‌ಟಿ ಪಾವತಿದಾರರು ಅರ್ಹರಲ್ಲ.', 'https://sevasindhugs.karnataka.gov.in/', true),
('11111111-1111-4111-8111-111111111103', 'en', 'overview', 'Shakti Scheme provides free travel for women domiciled in Karnataka on non-premium KSRTC, BMTC, NWKRTC, and KKRTC buses within Karnataka upon showing valid state address photo ID or Shakti Smart Card.', 'https://sevasindhuservices.karnataka.gov.in/', true),
('11111111-1111-4111-8111-111111111103', 'kn', 'overview', 'ಶಕ್ತಿ ಯೋಜನೆಯಡಿ ಕರ್ನಾಟಕ ನಿವಾಸಿ ಮಹಿಳೆಯರಿಗೆ ರಾಜ್ಯದೊಳಗಿನ ಸಾಮಾನ್ಯ ಮತ್ತು ವೇಗದೂತ ಸರ್ಕಾರಿ ಬಸ್‌ಗಳಲ್ಲಿ ಉಚಿತ ಪ್ರಯಾಣ ಸೌಲಭ್ಯವಿದೆ.', 'https://sevasindhuservices.karnataka.gov.in/', true),
('11111111-1111-4111-8111-111111111104', 'en', 'overview', 'Vidyasiri Scholarship (Karnataka) offers food and accommodation stipends via SSP (ssp.postmatric.karnataka.gov.in) for eligible post-matric Karnataka students not allotted government hostel seats.', 'https://ssp.postmatric.karnataka.gov.in/', true),
('11111111-1111-4111-8111-111111111104', 'kn', 'overview', 'ವಿದ್ಯಾಸಿರಿ ವಿದ್ಯಾರ್ಥಿವೇತನವು ಸರ್ಕಾರಿ ಹಾಸ್ಟೆಲ್ ಸೌಲಭ್ಯ ಸಿಗದ ಕರ್ನಾಟಕದ ಅರ್ಹ ಮೆಟ್ರಿಕ್ ನಂತರದ ವಿದ್ಯಾರ್ಥಿಗಳಿಗೆ SSP ಪೋರ್ಟಲ್ ಮೂಲಕ ಆಹಾರ ಮತ್ತು ವಸತಿ ನೆರವು ನೀಡುತ್ತದೆ.', 'https://ssp.postmatric.karnataka.gov.in/', true),
('11111111-1111-4111-8111-111111111105', 'en', 'overview', 'Ayushman Bharat PM-JAY & Arogya Karnataka provides cashless secondary and tertiary hospitalization coverage up to ₹5 lakh/year for eligible BPL/SECC families at empanelled hospitals.', 'https://pmjay.gov.in/', true),
('11111111-1111-4111-8111-111111111105', 'kn', 'overview', 'ಆಯುಷ್ಮಾನ್ ಭಾರತ್ ಪಿಎಂ-ಜೆಎವೈ ಮತ್ತು ಆರೋಗ್ಯ ಕರ್ನಾಟಕ ಯೋಜನೆಯಡಿ ಅರ್ಹ ಬಿಪಿಎಲ್/SECC ಕುಟುಂಬಗಳಿಗೆ ನೋಂದಾಯಿತ ಆಸ್ಪತ್ರೆಗಳಲ್ಲಿ ವರ್ಷಕ್ಕೆ ₹5 ಲಕ್ಷದವರೆಗೆ ನಗದು ರಹಿತ ಚಿಕಿತ್ಸೆ ಲಭ್ಯವಿದೆ.', 'https://pmjay.gov.in/', true);

-- Active Notifications
insert into public.scheme_notifications (
  scheme_id, title_en, title_kn, message_en, message_kn, severity, is_active
) values
(
  '11111111-1111-4111-8111-111111111101',
  'PM-KISAN e-KYC Reminder',
  'ಪಿಎಂ-ಕಿಸಾನ್ ಇ-ಕೆವೈಸಿ ಸೂಚನೆ',
  'Ensure Aadhaar-bank seeding and e-KYC are completed on pmkisan.gov.in before upcoming installment cycles.',
  'ಮುಂಬರುವ ಕಂತುಗಳಿಗೆ ಮುನ್ನ pmkisan.gov.in ನಲ್ಲಿ ಆಧಾರ್-ಬ್ಯಾಂಕ್ ಜೋಡಣೆ ಮತ್ತು ಇ-ಕೆವೈಸಿ ಪೂರ್ಣಗೊಳಿಸಿ.',
  'info',
  true
),
(
  '11111111-1111-4111-8111-111111111107',
  'PMAY Guidelines Under Review',
  'PMAY ಮಾರ್ಗಸೂಚಿಗಳ ಪರಿಶೀಲನೆ ನಡೆಯುತ್ತಿದೆ',
  'PMAY-Urban 2.0 / Gramin guidelines are marked for verification; confirm active municipal/panchayat cycles on pmaymis.gov.in.',
  'PMAY ನಗರ 2.0 / ಗ್ರಾಮೀಣ ಮಾರ್ಗಸೂಚಿಗಳು ಪರಿಶೀಲನೆಯಲ್ಲಿದ್ದು, pmaymis.gov.in ನಲ್ಲಿ ದೃಢೀಕರಿಸಿ.',
  'warning',
  true
);
