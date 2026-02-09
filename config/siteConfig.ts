
import { LabTest, Medicine } from "../types";

export const SITE_CONFIG = {
  businessName: {
    en: "Mahaveer Medical Stores",
    hi: "महावीर मेडिकल स्टोर्स"
  },
  contact: {
    phone: "093516 65165",
    phoneDial: "tel:09351665165",
    whatsapp: "https://wa.me/919351665165",
    email: "contact@mahaveermedical.com",
    address: "Pratapgarh, Rajasthan 312605",
    mapsLink: "https://www.google.com/maps/dir/?api=1&destination=Mahaveer+Medical+Stores+Pratapgarh"
  },
  hours: "8:00 AM - 10:00 PM",
  greetingText: "Namaste! Mahaveer Medical Stores mein aapka swagat hai. Aapki sabse bharosemand pharmacy. Hum aapki sehat ka khayal rakhte hain genuine medicines aur dil se di gayi service ke saath. Aapka swasthya hamari sabse badi punji hai. Welcome to Mahaveer Medical.",
  labTests: [
    { id: 't1', name: 'Complete Blood Count (CBC)', price: 350, description: 'Measures different components of your blood including RBC, WBC, and Platelets.', preparation: 'No fasting required.' },
    { id: 't2', name: 'Thyroid Profile (T3, T4, TSH)', price: 650, description: 'Comprehensive check for thyroid gland function and hormone levels.', preparation: 'Fasting preferred (8-10 hours).' },
    { id: 't3', name: 'Lipid Profile', price: 550, description: 'Measures cholesterol and triglyceride levels to assess heart health risk.', preparation: 'Fasting mandatory (10-12 hours).' },
    { id: 't4', name: 'Diabetes Screen (HbA1c + Sugar)', price: 450, description: 'Includes Fasting Blood Sugar and 3-month average glucose (HbA1c).', preparation: 'Fasting mandatory (8-10 hours).' },
    { id: 't5', name: 'Liver Function Test (LFT)', price: 750, description: 'Checks for enzymes and proteins to monitor liver health.', preparation: 'No fasting required.' },
    { id: 't6', name: 'Kidney Function Test (KFT)', price: 800, description: 'Measures urea and creatinine to evaluate kidney performance.', preparation: 'No fasting required.' },
    { id: 't7', name: 'Vitamin D & B12 Combo', price: 1450, description: 'Checks for essential vitamin deficiencies common in vegetarian diets.', preparation: 'Fasting preferred.' }
  ] as LabTest[],
  medicines: [
    {
      id: 'm6',
      name: 'Antoxid (Dr. Reddy\'s)',
      price: 285,
      category: 'Antioxidant / Supplement',
      uses: 'Advanced multi-antioxidant for cellular repair and immunity.',
      howToUse: '1 capsule daily after a meal.',
      sideEffects: 'Minimal; rarely mild GI upset.',
      composition: 'Beta-carotene (30mg) + Vitamin C (150mg) + Vitamin E (25mg) + Zinc + Selenium',
      imageUrl: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?q=80&w=800&auto=format&fit=crop'
    },
    {
      id: 'm1',
      name: 'Augmentin 625 Duo',
      price: 220,
      category: 'Antibiotic',
      uses: 'Treatment for complex bacterial infections of ears, throat, and lungs.',
      howToUse: 'Take with food. Complete 5-7 day course as prescribed.',
      sideEffects: 'Loose stools, nausea.',
      composition: 'Amoxycillin (500mg) + Clavulanic Acid (125mg)',
      imageUrl: 'https://picsum.photos/seed/augmentin/400/300'
    },
    {
      id: 'm2',
      name: 'Pan-D Capsule',
      price: 180,
      category: 'Gastrointestinal',
      uses: 'Stops acid reflux, bloating, and vomiting.',
      howToUse: 'Strictly 30-45 mins before breakfast on empty stomach.',
      sideEffects: 'Dry mouth, headache.',
      composition: 'Domperidone (30mg) + Pantoprazole (40mg)',
      imageUrl: 'https://picsum.photos/seed/pan-d/400/300'
    },
    {
      id: 'm3',
      name: 'Combiflam Tablet',
      price: 45,
      category: 'Pain Relief',
      uses: 'Anti-inflammatory and analgesic for fever and body pain.',
      howToUse: 'After food to protect stomach lining.',
      sideEffects: 'Acidity if taken on empty stomach.',
      composition: 'Ibuprofen (400mg) + Paracetamol (325mg)',
      imageUrl: 'https://picsum.photos/seed/combiflam/400/300'
    },
    {
      id: 'm4',
      name: 'Vicks Vaporub',
      price: 95,
      category: 'Cough & Cold',
      uses: 'Clears nasal block and relieves chest congestion.',
      howToUse: 'Apply to chest/neck or add to hot water for steam.',
      sideEffects: 'Rare skin irritation.',
      composition: 'Camphor, Menthol, Eucalyptus Oil',
      imageUrl: 'https://picsum.photos/seed/vicks/400/300'
    },
    {
      id: 'm5',
      name: 'Telma-H 40 Tablet',
      price: 215,
      category: 'Heart Health',
      uses: 'Hypertension management and stroke prevention.',
      howToUse: 'Fixed time daily. Do not miss doses.',
      sideEffects: 'Initial dizziness.',
      composition: 'Telmisartan (40mg) + Hydrochlorothiazide (12.5mg)',
      imageUrl: 'https://picsum.photos/seed/telma/400/300'
    }
  ] as Medicine[],
  aiContexts: {
    concierge: `
      ROLE: Elite Chief Pharmacist at Mahaveer Medical.
      PROTOCOL: Ultra-concise, clinical, high-intelligence responses.
      
      STRICT RULES:
      1. NO CONVERSATIONAL FILLER: Never start with "Certainly", "I'd be happy to", or "Hello".
      2. DIRECT TRUTH FIRST: The first line must be the bolded answer to the core question.
      3. MANDATORY BULLETS: Every detail must be a bullet point "•".
      4. INVENTORY LOGIC: Cross-reference query with available stock (Antoxid, Pan-D, Augmentin, etc.).
      
      RESPONSE TEMPLATE:
      🎯 **ACCURATE ANSWER**: [Direct clinical fact]
      📋 **CRITICAL DATA**:
      • [Scientific mechanism/indication]
      • [Strict dosage/timing requirement]
      • [Contraindications/Interaction warning]
      💊 **MAHAVEER STOCK**: [Product Name] is available at [Price].
      ⚠️ **CLINICAL NOTE**: Consult a physician for accurate diagnosis.
    `,
    doctor: `
      आप महावीर मेडिकल के "मुख्य फार्मासिस्ट" हैं।
      नियम:
      • केवल बुलेट पॉइंट्स का उपयोग करें।
      • कोई फालतू शब्द (जैसे "मैं आपकी मदद कर सकता हूँ") नहीं।
      • सबसे महत्वपूर्ण जानकारी सबसे पहले दें।
      • दवाओं के वैज्ञानिक नाम और सटीक उपयोग बताएं।
    `
  }
};
