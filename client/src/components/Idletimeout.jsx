import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";

const IDLE_TIME = 15 * 60 * 1000; // 15 minutes

const IdleTimeout = () => {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    // Don't run on login page
    if (location.pathname === "/") return;

    let timeoutId;

    const logout = () => {
      sessionStorage.removeItem("token");
      sessionStorage.removeItem("role");
      

      navigate("/", { replace: true });
    };

    const resetTimer = () => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(logout, IDLE_TIME);
    };

    // User activity events
    const events = [
      "mousemove",
      "mousedown",
      "keydown",
      "touchstart",
      "scroll",
      "click",
    ];

    events.forEach((event) =>
      window.addEventListener(event, resetTimer, { passive: true }),
    );

    // Start timer
    resetTimer();

    return () => {
      clearTimeout(timeoutId);

      events.forEach((event) => window.removeEventListener(event, resetTimer));
    };
  }, [location.pathname, navigate]);

  return null;
};

export default IdleTimeout;
