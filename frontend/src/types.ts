export enum RiskLevel {
    Low = 'Low',
    Medium = 'Medium',
    High = 'High',
}

export enum CounselStatus {
    Pending = 'Pending',
    Done = 'Done',
}

export interface ClassInfo {
    _id: string;
    name: string;
    gradeLevel?: string;
    academicYear?: string;
}

export interface Student {
    _id: string;
    studentId: string;
    name: string;
    email: string;
    attendanceRate: number;
    avgScore: number;
    attempts: number;
    feesDueDays: number;
    riskLevel: RiskLevel;
    counselStatus: CounselStatus;
    classId: ClassInfo | string;
    parentContact?: string;
}

export interface ChatMessage {
    role: 'user' | 'model';
    text: string;
}

export interface Teacher {
    _id: string;
    name: string;
    email: string;
    employeeId: string;
    department?: string;
    classes?: string[];
}

export interface Admin {
    _id: string;
    name: string;
    email: string;
    phone?: string;
}
