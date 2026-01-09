import * as Yup from "yup";

const strongEmail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
// At least 8 chars, 1 upper, 1 lower, 1 number, 1 special, no spaces
const strongPassword =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^\w\s])[A-Za-z\d[^\w\s]]{8,}$/;

export const signupSchema = Yup.object().shape({
  name: Yup.string()
    .trim()
    .required("Name is required")
    .min(3, "Min 3 characters")
    .max(30, "Max 30 characters"),

  email: Yup.string()
    .trim()
    .required("Email is required")
    .matches(strongEmail, "Enter a valid email address")
    .max(60, "Email too long"),

  password: Yup.string()
  .required("Password is required")
  .min(6, "Minimum 6 characters")
  .matches(/[0-9]/, "Must contain at least one number")
  .test("no-spaces", "Password must not contain spaces", (v) => !/\s/.test(v || "")),

  confirmPassword: Yup.string()
    .required("Confirm password is required")
    .oneOf([Yup.ref("password")], "Passwords do not match")
});

export const loginSchema = Yup.object().shape({
  email: Yup.string().required("Email is required").email("Invalid email"),
  password: Yup.string().required("Password is required")
});

export const taskSchema = Yup.object().shape({
  title: Yup.string()
    .trim()
    .required("Title is required")
    .min(3, "Minimum 3 characters")
    .max(60, "Maximum 60 characters"),

  dueDate: Yup.string().required("Due date is required"),

  priority: Yup.string()
    .required("Priority is required")
    .oneOf(["High", "Medium", "Low"], "Priority must be High, Medium or Low"),

  description: Yup.string()
    .nullable()
    .max(200, "Max 200 characters"),

  notes: Yup.string()
    .nullable()
    .max(300, "Max 300 characters")
});


export const profileSchema = Yup.object().shape({
  name: Yup.string()
    .required("Name is required")
    .min(3, "Min 3 characters")
    .max(30, "Max 30 characters"),
  password: Yup.string()
    .min(6, "Min 6 characters")
    .matches(/[0-9]/, "Must contain at least one number")
    .nullable(),
  profileImage: Yup.string().nullable()
});
