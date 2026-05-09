import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "./AuthLayout.jsx";
import { useAuth } from "../context/AuthContext.jsx";

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);
    try {
      await register(form);
      setSuccess("Kayıt başarılı. Giriş sayfasına yönlendiriliyorsunuz…");
      setTimeout(() => navigate("/login", { replace: true }), 1200);
    } catch (err) {
      setError(err.message || "Kayıt işlemi başarısız oldu.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Hesap oluşturun"
      subtitle="İSTE Akıllı Dijital Kütüphane sistemine erişim için kayıt olun."
      footer={
        <>
          Zaten bir hesabınız var mı? <Link to="/login">Giriş yapın</Link>
        </>
      }
    >
      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <form onSubmit={handleSubmit}>
        <div className="field">
          <label className="label" htmlFor="username">
            Kullanıcı Adı
          </label>
          <input
            id="username"
            name="username"
            className="input"
            type="text"
            autoComplete="username"
            value={form.username}
            onChange={handleChange}
            required
            minLength={3}
          />
        </div>

        <div className="field">
          <label className="label" htmlFor="email">
            E-posta
          </label>
          <input
            id="email"
            name="email"
            className="input"
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={handleChange}
            required
          />
        </div>

        <div className="field">
          <label className="label" htmlFor="password">
            Şifre
          </label>
          <input
            id="password"
            name="password"
            className="input"
            type="password"
            autoComplete="new-password"
            value={form.password}
            onChange={handleChange}
            required
            minLength={6}
          />
        </div>

        <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
          {loading ? "Kaydediliyor…" : "Kayıt Ol"}
        </button>
      </form>
    </AuthLayout>
  );
}
