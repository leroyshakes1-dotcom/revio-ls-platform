export interface InspectionItem {
  label: string;
  notes?: string;
}

export interface InspectionCategory {
  name: string;
  passedItems: number;
  totalItems: number;
  score: number;
  items: InspectionItem[];
}

export interface DiagnosticCode {
  code: string;
  system: string;
  description: string;
}

export interface InspectionReport {
  id: string;
  vehicleId: string;
  conditionBadge: string;
  inspectorName: string;
  inspectionDate: string;
  overallScore: number;
  paintThicknessMicrons: Record<string, number>;
  categories: InspectionCategory[];
  diagnosticCodes: DiagnosticCode[];
  [key: string]: any;
}

function createSampleReport(id: string, vehicleId: string, conditionBadge: string, overallScore: number): InspectionReport {
  return {
    id: `REV-INSP-${id.toUpperCase()}`,
    vehicleId,
    conditionBadge,
    inspectorName: "Herman van Zyl (Revio Master Inspector #04)",
    inspectionDate: "August 2026",
    overallScore,
    paintThicknessMicrons: {
      bonnet: 112,
      roof: 108,
      driverDoor: 114,
      passengerDoor: 110,
      bootLid: 115,
      rearQuarter: 113
    },
    categories: [
      {
        name: "Mechanical & Powertrain (50 Points)",
        passedItems: 50,
        totalItems: 50,
        score: overallScore,
        items: [
          { label: "Engine Compression & Fluid Leak Check", notes: "100% Factory Pressure" },
          { label: "Transmission Shift Pressure & Clutch Engagement", notes: "Seamless Smooth Shift" },
          { label: "4x4 Transfer Case & Differential Locks", notes: "Engaged & Tested" },
          { label: "Cooling Radiator & Hoses Integrity", notes: "No Micro-cracks" },
          { label: "Exhaust System & Catalytic / DPF Status", notes: "Clean OEM Spec" }
        ]
      },
      {
        name: "Chassis, Suspension & Braking (40 Points)",
        passedItems: 40,
        totalItems: 40,
        score: overallScore,
        items: [
          { label: "Brake Pad Thickness & Rotor Lateral Runout", notes: "Front: 8.5mm / Rear: 7.8mm" },
          { label: "Shock Absorbers & Coil Springs Damping", notes: "Zero Bounce / Rebound Perfect" },
          { label: "Tie Rods, Ball Joints & Bushings", notes: "Tight OEM Tolerances" },
          { label: "Frame Straightness & Structural Weld Inspection", notes: "Laser Alignment Verified" }
        ]
      },
      {
        name: "Electrical, ECU & Cabin Diagnostics (35 Points)",
        passedItems: 35,
        totalItems: 35,
        score: 98,
        items: [
          { label: "Full OBD-II ECU Control Module Scan", notes: "Zero Fault Codes (DTC Clean)" },
          { label: "Battery Health, Alternator Output & Starter Draw", notes: "12.8V Resting / 14.4V Charging" },
          { label: "Air Conditioning Climate HVAC Gas Pressure", notes: "Blows at 4.2°C" },
          { label: "Airbag (SRS) & ABS Brake Modulator Verification", notes: "Active & Certified" }
        ]
      },
      {
        name: "Exterior Body & Safety Glass (25 Points)",
        passedItems: 25,
        totalItems: 25,
        score: 96,
        items: [
          { label: "Ultrasound Paint Thickness Multi-Panel Verification", notes: "Uniform OEM 108–115µm" },
          { label: "Windscreen & Safety Glass Stamp Integrity", notes: "Original Factory Stamps" },
          { label: "Headlights, Tail Lamps & High-Beam Lumens", notes: "Proper Beam Aimed" },
          { label: "Tire Tread Depth & Date Code Verification", notes: "Avg. 6.8mm Tread Depth" }
        ]
      }
    ],
    diagnosticCodes: [
      { code: "P0000", system: "Engine Control Unit", description: "No Powertrain Fault Codes Detected" },
      { code: "B0000", system: "Body & SRS Airbags", description: "All Safety Restraints Ready & Active" },
      { code: "U0000", system: "CAN-Bus Network", description: "High-Speed Bus Communication Normal" }
    ]
  };
}

export const SAMPLE_INSPECTIONS: Record<string, InspectionReport> = {
  "porsche-911-gt3-2024": createSampleReport("GT3-RS", "veh-3", "Platinum", 98),
  "veh-1": createSampleReport("HLX-GR", "veh-1", "Platinum", 97),
  "veh-2": createSampleReport("RPT-V6", "veh-2", "Platinum", 98),
  "veh-3": createSampleReport("GT3-RS", "veh-3", "Platinum", 99),
  "veh-4": createSampleReport("M4-COMP", "veh-4", "Platinum", 97),
  "veh-5": createSampleReport("G63-AMG", "veh-5", "Platinum", 98),
  "veh-6": createSampleReport("DEF-110", "veh-6", "Gold", 93),
  "veh-7": createSampleReport("DMAX-VC", "veh-7", "Silver", 91),
  "veh-8": createSampleReport("GOLF8-R", "veh-8", "Gold", 94),
  "veh-glc-2026": createSampleReport("GLC-2026", "veh-glc-2026", "Platinum", 98),
  "veh-m340i-2026": createSampleReport("M340I-2026", "veh-m340i-2026", "Platinum", 98),
  "veh-tasman-2026": createSampleReport("TAS-2026", "veh-tasman-2026", "Platinum", 96),
  "veh-tunland-g7": createSampleReport("TUN-G7", "veh-tunland-g7", "Gold", 94),
  "veh-tunland-v7": createSampleReport("TUN-V7", "veh-tunland-v7", "Gold", 95),
  "veh-private-1": createSampleReport("DMAX-VC", "veh-private-1", "Platinum", 95)
};
