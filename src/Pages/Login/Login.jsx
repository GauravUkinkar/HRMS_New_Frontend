
import "./Login.scss";
import Logo from "../../assets/logo.png";
import Input from "../../comp/input/Input";
import UseForm from "../../UseForm";
import { loginValidate } from "../../validators/LoginValidtate";

import LoginImg from "../../assets/login.png";
import { useContext, useEffect, useRef, useState } from "react";
import { api } from "../../api";
import { toast } from "react-toastify";
import { UserContext } from "../../../Context";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import Cookies from "js-cookie";

const Login = () => {
  const formObj = {
    email: "",
    password: "",
  };

  const { getEmpDetails, setLoader } = useContext(UserContext);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const autoLoginStarted = useRef(false);

  // Remember Me state
  const [rememberMe, setRememberMe] = useState(
    Cookies.get("rememberMe") === "true"
  );

  // Redirect according to role
  const redirectUser = (userData, autoLogin = false) => {
    const role = String(userData?.role || userData?.crmRole || "")
      .trim()
      .toUpperCase();

    let destination = "/";

    if (role === "OTHER_ADMIN") {
      destination = "/other-admin-attendance";
    } else if (role === "EMPLOYEE") {
      destination = "/Empdashboard";
    }

    if (autoLogin) {
      window.location.replace(destination);
    } else {
      navigate(destination, { replace: true });
    }
  };

  // Normal login
  const login = async () => {
    try {
      setLoader(true);

      const response = await api.post("AuthController/Login", values);

      if (response.status === 200) {
        const userData = response?.data?.data;

        if (!userData) {
          toast.error("Invalid login response from server");
          return;
        }

        // Save or remove Remember Me cookies
        if (rememberMe) {
          Cookies.set("rememberMe", "true", {
            expires: 36500,
            sameSite: "Lax",
          });

          Cookies.set("savedEmail", values.email, {
            expires: 36500,
            sameSite: "Lax",
          });

          Cookies.set("savedPassword", values.password, {
            expires: 36500,
            sameSite: "Lax",
          });
        } else {
          Cookies.remove("rememberMe");
          Cookies.remove("savedEmail");
          Cookies.remove("savedPassword");
        }

        toast.success("Login Successfully");

        localStorage.setItem("LoggedIn", "true");
        localStorage.setItem("email", userData.email || "");
        localStorage.setItem("token", userData.token || "");
        localStorage.setItem("uid", userData.uid || "");
        localStorage.setItem(
          "role",
          userData.role || userData.crmRole || ""
        );

        await getEmpDetails();

        redirectUser(userData);
      }
    } catch (error) {
      console.log("NORMAL LOGIN ERROR:", error);

      const errormessage = error?.response?.data;

      if (errormessage?.password) {
        setError((prev) => ({
          ...prev,
          password: errormessage.password,
        }));

        toast.error(errormessage.password);
      }

      if (errormessage?.responseMessage) {
        toast.error(errormessage.responseMessage);
      }
    } finally {
      setLoader(false);
    }
  };

  const {
    handleChange,
    handleSubmit,
    handleBlur,
    values,
    error,
    setError,
  } = UseForm(formObj, loginValidate, login);

  // Load saved credentials when login page opens
  useEffect(() => {
    const savedEmail = Cookies.get("savedEmail");
    const savedPassword = Cookies.get("savedPassword");

    if (
      Cookies.get("rememberMe") === "true" &&
      savedEmail &&
      savedPassword
    ) {
      handleChange({
        target: {
          name: "email",
          value: savedEmail,
        },
      });

      handleChange({
        target: {
          name: "password",
          value: savedPassword,
        },
      });
    }
  }, []);

  // CRM automatic login
  useEffect(() => {
    const email = searchParams.get("email");
    const password = searchParams.get("password");

    if (!email || !password) {
      return;
    }

    if (autoLoginStarted.current) {
      return;
    }

    autoLoginStarted.current = true;

    const autoLogin = async () => {
      try {
        setLoader(true);

        const response = await api.post("AuthController/Login", {
          email,
          password,
        });

        if (response?.status === 200) {
          const userData = response?.data?.data;

          if (!userData) {
            toast.error("Invalid login response from server");
            return;
          }

          localStorage.setItem("LoggedIn", "true");
          localStorage.setItem("email", userData.email || "");
          localStorage.setItem("token", userData.token || "");
          localStorage.setItem("uid", userData.uid || "");
          localStorage.setItem(
            "role",
            userData.role || userData.crmRole || ""
          );

          await getEmpDetails();

          redirectUser(userData, true);
        }
      } catch (error) {
        console.error("CRM AUTO LOGIN ERROR:", error);

        const message =
          error?.response?.data?.responseMessage ||
          error?.response?.data?.password ||
          "Automatic CRM login failed";

        toast.error(message);
      } finally {
        setLoader(false);
      }
    };

    autoLogin();
  }, [searchParams]);

  return (
    <div className="login-parent parent">
      <div className="login-cont cont">
        <form onSubmit={handleSubmit} className="left">
          <img src={Logo} alt="Logo" />

          <div className="ct">
            <h1>Hi There!</h1>
            <p>Have we met before?</p>
          </div>

          <div className="form-row">
            <Input
              name="email"
              required
              error={error.email}
              onChange={handleChange}
              value={values.email}
              onBlur={handleBlur}
              text_color="white"
              fc_color="white"
              bd_color="white"
              lb_color="white"
              label="Email"
            />
          </div>

          <div className="form-row">
            <Input
              name="password"
              required
              text_color="white"
              error={error.password}
              onChange={handleChange}
              onBlur={handleBlur}
              value={values.password}
              type="password"
              fc_color="white"
              bd_color="white"
              lb_color="white"
              label="Password"
            />
          </div>

          <div className="password-footer">
            <div className="rem">
              <input
                type="checkbox"
                className="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
              />

              <label className="remember">
                Remember me
              </label>
            </div>

            <Link to="/forgot" className="forgot-password">
              Forgot password
            </Link>
          </div>

          <button type="submit" className="btn login_btn">
            Log in
          </button>
        </form>

        <div className="right">
          <img src={LoginImg} alt="Login" />
        </div>
      </div>
    </div>
  );
};

export default Login;
