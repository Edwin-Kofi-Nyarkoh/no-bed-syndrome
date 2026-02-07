export interface Hospital {
    id: string;
    name: string;
    address: string;
    city: string;
    contactNumber: string;
    email: string;
    type: 'GENERAL' | 'SPECIALTY' | 'TEACHING' | 'COMMUNITY';
    totalBeds: number;
    availableBeds: number;
    icuBeds: number;
    availableIcuBeds: number;
    emergencyContacts?: string;
    facilities: string[];
    description?: string;
    imageUrl?: string;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
    beds: Bed[];
  }
  
  export interface Bed {
    id: string;
    bedNumber: string;
    roomNumber: string;
    status: 'AVAILABLE' | 'OCCUPIED' | 'RESERVED' | 'MAINTENANCE' | 'CLEANING';
    type: 'GENERAL' | 'ICU' | 'EMERGENCY' | 'MATERNITY' | 'PEDIATRIC';
    equipment: string[];
    notes?: string;
    hospitalId: string;
    hospital: Hospital;
    bookings: Booking[];
  }
  
  export interface Booking {
    id: string;
    patientName: string;
    patientAge: number;
    patientCondition: string;
    urgencyLevel: number;
    status: 'PENDING' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED';
    notes?: string;
    bookedAt: Date;
    updatedAt: Date;
    estimatedStay?: number;
    bedId: string;
    bed: Bed;
    hospitalId: string;
    hospital: Hospital;
    userId: string;
    user: User;
  }
  
  export interface User {
    id: string;
    email: string;
    name?: string;
    role: 'ADMIN' | 'HEALTHCARE_ADMIN';
    createdAt: Date;
    updatedAt: Date;
  }
  
  export interface DashboardStats {
    totalHospitals: number;
    totalBeds: number;
    availableBeds: number;
    occupancyRate: number;
    icuAvailability: number;
    recentBookings: number;
  }