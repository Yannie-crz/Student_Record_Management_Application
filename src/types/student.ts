export interface Student {
  id: number;
  name: string;
  course: string;
  age: number;
  created_at: string;
}

export interface StudentInput {
  name: string;
  course: string;
  age: number;
}
