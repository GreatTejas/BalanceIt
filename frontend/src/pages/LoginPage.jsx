import { useState } from "react";
import { useNavigate, Navigate } from "react-router";
import { useAuth } from "../context/AuthContext";

export default function LoginPage() {
  const navigate = useNavigate();
  const { login, user } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (user) {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      setError("");

      await login(email, password);

      navigate("/");

    } catch (err) {
      setError(
        err?.response?.data?.message ||
        "Login failed"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{`
        *{
          box-sizing:border-box;
        }

        body{
          margin:0;
        }

        .login-page{
          min-height:100vh;
          background:#0a0a0a;
          display:flex;
          justify-content:center;
          align-items:center;
          padding:20px;
          font-family:'DM Sans',sans-serif;
        }

        .login-card{
          width:100%;
          max-width:420px;
          background:#0f0f0f;
          border:1px solid #1e1e1e;
          border-radius:20px;
          padding:32px;
        }

        .logo{
          font-size:36px;
          font-weight:800;
          color:white;
          margin-bottom:12px;
        }

        .accent{
          color:#27ae60;
        }

        .subtitle{
          color:#888;
          margin-bottom:32px;
        }

        .input{
          width:100%;
          background:#111;
          border:1px solid #1f1f1f;
          border-radius:12px;
          color:white;
          padding:14px;
          margin-bottom:14px;
          outline:none;
        }

        .input:focus{
          border-color:#27ae60;
        }

        .btn{
          width:100%;
          background:#27ae60;
          color:white;
          border:none;
          border-radius:12px;
          padding:14px;
          font-weight:700;
          cursor:pointer;
          margin-top:8px;
        }

        .btn:disabled{
          opacity:0.6;
        }

        .error{
          color:#ff5c5c;
          margin-bottom:12px;
          font-size:14px;
        }

        .footer{
          text-align:center;
          margin-top:16px;
          color:#777;
          font-size:14px;
        }
      `}</style>

      <div className="login-page">
        <form
          className="login-card"
          onSubmit={handleSubmit}
        >
          <div className="logo">
            Balance<span className="accent">-It</span>
          </div>

          <div className="subtitle">
            Sign in to continue
          </div>

          {error && (
            <div className="error">
              {error}
            </div>
          )}

          <input
            className="input"
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e)=>
              setEmail(e.target.value)
            }
          />

          <input
            className="input"
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e)=>
              setPassword(e.target.value)
            }
          />

          <button
            className="btn"
            disabled={loading}
          >
            {loading
              ? "Signing In..."
              : "Sign In"}
          </button>

          <div className="footer">
            Nutrition. Health. Balance.
          </div>
        </form>
      </div>
    </>
  );
}