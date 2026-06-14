import { Link, Outlet, useNavigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext";

export function Layout() {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  return (
    <>
      <nav className="nav">
        <div className="nav-inner">
          <strong>Meeting Rooms</strong>
          <div className="nav-links">
            <Link to="/">Переговорки</Link>
            <Link to="/schedule">Расписание</Link>
            {user && <Link to="/my-bookings">Мои брони</Link>}
            {isAdmin && <Link to="/admin">Админ</Link>}
            {user ? (
              <>
                <span className="muted" style={{ color: "#cbd5e1" }}>
                  {user.full_name}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    navigate("/login");
                  }}
                >
                  Выйти
                </button>
              </>
            ) : (
              <>
                <Link to="/login">Вход</Link>
                <Link to="/register">Регистрация</Link>
              </>
            )}
          </div>
        </div>
      </nav>
      <main className="container">
        <Outlet />
      </main>
    </>
  );
}
