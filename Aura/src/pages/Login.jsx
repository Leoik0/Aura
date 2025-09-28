import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { auth, loginAnonymously } from "../config/firebase";

export default function Login({ onLogin }) {
  const navigate = useNavigate();

  useEffect(() => {
    loginAnonymously()
      .then(() => {
        console.log("Usuário anônimo logado:", auth.currentUser);
        onLogin(auth.currentUser.uid);
        navigate("/start");
      })
      .catch((err) => {
        console.error("Erro ao logar anonimamente:", err);
      });
  }, []);

  return (
    <div style={{ textAlign: "center" }}>
      <h1>Login Anônimo</h1>
      <p>Por favor, aguarde...</p>
    </div>
  );
}
