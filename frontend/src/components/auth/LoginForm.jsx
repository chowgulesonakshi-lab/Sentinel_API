import { useState } from "react";
import { login } from "../../services/authService";
import { useNavigate } from "react-router-dom";

function LoginForm({ setIsLogin }) {
    const [formData, setFormData] = useState({
        email: "",
        password: "",
    });
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const navigate = useNavigate();

    const handleChange = (event) => {
        const { name, value } = event.target;
        setFormData((current) => ({ ...current, [name]: value }));
        if (message) setMessage("");
    };

    const handleLogin = async (event) => {
        event.preventDefault();
        if (loading) return;

        const credentials = {
            email: formData.email.trim().toLowerCase(),
            password: formData.password,
        };

        if (!credentials.email || !credentials.password) {
            setMessage("Please enter both your email and password.");
            return;
        }

        setLoading(true);
        setMessage("");

        try {
            const response = await login(credentials);
            const token = response.data?.token;

            if (!token) {
                throw new Error(
                    response.data?.message || "The server did not return an authentication token."
                );
            }

            localStorage.setItem("token", token);
            navigate("/dashboard");
        } catch (error) {
            const serverMessage =
                error.response?.data?.message ||
                error.response?.data?.error ||
                error.message;

            setMessage(
                serverMessage
                    ? serverMessage.replace(/^Error:\\s*/, "")
                    : "Unable to sign in. Please check your connection and try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="w-full max-w-md">
            <h2 className="text-4xl font-bold text-slate-900 mb-3">
                Welcome to Sentinel API Observability Platform
            </h2>

            <p className="text-slate-500 mb-8">
                Sign in to monitor your APIs.
            </p>

            <form onSubmit={handleLogin} noValidate>
                <label htmlFor="login-email" className="block text-sm font-medium text-slate-700 mb-2">
                    Email
                </label>
                <input
                    id="login-email"
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Enter your email"
                    autoComplete="email"
                    required
                    className="w-full border border-slate-300 rounded-lg p-3 mb-5 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />

                <label htmlFor="login-password" className="block text-sm font-medium text-slate-700 mb-2">
                    Password
                </label>
                <input
                    id="login-password"
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    required
                    className="w-full border border-slate-300 rounded-lg p-3 mb-6 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />

                {message && (
                    <div
                        role="alert"
                        aria-live="polite"
                        className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                    >
                        {message}
                    </div>
                )}

                <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 transition disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {loading ? "Signing in..." : "Sign In"}
                </button>
            </form>

            <p className="text-center text-sm text-slate-500 mt-6">
                New to Sentinel?
                <button
                    type="button"
                    onClick={() => setIsLogin(false)}
                    className="text-blue-600 hover:text-blue-700 ml-1 font-medium"
                >
                    Create your account →
                </button>
            </p>
        </div>
    );
}

export default LoginForm;
