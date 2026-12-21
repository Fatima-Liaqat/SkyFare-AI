"use client"; // CSR: form-driven, no SEO need
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import AuthLayout from "@/components/AuthLayout";
import FormInput from "@/components/FormInput";
import StateMessage from "@/components/StateMessage";
import { apiFetch } from "@/lib/api";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ email: "", username: "", password: "", confirm: "" });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  function validate() {
    const e = {};
    if (!form.email) e.email = "Email is required";
    else if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = "Enter a valid email";
    if (!/^[A-Za-z0-9_]{3,30}$/.test(form.username)) e.username = "3-30 letters, numbers or underscores";
    if (form.password.length < 8) e.password = "At least 8 characters";
    else if (!/[A-Z]/.test(form.password) || !/[a-z]/.test(form.password) || !/\d/.test(form.password))
      e.password = "Needs an uppercase letter, a lowercase letter and a number";
    if (form.confirm !== form.password) e.confirm = "Passwords do not match";
    return e;
  }

  async function handleSubmit(ev) {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) return;
    setSubmitting(true);
    setServerError("");
    try {
      await apiFetch("/register", {
        method: "POST",
        body: { email: form.email, username: form.username, password: form.password },
      });
      router.push("/login");
    } catch (err) {
      setServerError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Start predicting flight prices in a minute."
      footer={<>Already registered? <Link href="/login">Login</Link></>}
    >
      <form onSubmit={handleSubmit} noValidate>
        <FormInput label="Email" name="email" type="email" value={form.email} onChange={handleChange} error={errors.email} />
        <FormInput label="Username" name="username" value={form.username} onChange={handleChange} error={errors.username} />
        <FormInput label="Password" name="password" type="password" value={form.password} onChange={handleChange} error={errors.password} />
        <FormInput label="Confirm password" name="confirm" type="password" value={form.confirm} onChange={handleChange} error={errors.confirm} />
        {serverError && <StateMessage type="error">{serverError}</StateMessage>}
        <button className="btn btn-block" disabled={submitting}>{submitting ? "Creating..." : "Register"}</button>
      </form>
    </AuthLayout>
  );
}
