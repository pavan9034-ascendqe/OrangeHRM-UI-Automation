export interface NewEmployee {
  firstName: string;
  middleName?: string;
  lastName: string;
  employeeId: string;
}

export interface PersonalDetails {
  driversLicense: string;
  maritalStatus: string;
  /** yyyy-dd-mm */
  dateOfBirth: string;
  gender: 'Male' | 'Female';
}


export interface JobTitle {
  title: string;
  description: string;
  note: string;
}

export interface LocationData {
  name: string;
  city: string;
  state: string;
  zip: string;
  country: string;
  phone: string;
  fax: string;
  address: string;
  notes: string;
}

export interface SkillData {
  name: string;
  description: string;
}

export interface Vacancy {
  name: string;
  jobTitle: string;
  description: string;
  hiringManager: string;
  positions: string;
}

export interface Candidate {
  firstName: string;
  lastName: string;
  email: string;
  contactNumber: string;
  keywords: string;
  notes: string;
}
