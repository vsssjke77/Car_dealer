import React, { useContext } from 'react';
import { Context } from "../index";
import { Button, Container, Nav, Navbar } from "react-bootstrap";
import { NavLink, useNavigate } from "react-router-dom";
import { ADMIN_ROUTE, CATALOG_ROUTE, LOGIN_ROUTE, MAIN_ROUTE, ORDER_ROUTE } from "../utils/consts";
import { observer } from "mobx-react-lite";
import logo from '../assets/logo2.png';
import { logout as logoutAPI } from '../http/userAPI';
import {toast} from "react-toastify";

const NavBar = observer(() => {
  const { user } = useContext(Context);
  const navigate = useNavigate();

  const logOut = async () => {
    try {
      await logoutAPI();
    } catch (e) {
      console.warn("Ошибка при logout:", e.message);
    } finally {
      sessionStorage.removeItem("accessToken");
      user.setUser({});
      user.setId(undefined);
      user.setIsAuth(false);
      user.setRole('');
      toast.info('Вы вышли из аккаунта');
      navigate(LOGIN_ROUTE);
    }
  };

  const buttonStyle = {
    borderColor: "#FF6B00",
    color: "#FF6B00",
    fontWeight: "500"
  };

  const hoverHandlers = {
    onMouseEnter: e => {
      e.target.style.backgroundColor = "#FF6B00";
      e.target.style.color = "#000";
    },
    onMouseLeave: e => {
      e.target.style.backgroundColor = "transparent";
      e.target.style.color = "#FF6B00";
    }
  };

  return (
    <Navbar expand="lg" style={{
      backgroundColor: "#181818",
      padding: "10px 20px",
      boxShadow: "0 2px 4px rgba(0, 0, 0, 0.7)"
    }} sticky="top" variant="dark">
      <Container>
        <Navbar.Brand as={NavLink} to={MAIN_ROUTE} style={{
          color: "#FF6B00",
          textDecoration: 'none',
          fontSize: "1.5rem",
          display: "flex",
          alignItems: "center",
          fontWeight: 600
        }}>
          <img src={logo} alt="BOSS Logo" width="36" height="36" style={{ marginRight: "10px", borderRadius: "6px" }} />
          BOSS
        </Navbar.Brand>

        <Navbar.Toggle aria-controls="main-navbar" />
        <Navbar.Collapse id="main-navbar">
          <Nav className="ms-auto d-flex align-items-center gap-2 flex-wrap">
            <Button
              variant="outline-light"
              style={buttonStyle}
              {...hoverHandlers}
              onClick={() => navigate(CATALOG_ROUTE)}
            >
              Каталог
            </Button>

            {user.isAuth ? (
              <>
                {user.isAdmin ? (
                  <Button
                    variant="outline-light"
                    style={buttonStyle}
                    {...hoverHandlers}
                    onClick={() => navigate(ADMIN_ROUTE)}
                  >
                    Панель администратора
                  </Button>
                ) : (
                  <Button
                    variant="outline-light"
                    style={buttonStyle}
                    {...hoverHandlers}
                    onClick={() => navigate(ORDER_ROUTE)}
                  >
                    Личный кабинет
                  </Button>
                )}
                <Button
                  variant="outline-light"
                  style={buttonStyle}
                  {...hoverHandlers}
                  onClick={logOut}
                >
                  Выйти
                </Button>
              </>
            ) : (
              <Button
                variant="outline-light"
                style={buttonStyle}
                {...hoverHandlers}
                onClick={() => navigate(LOGIN_ROUTE)}
              >
                Авторизация
              </Button>
            )}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
});

export default NavBar;
