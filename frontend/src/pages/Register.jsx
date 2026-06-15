import { useState } from "react";
import API from "../api";

function Register() {
  const [data, setData] = useState({
    name: "",
    email: "",
    password: "",
    address: "",
  });

  const handleRegister = () => {
    const { name, email, password, address } = data;

    // Name Validation
    if (!name || name.length < 20 || name.length > 60) {
      return alert("Name must be between 20 and 60 characters");
    }

    // Email Validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
      return alert("Enter a valid email");
    }

    // Password Validation
    const passwordRegex =
      /^(?=.*[A-Z])(?=.*[!@#$%^&*])[A-Za-z\d!@#$%^&*]{8,16}$/;

    if (!passwordRegex.test(password)) {
      return alert(
        "Password must be 8-16 characters and contain at least one uppercase letter and one special character"
      );
    }

    // Address Validation
    if (!address || address.length > 400) {
      return alert("Address must not exceed 400 characters");
    }

    API.post("/auth/register", data)
      .then(() => {
        alert("Registered Successfully");

        setData({
          name: "",
          email: "",
          password: "",
          address: "",
        });
      })
      .catch((err) =>
        alert(err.response?.data?.message || "Registration Failed")
      );
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="w-full max-w-md bg-white shadow-lg rounded-xl p-8">
        <h2 className="text-3xl font-bold text-center text-green-600 mb-6">
          Register
        </h2>

        <input
          className="w-full border border-gray-300 rounded-lg p-3 mb-4 focus:outline-none focus:ring-2 focus:ring-green-500"
          type="text"
          placeholder="Full Name"
          minLength={20}
          maxLength={60}
          value={data.name}
          onChange={(e) =>
            setData({ ...data, name: e.target.value })
          }
        />

        <input
          className="w-full border border-gray-300 rounded-lg p-3 mb-4 focus:outline-none focus:ring-2 focus:ring-green-500"
          type="email"
          placeholder="Email"
          value={data.email}
          onChange={(e) =>
            setData({ ...data, email: e.target.value })
          }
        />

        <input
          className="w-full border border-gray-300 rounded-lg p-3 mb-4 focus:outline-none focus:ring-2 focus:ring-green-500"
          type="password"
          placeholder="Password"
          minLength={8}
          maxLength={16}
          value={data.password}
          onChange={(e) =>
            setData({ ...data, password: e.target.value })
          }
        />

        <input
          className="w-full border border-gray-300 rounded-lg p-3 mb-6 focus:outline-none focus:ring-2 focus:ring-green-500"
          type="text"
          placeholder="Address"
          maxLength={400}
          value={data.address}
          onChange={(e) =>
            setData({ ...data, address: e.target.value })
          }
        />

        <button
          onClick={handleRegister}
          className="w-full bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 transition"
        >
          Register
        </button>
      </div>
    </div>
  );
}

export default Register;