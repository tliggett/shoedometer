export interface Shoe {
  id: string;
  user_id: string;
  name: string;
  brand: string | null;
  model: string | null;
  max_miles: number;
  starting_miles: number;
  retired: boolean;
  created_at: string;
  updated_at: string;
}

export interface Run {
  id: string;
  user_id: string;
  shoe_id: string;
  distance_miles: number;
  date: string;
  notes: string | null;
  created_at: string;
}

export interface ShoeWithMiles extends Shoe {
  total_miles: number;
}
