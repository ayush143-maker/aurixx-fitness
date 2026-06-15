import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().min(1, "Email is required").email("Enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters")
});
export type LoginFormData = z.infer<typeof loginSchema>;

export const signupSchema = z
  .object({
    username: z
      .string()
      .trim()
      .min(3, "Username must be at least 3 characters")
      .max(20, "Username must be 20 characters or fewer")
      .regex(/^[a-zA-Z0-9_]+$/, "Only letters, numbers, and underscores allowed"),
    email: z.string().trim().min(1, "Email is required").email("Enter a valid email"),
    password: z.string().min(6, "Password must be at least 6 characters"),
    confirmPassword: z.string().min(6, "Please confirm your password")
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"]
  });
export type SignupFormData = z.infer<typeof signupSchema>;

export const forgotPasswordSchema = z.object({
  email: z.string().trim().min(1, "Email is required").email("Enter a valid email")
});
export type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>;

export const profileSetupSchema = z.object({
  full_name: z.string().trim().min(1, "Name is required"),
  date_of_birth: z.string().min(1, "Date of birth is required"),
  gender: z.enum(["male", "female", "other"]),
  height_cm: z
    .number({ invalid_type_error: "Height is required" })
    .min(50, "Enter a realistic height")
    .max(300, "Enter a realistic height")
});
export type ProfileSetupFormData = z.infer<typeof profileSetupSchema>;

export const activityLevelSchema = z.object({
  activity_level: z.enum(["sedentary", "light", "moderate", "active", "very_active"])
});
export type ActivityLevelFormData = z.infer<typeof activityLevelSchema>;

export const goalSetupSchema = z.object({
  goal_type: z.enum(["weight_loss", "weight_gain", "muscle_gain", "maintenance"]),
  start_value: z.number({ invalid_type_error: "Current weight is required" }).positive(),
  target_value: z.number({ invalid_type_error: "Target is required" }).positive(),
  unit: z.enum(["kg", "lb"]),
  deadline: z.string().min(1, "Deadline is required")
});
export type GoalSetupFormData = z.infer<typeof goalSetupSchema>;

export const weightLogSchema = z.object({
  weight_kg: z
    .number({ invalid_type_error: "Weight is required" })
    .positive("Enter a valid weight")
    .max(500, "Enter a realistic weight"),
  notes: z.string().max(200, "Notes must be 200 characters or fewer").optional()
});
export type WeightLogFormData = z.infer<typeof weightLogSchema>;

export const measurementSchema = z.object({
  chest_cm: z.number().positive().optional().nullable(),
  waist_cm: z.number().positive().optional().nullable(),
  hips_cm: z.number().positive().optional().nullable(),
  bicep_cm: z.number().positive().optional().nullable(),
  thigh_cm: z.number().positive().optional().nullable()
});
export type MeasurementFormData = z.infer<typeof measurementSchema>;

export const workoutPlanSchema = z.object({
  name: z.string().trim().min(1, "Plan name is required").max(50, "Name too long"),
  description: z.string().max(200, "Description too long").optional()
});
export type WorkoutPlanFormData = z.infer<typeof workoutPlanSchema>;

export const nutritionLogSchema = z.object({
  food_id: z.string().min(1, "Select a food item"),
  quantity: z.number({ invalid_type_error: "Quantity is required" }).positive("Must be greater than 0"),
  meal_type: z.enum(["breakfast", "lunch", "dinner", "snack"])
});
export type NutritionLogFormData = z.infer<typeof nutritionLogSchema>;

export const customFoodSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(60, "Name too long"),
  calories_per_unit: z.number({ invalid_type_error: "Required" }).min(0),
  protein_g: z.number({ invalid_type_error: "Required" }).min(0),
  carbs_g: z.number({ invalid_type_error: "Required" }).min(0),
  fat_g: z.number({ invalid_type_error: "Required" }).min(0),
  unit_label: z.string().trim().min(1, "Required").max(20, "Too long")
});
export type CustomFoodFormData = z.infer<typeof customFoodSchema>;
