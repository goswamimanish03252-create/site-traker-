/**
 * Site Tracker - Indian Civil Engineering Data Architecture & Engine
 * Tagline: "Har Site Ka Poora Hisab"
 * Offline-first LocalStorage State Management
 */

const STORAGE_KEY = 'site_tracker_db_v1';
const USER_KEY = 'site_tracker_user_v1';

// Initial pre-loaded realistic Indian civil engineering projects
const INITIAL_DATA = {
  projects: [
    {
      code: 'ST-101',
      name: 'Shanti Niketan G+3 Residential',
      location: 'Plot 42, Ahinsa Khand II, Indirapuram, Ghaziabad, UP',
      client: 'Shanti Buildcon Developers',
      consultant: 'Vastu Shilp Structural Consultants',
      startDate: '2026-08-16',
      targetDate: '2027-02-12', // 180 days
      sanctionedBudget: 9500000, // ₹95.00 Lakhs
      spentTillDate: 6840000,    // ₹68.40 Lakhs
      plannedPct: 65,
      actualPct: 62,
      qcPassRate: 96,
      notes: 'Residential G+3 Apartments with earthquake resistant RCC framed structure.'
    },
    {
      code: 'ST-102',
      name: 'Gomti Commercial Complex',
      location: 'Plot CP-8, Vibhuti Khand, Gomti Nagar, Lucknow, UP',
      client: 'Gomti Infraworks LLP',
      consultant: 'Apex Design & Infra Engineers',
      startDate: '2026-10-17',
      targetDate: '2027-06-14', // 240 days
      sanctionedBudget: 18000000, // ₹1.80 Crore
      spentTillDate: 4120000,     // ₹41.20 Lakhs
      plannedPct: 25,
      actualPct: 22,
      qcPassRate: 92,
      notes: 'Commercial B+G+5 retail & office hub with pile foundation & post-tensioned slabs.'
    }
  ],

  expenses: [
    // ST-101 Recent Vouchers (Sum = 4,97,200 Approved + 42,500 Pending)
    {
      id: 'EXP-101-01',
      siteCode: 'ST-101',
      date: '2026-11-27',
      voucherNo: 'VCH-2026-148',
      category: 'Material',
      item: 'UltraTech OPC 53 Grade Cement - 250 Bags',
      vendor: 'Shrinath Cement & Building Supply, Indirapuram',
      paymentMode: 'NEFT',
      paidBy: 'Er. Rajesh Sharma',
      amount: 92500,
      status: 'Approved',
      approvedBy: 'Chief Engineer',
      approvedAt: '2026-11-27 11:30'
    },
    {
      id: 'EXP-101-02',
      siteCode: 'ST-101',
      date: '2026-11-26',
      voucherNo: 'VCH-2026-147',
      category: 'Material',
      item: 'Tata Tiscon Fe 550D TMT Rebar (12mm & 16mm) - 3.5 MT',
      vendor: 'Kamdhenu Steel & Tubes Traders, Ghaziabad',
      paymentMode: 'NEFT',
      paidBy: 'Er. Rajesh Sharma',
      amount: 238000,
      status: 'Approved',
      approvedBy: 'Chief Engineer',
      approvedAt: '2026-11-26 16:45'
    },
    {
      id: 'EXP-101-03',
      siteCode: 'ST-101',
      date: '2026-11-25',
      voucherNo: 'VCH-2026-146',
      category: 'Labour',
      item: 'Weekly Labour Muster Payout - Week 14 (Masonry & Shuttering)',
      vendor: 'Contractor Ramphal Yadav & Sons',
      paymentMode: 'UPI',
      paidBy: 'Supervisor Manoj Kumar',
      amount: 84200,
      status: 'Approved',
      approvedBy: 'Chief Engineer',
      approvedAt: '2026-11-25 18:00'
    },
    {
      id: 'EXP-101-04',
      siteCode: 'ST-101',
      date: '2026-11-24',
      voucherNo: 'VCH-2026-145',
      category: 'Machinery',
      item: 'JCB 3DX Excavator (12 Hrs) & Heavy Needle Vibrator Weekly Rent',
      vendor: 'Krishna Earthmovers & Machinery Rental',
      paymentMode: 'UPI',
      paidBy: 'Supervisor Manoj Kumar',
      amount: 36500,
      status: 'Approved',
      approvedBy: 'Er. Rajesh Sharma',
      approvedAt: '2026-11-24 19:15'
    },
    {
      id: 'EXP-101-05',
      siteCode: 'ST-101',
      date: '2026-11-27',
      voucherNo: 'VCH-2026-149',
      category: 'Material',
      item: 'Red Clay Kiln Bricks (Marka-A1) - 5,000 Nos',
      vendor: 'Bismillah Bhatta Company, Loni Road',
      paymentMode: 'Cash',
      paidBy: 'Supervisor Manoj Kumar',
      amount: 42500,
      status: 'Pending',
      approvedBy: null,
      approvedAt: null
    },
    {
      id: 'EXP-101-06',
      siteCode: 'ST-101',
      date: '2026-11-23',
      voucherNo: 'VCH-2026-144',
      category: 'Misc',
      item: 'Site Office Electricity Bill, 3x Water Tankers & DG Diesel (40L)',
      vendor: 'Local Vendors / IOCL Petrol Pump',
      paymentMode: 'Cash',
      paidBy: 'Supervisor Manoj Kumar',
      amount: 14200,
      status: 'Approved',
      approvedBy: 'Er. Rajesh Sharma',
      approvedAt: '2026-11-23 15:30'
    },
    {
      id: 'EXP-101-07',
      siteCode: 'ST-101',
      date: '2026-11-22',
      voucherNo: 'VCH-2026-143',
      category: 'Material',
      item: 'Coarse Badarpur River Sand - 400 Cu.Ft (Trolley Delivery)',
      vendor: 'Yamuna Sand Suppliers',
      paymentMode: 'UPI',
      paidBy: 'Er. Rajesh Sharma',
      amount: 24000,
      status: 'Approved',
      approvedBy: 'Chief Engineer',
      approvedAt: '2026-11-22 17:10'
    },
    {
      id: 'EXP-101-08',
      siteCode: 'ST-101',
      date: '2026-11-21',
      voucherNo: 'VCH-2026-142',
      category: 'Misc',
      item: 'ISI Safety Helmets (25 Nos), High-Visibility Vests & Barricade Tape',
      vendor: 'Vardhman Industrial Safety Hub',
      paymentMode: 'UPI',
      paidBy: 'Er. Rajesh Sharma',
      amount: 7800,
      status: 'Approved',
      approvedBy: 'Chief Engineer',
      approvedAt: '2026-11-21 14:00'
    },
    // ST-101 Prior Stage Certified Vouchers (Reconciling total exactly to ₹68.40 Lakhs)
    {
      id: 'EXP-101-PREV-01',
      siteCode: 'ST-101',
      date: '2026-11-15',
      voucherNo: 'VCH-CUM-101',
      category: 'Material',
      item: 'Prior Foundation, Plinth & Ground Floor Structural Steel, RMC & Cement',
      vendor: 'Certified Structural Supplier Consortia',
      paymentMode: 'NEFT',
      paidBy: 'Chief Engineer',
      amount: 3000000,
      status: 'Approved',
      approvedBy: 'Chief Engineer',
      approvedAt: '2026-11-15 10:00'
    },
    {
      id: 'EXP-101-PREV-02',
      siteCode: 'ST-101',
      date: '2026-11-15',
      voucherNo: 'VCH-CUM-102',
      category: 'Labour',
      item: 'Prior Substructure & Ground Floor RCC Frame Labour Muster Billing (Weeks 1-13)',
      vendor: 'Contractor Ramphal Yadav',
      paymentMode: 'NEFT',
      paidBy: 'Chief Engineer',
      amount: 2100000,
      status: 'Approved',
      approvedBy: 'Chief Engineer',
      approvedAt: '2026-11-15 10:00'
    },
    {
      id: 'EXP-101-PREV-03',
      siteCode: 'ST-101',
      date: '2026-11-15',
      voucherNo: 'VCH-CUM-103',
      category: 'Machinery',
      item: 'Prior Earthwork Excavation Piling, Concrete Pump & Shuttering Staging Rentals',
      vendor: 'Krishna Earthmovers & Shuttering Hub',
      paymentMode: 'NEFT',
      paidBy: 'Chief Engineer',
      amount: 900000,
      status: 'Approved',
      approvedBy: 'Chief Engineer',
      approvedAt: '2026-11-15 10:00'
    },
    {
      id: 'EXP-101-PREV-04',
      siteCode: 'ST-101',
      date: '2026-11-15',
      voucherNo: 'VCH-CUM-104',
      category: 'Misc',
      item: 'Prior Site Mobilization, Soil Geo-Technical Testing, Water Connection & Temporary Power',
      vendor: 'Authorized Testing Labs & Discom',
      paymentMode: 'NEFT',
      paidBy: 'Chief Engineer',
      amount: 342800,
      status: 'Approved',
      approvedBy: 'Chief Engineer',
      approvedAt: '2026-11-15 10:00'
    },

    // ST-102 Sample Expenses (Reconciling total exactly to ₹41.20 Lakhs)
    {
      id: 'EXP-102-01',
      siteCode: 'ST-102',
      date: '2026-11-27',
      voucherNo: 'VCH-GOM-041',
      category: 'Machinery',
      item: 'Bored Cast In-Situ Piling Rig Rental & Transit Mixer Fuel',
      vendor: 'Awadh Infra Piling Services, Lucknow',
      paymentMode: 'NEFT',
      paidBy: 'Er. Amit Verma',
      amount: 145000,
      status: 'Approved',
      approvedBy: 'Chief Engineer',
      approvedAt: '2026-11-27 10:00'
    },
    {
      id: 'EXP-102-02',
      siteCode: 'ST-102',
      date: '2026-11-26',
      voucherNo: 'VCH-GOM-040',
      category: 'Material',
      item: 'Ready Mix Concrete (RMC) M-30 Grade - 45 Cu.M',
      vendor: 'Prism Johnson RMC Plant, Chinhat',
      paymentMode: 'Credit',
      paidBy: 'Er. Amit Verma',
      amount: 202500,
      status: 'Approved',
      approvedBy: 'Chief Engineer',
      approvedAt: '2026-11-26 17:30'
    },
    {
      id: 'EXP-102-PREV-01',
      siteCode: 'ST-102',
      date: '2026-11-15',
      voucherNo: 'VCH-GOM-PREV',
      category: 'Machinery',
      item: 'Prior Substructure Excavation, Soil Retention Sheet Piling & Piling Rig Mobilization',
      vendor: 'Awadh Infra Consortium',
      paymentMode: 'NEFT',
      paidBy: 'Er. Amit Verma',
      amount: 3772500,
      status: 'Approved',
      approvedBy: 'Chief Engineer',
      approvedAt: '2026-11-15 12:00'
    }
  ],

  labour: [
    {
      id: 'LAB-101-01',
      siteCode: 'ST-101',
      date: '2026-11-27',
      role: 'Raj Mistri (Mason)',
      headcount: 4,
      dailyRate: 950,
      overtimeHours: 2,
      overtimeRate: 120,
      remarks: 'Second floor partition wall 9-inch brickwork'
    },
    {
      id: 'LAB-101-02',
      siteCode: 'ST-101',
      date: '2026-11-27',
      role: 'Helper / Beldar',
      headcount: 12,
      dailyRate: 600,
      overtimeHours: 0,
      overtimeRate: 80,
      remarks: 'Mortar mixing, brick shifting & column hessian curing'
    },
    {
      id: 'LAB-101-03',
      siteCode: 'ST-101',
      date: '2026-11-27',
      role: 'Bar Bender (Saria Mistri)',
      headcount: 4,
      dailyRate: 900,
      overtimeHours: 3,
      overtimeRate: 120,
      remarks: 'Second floor roof slab beam reinforcement cutting & tying'
    },
    {
      id: 'LAB-101-04',
      siteCode: 'ST-101',
      date: '2026-11-27',
      role: 'Shuttering Carpenter',
      headcount: 3,
      dailyRate: 950,
      overtimeHours: 1,
      overtimeRate: 120,
      remarks: 'Prop adjustment & plywood decking for slab beam B-12 to B-16'
    },
    {
      id: 'LAB-101-05',
      siteCode: 'ST-101',
      date: '2026-11-27',
      role: 'Electrician',
      headcount: 2,
      dailyRate: 850,
      overtimeHours: 0,
      overtimeRate: 100,
      remarks: 'PVC conduit piping on First Floor ceiling & drop boxes'
    },
    {
      id: 'LAB-101-06',
      siteCode: 'ST-101',
      date: '2026-11-27',
      role: 'Plumber',
      headcount: 1,
      dailyRate: 850,
      overtimeHours: 0,
      overtimeRate: 100,
      remarks: 'SWR vertical pipe shaft sleeve layout'
    },
    // ST-102 Labour Sample
    {
      id: 'LAB-102-01',
      siteCode: 'ST-102',
      date: '2026-11-27',
      role: 'Raj Mistri (Mason)',
      headcount: 3,
      dailyRate: 950,
      overtimeHours: 0,
      overtimeRate: 120,
      remarks: 'Retaining wall formwork alignment'
    },
    {
      id: 'LAB-102-02',
      siteCode: 'ST-102',
      date: '2026-11-27',
      role: 'Helper / Beldar',
      headcount: 18,
      dailyRate: 600,
      overtimeHours: 4,
      overtimeRate: 80,
      remarks: 'Basement soil dewatering & foundation excavation'
    },
    {
      id: 'LAB-102-03',
      siteCode: 'ST-102',
      date: '2026-11-27',
      role: 'Bar Bender (Saria Mistri)',
      headcount: 6,
      dailyRate: 900,
      overtimeHours: 2,
      overtimeRate: 120,
      remarks: 'Pile cap reinforcement cages fabrication'
    }
  ],

  machinery: [
    {
      id: 'MAC-101-01',
      siteCode: 'ST-101',
      date: '2026-11-27',
      name: 'JCB 3DX Earthmover',
      hoursRun: 4.5,
      fuelLitres: 26,
      hourlyRate: 1100,
      operator: 'Vikram Singh',
      status: 'Active',
      purpose: 'Backfilling around plinth beam & soil grading'
    },
    {
      id: 'MAC-101-02',
      siteCode: 'ST-101',
      date: '2026-11-27',
      name: 'Concrete Mixer 10/7 (Diesel)',
      hoursRun: 6.0,
      fuelLitres: 9,
      hourlyRate: 450,
      operator: 'Satish Kumar',
      status: 'Active',
      purpose: '1:4 Cement-sand mortar mixing for brickwork'
    },
    {
      id: 'MAC-101-03',
      siteCode: 'ST-101',
      date: '2026-11-27',
      name: 'High Frequency Needle Vibrator (2 Nos)',
      hoursRun: 5.0,
      fuelLitres: 4,
      hourlyRate: 200,
      operator: 'Mukesh Beldar',
      status: 'Active',
      purpose: 'Column C-6 casting compaction'
    },
    {
      id: 'MAC-101-04',
      siteCode: 'ST-101',
      date: '2026-11-27',
      name: 'Tractor Trolley (Material Shifting)',
      hoursRun: 3.5,
      fuelLitres: 12,
      hourlyRate: 600,
      operator: 'Dharmendra Yadav',
      status: 'Active',
      purpose: 'Shifting 5000 bricks from gate to tower rear'
    },
    // ST-102 Machinery
    {
      id: 'MAC-102-01',
      siteCode: 'ST-102',
      date: '2026-11-27',
      name: 'Hydraulic Piling Rig (Casagrande)',
      hoursRun: 7.0,
      fuelLitres: 65,
      hourlyRate: 2400,
      operator: 'Mohd. Salim',
      status: 'Active',
      purpose: '600mm dia pile boring at grid P-14'
    },
    {
      id: 'MAC-102-02',
      siteCode: 'ST-102',
      date: '2026-11-27',
      name: 'Dewatering Submersible Pump (7.5 HP)',
      hoursRun: 12.0,
      fuelLitres: 0,
      hourlyRate: 180,
      operator: 'Local Attendant',
      status: 'Active',
      purpose: 'Continuous basement groundwater dewatering'
    }
  ],

  materials: [
    {
      id: 'MAT-101-01',
      siteCode: 'ST-101',
      name: 'Cement (OPC 53 Bags)',
      unit: 'Bags',
      openingStock: 65,
      receivedToday: 150,
      consumedToday: 170,
      minThreshold: 80, // Closing 45 < 80 -> LOW STOCK ALERT
      standardRate: 370
    },
    {
      id: 'MAT-101-02',
      siteCode: 'ST-101',
      name: 'TMT Steel Fe 550D (Rebar)',
      unit: 'MT',
      openingStock: 4.8,
      receivedToday: 0.0,
      consumedToday: 1.2,
      minThreshold: 2.0, // Closing 3.6 > 2.0 -> OK
      standardRate: 68000
    },
    {
      id: 'MAT-101-03',
      siteCode: 'ST-101',
      name: 'Coarse Sand (Badarpur)',
      unit: 'Cu.Ft',
      openingStock: 350,
      receivedToday: 400,
      consumedToday: 280,
      minThreshold: 300, // Closing 470 > 300 -> OK
      standardRate: 60
    },
    {
      id: 'MAT-101-04',
      siteCode: 'ST-101',
      name: 'Aggregate (20mm Gitti)',
      unit: 'Cu.Ft',
      openingStock: 520,
      receivedToday: 0,
      consumedToday: 310,
      minThreshold: 350, // Closing 210 < 350 -> LOW STOCK ALERT
      standardRate: 48
    },
    {
      id: 'MAT-101-05',
      siteCode: 'ST-101',
      name: 'Red Clay Kiln Bricks',
      unit: 'Nos',
      openingStock: 4500,
      receivedToday: 5000,
      consumedToday: 3200,
      minThreshold: 2500, // Closing 6300 > 2500 -> OK
      standardRate: 8.5
    },
    // ST-102 Materials
    {
      id: 'MAT-102-01',
      siteCode: 'ST-102',
      name: 'Cement (PPC 43 Bags)',
      unit: 'Bags',
      openingStock: 220,
      receivedToday: 200,
      consumedToday: 180,
      minThreshold: 150,
      standardRate: 360
    },
    {
      id: 'MAT-102-02',
      siteCode: 'ST-102',
      name: 'TMT Steel Fe 550D (Rebar)',
      unit: 'MT',
      openingStock: 12.5,
      receivedToday: 5.0,
      consumedToday: 3.8,
      minThreshold: 6.0,
      standardRate: 67500
    },
    {
      id: 'MAT-102-03',
      siteCode: 'ST-102',
      name: 'River Sand (M-Sand)',
      unit: 'Cu.Ft',
      openingStock: 900,
      receivedToday: 600,
      consumedToday: 750,
      minThreshold: 500,
      standardRate: 52
    },
    {
      id: 'MAT-102-04',
      siteCode: 'ST-102',
      name: 'Aggregate (10mm & 20mm)',
      unit: 'Cu.Ft',
      openingStock: 1200,
      receivedToday: 800,
      consumedToday: 950,
      minThreshold: 700,
      standardRate: 46
    },
    {
      id: 'MAT-102-05',
      siteCode: 'ST-102',
      name: 'Fly Ash Bricks',
      unit: 'Nos',
      openingStock: 12000,
      receivedToday: 0,
      consumedToday: 4000,
      minThreshold: 5000,
      standardRate: 6.2
    }
  ],

  transactions: [
    {
      id: 'TXN-101-01',
      siteCode: 'ST-101',
      date: '2026-11-27',
      type: 'Inward',
      materialId: 'MAT-101-01',
      materialName: 'Cement (OPC 53 Bags)',
      qty: 150,
      unit: 'Bags',
      challanNo: 'CH-8924',
      vehicleNo: 'UP 14 BT 7821',
      supplier: 'Shrinath Cement & Building Supply',
      receivedBy: 'Supervisor Manoj'
    },
    {
      id: 'TXN-101-02',
      siteCode: 'ST-101',
      date: '2026-11-27',
      type: 'Outward',
      materialId: 'MAT-101-01',
      materialName: 'Cement (OPC 53 Bags)',
      qty: 170,
      unit: 'Bags',
      challanNo: 'VOUCH-CON-12',
      vehicleNo: 'Site Internal',
      supplier: 'Second Floor Beam & Masonry',
      receivedBy: 'Raj Mistri Team'
    },
    {
      id: 'TXN-101-03',
      siteCode: 'ST-101',
      date: '2026-11-27',
      type: 'Inward',
      materialId: 'MAT-101-05',
      materialName: 'Red Clay Kiln Bricks',
      qty: 5000,
      unit: 'Nos',
      challanNo: 'BK-5521',
      vehicleNo: 'UP 14 ET 1190',
      supplier: 'Bismillah Bhatta Company',
      receivedBy: 'Supervisor Manoj'
    }
  ],

  dpr: [
    {
      id: 'DPR-101-01',
      siteCode: 'ST-101',
      date: '2026-11-27',
      weather: 'Sunny & Clear (26°C), Dry Site Ground',
      workExecuted: 'Second floor slab beam reinforcement tying completed (Grid A1 to D4). Column C-4 & C-5 de-shuttering done; 14-day wet hessian curing underway. 9-inch external brick masonry completed along South boundary grid.',
      remarks: 'Structure Consultant scheduled to inspect beam stirrups & lap lengths tomorrow at 10:30 AM before RMC pour approval.',
      contractor: 'Ramphal Yadav & Sons Infrastructure',
      supervisor: 'Manoj Kumar',
      engineer: 'Er. Rajesh Sharma',
      photos: [
        {
          id: 'P-101-1',
          title: 'Second Floor Slab Beam Reinforcement',
          timestamp: '27 Nov 2026, 02:40 PM',
          category: 'RCC Structure',
          dataUrl: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="240" viewBox="0 0 400 240"><rect width="100%" height="100%" fill="%231e293b"/><line x1="20" y1="40" x2="380" y2="40" stroke="%2338bdf8" stroke-width="2"/><line x1="20" y1="120" x2="380" y2="120" stroke="%2338bdf8" stroke-width="4"/><line x1="20" y1="200" x2="380" y2="200" stroke="%2338bdf8" stroke-width="2"/><circle cx="80" cy="120" r="14" fill="%23d97706"/><circle cx="160" cy="120" r="14" fill="%23d97706"/><circle cx="240" cy="120" r="14" fill="%23d97706"/><circle cx="320" cy="120" r="14" fill="%23d97706"/><text x="200" y="225" font-family="monospace" font-size="12" fill="%23f8fafc" text-anchor="middle">BEAM B-12 REINFORCEMENT &amp; COVER BLOCKS</text><text x="25" y="30" font-family="sans-serif" font-weight="bold" font-size="11" fill="%2338bdf8">SITE ST-101 | CAM-01</text></svg>'
        },
        {
          id: 'P-101-2',
          title: 'Column C-4 Hessian Curing & De-shuttering',
          timestamp: '27 Nov 2026, 11:15 AM',
          category: 'Curing & Quality',
          dataUrl: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="240" viewBox="0 0 400 240"><rect width="100%" height="100%" fill="%230f172a"/><rect x="140" y="20" width="120" height="200" fill="%23334155" stroke="%23059669" stroke-width="3"/><line x1="140" y1="50" x2="260" y2="50" stroke="%23d97706" stroke-width="2" stroke-dasharray="4,4"/><line x1="140" y1="100" x2="260" y2="100" stroke="%23d97706" stroke-width="2" stroke-dasharray="4,4"/><line x1="140" y1="150" x2="260" y2="150" stroke="%23d97706" stroke-width="2" stroke-dasharray="4,4"/><text x="200" y="115" font-family="monospace" font-size="14" fill="%2334d399" text-anchor="middle">COL C-4 CURING</text><text x="200" y="228" font-family="monospace" font-size="11" fill="%2394a3b8" text-anchor="middle">14-DAY WET HESSIAN CLOTH WRAPPED</text></svg>'
        }
      ]
    }
  ],

  milestones: [
    {
      id: 'MS-101-01',
      siteCode: 'ST-101',
      phase: 'Site Survey & Mobilization',
      targetDays: 15,
      actualPct: 100,
      status: 'Done',
      critical: true
    },
    {
      id: 'MS-101-02',
      siteCode: 'ST-101',
      phase: 'Earthwork Excavation & PCC',
      targetDays: 25,
      actualPct: 100,
      status: 'Done',
      critical: true
    },
    {
      id: 'MS-101-03',
      siteCode: 'ST-101',
      phase: 'Raft Foundation & Plinth Beam',
      targetDays: 35,
      actualPct: 100,
      status: 'Done',
      critical: true
    },
    {
      id: 'MS-101-04',
      siteCode: 'ST-101',
      phase: 'Ground & First Floor RCC Frames',
      targetDays: 45,
      actualPct: 100,
      status: 'Done',
      critical: true
    },
    {
      id: 'MS-101-05',
      siteCode: 'ST-101',
      phase: 'Second Floor Roof Slab Casting',
      targetDays: 25,
      actualPct: 85,
      status: 'Ongoing',
      critical: true
    },
    {
      id: 'MS-101-06',
      siteCode: 'ST-101',
      phase: 'External & Internal Brickwork',
      targetDays: 30,
      actualPct: 45,
      status: 'Ongoing',
      critical: false
    },
    {
      id: 'MS-101-07',
      siteCode: 'ST-101',
      phase: 'Plumbing & Electrical Concealed Conduit',
      targetDays: 25,
      actualPct: 30,
      status: 'Ongoing',
      critical: false
    },
    {
      id: 'MS-101-08',
      siteCode: 'ST-101',
      phase: 'Internal Plaster & Ceiling POP',
      targetDays: 30,
      actualPct: 5,
      status: 'Pending',
      critical: false
    },
    {
      id: 'MS-101-09',
      siteCode: 'ST-101',
      phase: 'Flooring, Tiles & External Painting',
      targetDays: 25,
      actualPct: 0,
      status: 'Pending',
      critical: false
    },
    // ST-102 Milestones
    {
      id: 'MS-102-01',
      siteCode: 'ST-102',
      phase: 'Basement Diaphragm Wall & Soil Retention',
      targetDays: 40,
      actualPct: 100,
      status: 'Done',
      critical: true
    },
    {
      id: 'MS-102-02',
      siteCode: 'ST-102',
      phase: 'Bored Cast In-Situ Piling (600mm dia)',
      targetDays: 60,
      actualPct: 70,
      status: 'Ongoing',
      critical: true
    },
    {
      id: 'MS-102-03',
      siteCode: 'ST-102',
      phase: 'Basement Raft Concreting (M-35 RMC)',
      targetDays: 40,
      actualPct: 15,
      status: 'Ongoing',
      critical: true
    }
  ],

  snags: [
    {
      id: 'SNG-101-01',
      siteCode: 'ST-101',
      title: 'Minor honeycombing at bottom of Column C-3 post de-shuttering',
      location: 'Ground Floor, Grid B-2',
      priority: 'High',
      assignedTo: 'Contractor Ramphal Yadav',
      status: 'Ongoing',
      reportedAt: '2026-11-25',
      actionPlan: 'Chipping loose mortar, applying bonding agent and Sika non-shrink polymer grout.'
    },
    {
      id: 'SNG-101-02',
      siteCode: 'ST-101',
      title: 'Cover block displaced on beam B-14 outer face',
      location: 'Second Floor Slab, Grid C-3',
      priority: 'Critical',
      assignedTo: 'Bar Bending Mistri',
      status: 'Pending',
      reportedAt: '2026-11-27',
      actionPlan: 'Tie 40mm factory PVC cover blocks at 1m c/c before pour inspection.'
    },
    {
      id: 'SNG-101-03',
      siteCode: 'ST-101',
      title: 'Mortar bundh breach on First Floor slab ponding curing',
      location: 'First Floor, Flat 102 Bedroom',
      priority: 'Low',
      assignedTo: 'Beldar Curing Team',
      status: 'Done',
      reportedAt: '2026-11-24',
      actionPlan: 'Reconstructed 1:3 mortar bundh 75mm height and refilled water pond.'
    },
    // ST-102 Snag
    {
      id: 'SNG-102-01',
      siteCode: 'ST-102',
      title: 'Groundwater seepage through south corner retaining sheet pile',
      location: 'Basement -2 South Corner',
      priority: 'Critical',
      assignedTo: 'Awadh Infra Piling Services',
      status: 'Ongoing',
      reportedAt: '2026-11-26',
      actionPlan: 'Polyurethane pressure grouting injection around joint.'
    }
  ]
};

// Initial default user for zero-friction access
const DEFAULT_USER = {
  name: 'Er. Rajesh Sharma',
  role: 'Chief Engineer / Owner', // Options: 'Chief Engineer / Owner', 'Site Engineer', 'Site Supervisor / Mistri'
  activeSiteCode: 'ST-101'
};

/**
 * Data Storage Engine with auto-sync and helper calculations
 */
class SiteTrackerDB {
  constructor() {
    this.data = this.loadData();
    this.currentUser = this.loadUser();
  }

  loadData() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        // Ensure projects array exists
        if (parsed && Array.isArray(parsed.projects) && parsed.projects.length > 0) {
          return parsed;
        }
      }
    } catch (e) {
      console.warn('Could not read from LocalStorage, using INITIAL_DATA', e);
    }
    this.saveData(INITIAL_DATA);
    return JSON.parse(JSON.stringify(INITIAL_DATA));
  }

  saveData(dataToSave) {
    this.data = dataToSave || this.data;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
    } catch (e) {
      console.error('LocalStorage write error (quota exceeded?):', e);
    }
  }

  loadUser() {
    try {
      const raw = localStorage.getItem(USER_KEY);
      if (raw) {
        return JSON.parse(raw);
      }
    } catch (e) {
      console.warn('Could not read user from LocalStorage', e);
    }
    this.saveUser(DEFAULT_USER);
    return JSON.parse(JSON.stringify(DEFAULT_USER));
  }

  saveUser(user) {
    this.currentUser = user;
    try {
      localStorage.setItem(USER_KEY, JSON.stringify(user));
    } catch (e) {
      console.error('LocalStorage user write error:', e);
    }
  }

  resetToDefault() {
    localStorage.removeItem(STORAGE_KEY);
    this.data = JSON.parse(JSON.stringify(INITIAL_DATA));
    this.saveData(this.data);
    this.currentUser.activeSiteCode = 'ST-101';
    this.saveUser(this.currentUser);
    return this.data;
  }

  // Active Project Helper
  getActiveProject() {
    const code = this.currentUser.activeSiteCode || 'ST-101';
    let p = this.data.projects.find(proj => proj.code === code);
    if (!p && this.data.projects.length > 0) {
      p = this.data.projects[0];
      this.currentUser.activeSiteCode = p.code;
      this.saveUser(this.currentUser);
    }
    return p;
  }

  setActiveProject(code) {
    this.currentUser.activeSiteCode = code;
    this.saveUser(this.currentUser);
  }

  // Days and Timeline Math
  getTimelineMetrics(project) {
    const start = new Date(project.startDate);
    const target = new Date(project.targetDate);
    const now = new Date('2026-11-27T12:00:00'); // Standardized project baseline
    
    const oneDay = 24 * 60 * 60 * 1000;
    const totalDays = Math.max(1, Math.round((target - start) / oneDay));
    const elapsedDays = Math.max(0, Math.min(totalDays, Math.round((now - start) / oneDay)));
    const remainingDays = Math.max(0, totalDays - elapsedDays);
    const timePct = Math.min(100, Math.round((elapsedDays / totalDays) * 100));

    // Schedule health check
    let scheduleStatus = 'On Track';
    let scheduleDelta = (project.actualPct || 0) - (project.plannedPct || 0);
    if (scheduleDelta >= 0) {
      scheduleStatus = scheduleDelta === 0 ? 'On Track' : 'Ahead of Schedule';
    } else if (scheduleDelta >= -5) {
      scheduleStatus = 'Minor Delay (-' + Math.abs(scheduleDelta) + '%)';
    } else {
      scheduleStatus = 'Critical Delay (-' + Math.abs(scheduleDelta) + '%)';
    }

    return {
      totalDays,
      elapsedDays,
      remainingDays,
      timePct,
      scheduleStatus,
      scheduleDelta
    };
  }

  // Financial Ledger Math
  getFinancialMetrics(siteCode) {
    const project = this.data.projects.find(p => p.code === siteCode);
    const expenses = this.data.expenses.filter(e => e.siteCode === siteCode);
    
    // Total approved spent and pending
    const approvedExpenses = expenses.filter(e => e.status === 'Approved');
    const pendingExpenses = expenses.filter(e => e.status === 'Pending');

    let materialTotal = 0;
    let labourTotal = 0;
    let machineryTotal = 0;
    let miscTotal = 0;
    let todayExpense = 0;
    const todayStr = '2026-11-27';

    // Calculate totals across all approved expenses
    approvedExpenses.forEach(e => {
      const amt = Number(e.amount) || 0;
      if (e.category === 'Material') materialTotal += amt;
      else if (e.category === 'Labour') labourTotal += amt;
      else if (e.category === 'Machinery') machineryTotal += amt;
      else miscTotal += amt;
    });

    // Today's expenses (all vouchers logged for today for immediate site visibility)
    expenses.forEach(e => {
      if (e.date === todayStr) {
        todayExpense += Number(e.amount) || 0;
      }
    });

    const totalSpent = materialTotal + labourTotal + machineryTotal + miscTotal;
    const sanctionedBudget = project ? Number(project.sanctionedBudget) || 0 : 0;
    const remainingBalance = Math.max(0, sanctionedBudget - totalSpent);
    const spentPct = sanctionedBudget > 0 ? Math.round((totalSpent / sanctionedBudget) * 100) : 0;

    // Percent breakdown for visual strip
    const matPct = totalSpent > 0 ? Math.round((materialTotal / totalSpent) * 100) : 40;
    const labPct = totalSpent > 0 ? Math.round((labourTotal / totalSpent) * 100) : 35;
    const macPct = totalSpent > 0 ? Math.round((machineryTotal / totalSpent) * 100) : 15;
    const miscPct = Math.max(0, 100 - (matPct + labPct + macPct));

    return {
      sanctionedBudget,
      totalSpent,
      remainingBalance,
      spentPct,
      todayExpense,
      pendingCount: pendingExpenses.length,
      pendingAmount: pendingExpenses.reduce((sum, e) => sum + (Number(e.amount) || 0), 0),
      breakdown: {
        material: { amount: materialTotal, pct: matPct },
        labour: { amount: labourTotal, pct: labPct },
        machinery: { amount: machineryTotal, pct: macPct },
        misc: { amount: miscTotal, pct: miscPct }
      }
    };
  }

  // Labour & Workforce Count
  getWorkforceMetrics(siteCode) {
    const todayStr = '2026-11-27';
    const siteLabour = this.data.labour.filter(l => l.siteCode === siteCode && l.date === todayStr);
    
    let totalHeadcount = 0;
    let totalEstimatedWage = 0;

    siteLabour.forEach(l => {
      const count = Number(l.headcount) || 0;
      const rate = Number(l.dailyRate) || 0;
      const otHours = Number(l.overtimeHours) || 0;
      const otRate = Number(l.overtimeRate) || 100;
      totalHeadcount += count;
      totalEstimatedWage += (count * rate) + (otHours * otRate);
    });

    return {
      totalHeadcount,
      totalEstimatedWage,
      roster: siteLabour
    };
  }

  // Material Alerts
  getMaterialAlerts(siteCode) {
    const materials = this.data.materials.filter(m => m.siteCode === siteCode);
    const lowStockItems = [];

    materials.forEach(m => {
      const closing = (m.openingStock + m.receivedToday) - m.consumedToday;
      if (closing <= m.minThreshold) {
        lowStockItems.push({
          ...m,
          currentStock: closing,
          shortfall: m.minThreshold - closing
        });
      }
    });

    return {
      materials,
      lowStockItems,
      hasLowStock: lowStockItems.length > 0
    };
  }

  // Snag Metrics
  getSnagMetrics(siteCode) {
    const snags = this.data.snags.filter(s => s.siteCode === siteCode);
    const openSnags = snags.filter(s => s.status !== 'Done');
    const criticalSnags = openSnags.filter(s => s.priority === 'Critical');

    return {
      totalSnags: snags.length,
      openCount: openSnags.length,
      criticalCount: criticalSnags.length,
      snags
    };
  }

  // Role permissions check
  canApproveExpenses() {
    return this.currentUser.role === 'Chief Engineer / Owner' || this.currentUser.role === 'Site Engineer';
  }

  canEditProject() {
    return this.currentUser.role === 'Chief Engineer / Owner';
  }

  canDeleteProject() {
    return this.currentUser.role === 'Chief Engineer / Owner';
  }

  canLogDPR() {
    return true; // All roles can log DPR/attendance/photos
  }
}

/**
 * Indian Currency & Unit Formatting Helpers
 */
const IndianFormat = {
  // Converts e.g. 6840000 -> ₹68.40 L, 18000000 -> ₹1.80 Cr, 42500 -> ₹42,500
  formatINR(val, compact = true) {
    const num = Number(val) || 0;
    if (compact) {
      if (num >= 10000000) {
        return '₹' + (num / 10000000).toFixed(2) + ' Cr';
      }
      if (num >= 100000) {
        return '₹' + (num / 100000).toFixed(2) + ' L';
      }
    }
    return '₹' + num.toLocaleString('en-IN');
  },

  // Full Indian number with commas e.g. ₹95,00,000
  formatINRFull(val) {
    const num = Number(val) || 0;
    return '₹' + num.toLocaleString('en-IN');
  },

  // Format quantities with decimals if needed
  formatQty(val, unit = '') {
    const num = Number(val) || 0;
    const formatted = num % 1 === 0 ? num.toLocaleString('en-IN') : num.toFixed(2);
    return unit ? `${formatted} ${unit}` : formatted;
  },

  // Format date to Indian standard: 27 Nov 2026
  formatDate(dateStr) {
    if (!dateStr) return '--';
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${d.getDate().toString().padStart(2, '0')} ${months[d.getMonth()]} ${d.getFullYear()}`;
  }
};

// Global instance
window.SiteDB = new SiteTrackerDB();
window.IndianFormat = IndianFormat;
